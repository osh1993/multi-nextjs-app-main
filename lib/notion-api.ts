import { Client } from '@notionhq/client';
import { INVOICES_DB_ID, ITEMS_DB_ID } from './notion';
import {
  parseNotionPageToInvoice,
  parseNotionDatabaseToInvoices,
  parseNotionDatabaseToItems,
  invoiceToNotionProperties,
  itemToNotionProperties,
} from './notion-parser';
import type { Invoice, Item } from './types';
import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints';

// Notion 클라이언트 인스턴스 생성
// @ts-ignore - TypeScript 타입 정의 문제 우회
const notion: any = new Client({
  auth: process.env.NOTION_API_KEY,
});

/**
 * 모든 견적서 조회 (항목 정보 제외)
 * @returns 견적서 배열
 */
export async function getInvoices(): Promise<Omit<Invoice, 'items'>[]> {
  try {
    const response = await notion.databases.query({
      database_id: INVOICES_DB_ID,
      sorts: [
        {
          property: '발행일',
          direction: 'descending',
        },
      ],
    });

    return parseNotionDatabaseToInvoices(response);
  } catch (error) {
    console.error('견적서 목록 조회 실패:', error);
    throw new Error('견적서 목록을 불러오는데 실패했습니다.');
  }
}

/**
 * 특정 견적서와 포함된 항목들을 함께 조회
 * @param id 견적서 페이지 ID
 * @returns 항목 정보가 포함된 견적서
 */
export async function getInvoiceById(id: string): Promise<Invoice | null> {
  try {
    // 견적서 페이지 조회
    const page = await notion.pages.retrieve({ page_id: id });

    if (!('properties' in page)) {
      return null;
    }

    const invoice = parseNotionPageToInvoice(page as PageObjectResponse);

    // 견적서에 연결된 항목들 조회
    const itemsResponse = await notion.databases.query({
      database_id: ITEMS_DB_ID,
      filter: {
        property: 'Invoices',
        relation: {
          contains: id,
        },
      },
    });

    const items = parseNotionDatabaseToItems(itemsResponse);

    return {
      ...invoice,
      items,
    };
  } catch (error) {
    console.error('견적서 상세 조회 실패:', error);
    return null;
  }
}

/**
 * 모든 항목 조회
 * @returns 항목 배열
 */
export async function getItems(): Promise<Item[]> {
  try {
    const response = await notion.databases.query({
      database_id: ITEMS_DB_ID,
    });

    return parseNotionDatabaseToItems(response);
  } catch (error) {
    console.error('항목 목록 조회 실패:', error);
    throw new Error('항목 목록을 불러오는데 실패했습니다.');
  }
}

/**
 * 새 견적서 생성
 * @param invoice 견적서 데이터
 * @param items 항목 데이터 배열
 * @returns 생성된 견적서 ID
 */
export async function createInvoice(
  invoice: {
    number: string;
    clientName: string;
    issueDate: string;
    validUntil: string;
    status: 'pending' | 'approved' | 'rejected';
    totalAmount: number;
  },
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }[]
): Promise<string> {
  try {
    // 1. 항목들을 먼저 생성
    const itemIds: string[] = [];
    for (const item of items) {
      const itemPage = await notion.pages.create({
        parent: { database_id: ITEMS_DB_ID },
        properties: itemToNotionProperties(item),
      });
      itemIds.push(itemPage.id);
    }

    // 2. 견적서 생성 (항목 relation 포함)
    const invoicePage = await notion.pages.create({
      parent: { database_id: INVOICES_DB_ID },
      properties: invoiceToNotionProperties({
        ...invoice,
        itemIds,
      }),
    });

    // 3. 각 항목에 견적서 relation 추가
    for (const itemId of itemIds) {
      await notion.pages.update({
        page_id: itemId,
        properties: {
          Invoices: {
            relation: [{ id: invoicePage.id }],
          },
        },
      });
    }

    return invoicePage.id;
  } catch (error) {
    console.error('견적서 생성 실패:', error);
    throw new Error('견적서를 생성하는데 실패했습니다.');
  }
}

/**
 * 견적서 수정
 * @param id 견적서 페이지 ID
 * @param invoice 수정할 견적서 데이터
 * @param items 수정할 항목 데이터 배열
 */
export async function updateInvoice(
  id: string,
  invoice: {
    number: string;
    clientName: string;
    issueDate: string;
    validUntil: string;
    status: 'pending' | 'approved' | 'rejected';
    totalAmount: number;
  },
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }[]
): Promise<void> {
  try {
    // 1. 기존 항목들 조회
    const existingItemsResponse = await notion.databases.query({
      database_id: ITEMS_DB_ID,
      filter: {
        property: 'Invoices',
        relation: {
          contains: id,
        },
      },
    });

    // 2. 기존 항목들 삭제
    for (const item of existingItemsResponse.results) {
      if ('id' in item) {
        await notion.pages.update({
          page_id: item.id,
          archived: true,
        });
      }
    }

    // 3. 새 항목들 생성
    const itemIds: string[] = [];
    for (const item of items) {
      const itemPage = await notion.pages.create({
        parent: { database_id: ITEMS_DB_ID },
        properties: itemToNotionProperties({
          ...item,
          invoiceIds: [id],
        }),
      });
      itemIds.push(itemPage.id);
    }

    // 4. 견적서 업데이트
    await notion.pages.update({
      page_id: id,
      properties: invoiceToNotionProperties({
        ...invoice,
        itemIds,
      }),
    });
  } catch (error) {
    console.error('견적서 수정 실패:', error);
    throw new Error('견적서를 수정하는데 실패했습니다.');
  }
}

/**
 * 견적서 삭제 (아카이브)
 * @param id 견적서 페이지 ID
 */
export async function deleteInvoice(id: string): Promise<void> {
  try {
    // 1. 연결된 항목들 조회
    const itemsResponse = await notion.databases.query({
      database_id: ITEMS_DB_ID,
      filter: {
        property: 'Invoices',
        relation: {
          contains: id,
        },
      },
    });

    // 2. 항목들 아카이브
    for (const item of itemsResponse.results) {
      if ('id' in item) {
        await notion.pages.update({
          page_id: item.id,
          archived: true,
        });
      }
    }

    // 3. 견적서 아카이브
    await notion.pages.update({
      page_id: id,
      archived: true,
    });
  } catch (error) {
    console.error('견적서 삭제 실패:', error);
    throw new Error('견적서를 삭제하는데 실패했습니다.');
  }
}
