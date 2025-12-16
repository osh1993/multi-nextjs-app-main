import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints';
import type { Invoice, Item, InvoiceStatus } from './types';

// Notion query 응답 타입 (Phase 3에서 실제 사용 시 정확한 타입으로 교체)
interface QueryDatabaseResponse {
  results: any[];
  next_cursor: string | null;
  has_more: boolean;
}

/**
 * Notion 속성 값 추출 헬퍼 함수
 */
function getPropertyValue(property: any): any {
  if (!property) return null;

  switch (property.type) {
    case 'title':
      return property.title?.[0]?.plain_text || '';
    case 'rich_text':
      return property.rich_text?.[0]?.plain_text || '';
    case 'number':
      return property.number || 0;
    case 'select':
      return property.select?.name || '';
    case 'date':
      return property.date?.start || '';
    case 'relation':
      return property.relation || [];
    default:
      return null;
  }
}

/**
 * Notion Page를 Item으로 변환
 */
export function parseNotionPageToItem(page: PageObjectResponse): Item {
  const properties = page.properties;

  return {
    id: page.id,
    name: getPropertyValue(properties['항목명']),
    quantity: getPropertyValue(properties['수량']),
    unitPrice: getPropertyValue(properties['단가']),
    amount: getPropertyValue(properties['금액']),
  };
}

/**
 * Notion Page를 Invoice로 변환 (항목 정보 제외)
 */
export function parseNotionPageToInvoice(page: PageObjectResponse): Omit<Invoice, 'items'> {
  const properties = page.properties;

  return {
    id: page.id,
    number: getPropertyValue(properties['견적서 번호']),
    clientName: getPropertyValue(properties['클라이언트명']),
    issueDate: getPropertyValue(properties['발행일']),
    validUntil: getPropertyValue(properties['유효기간']),
    status: getPropertyValue(properties['상태']) as InvoiceStatus,
    totalAmount: getPropertyValue(properties['총 금액']),
  };
}

/**
 * Notion 데이터베이스 쿼리 결과를 Invoice 배열로 변환
 */
export function parseNotionDatabaseToInvoices(
  response: QueryDatabaseResponse
): Omit<Invoice, 'items'>[] {
  return response.results
    .filter((page): page is PageObjectResponse => 'properties' in page)
    .map(parseNotionPageToInvoice);
}

/**
 * Notion 데이터베이스 쿼리 결과를 Item 배열로 변환
 */
export function parseNotionDatabaseToItems(
  response: QueryDatabaseResponse
): Item[] {
  return response.results
    .filter((page): page is PageObjectResponse => 'properties' in page)
    .map(parseNotionPageToItem);
}

/**
 * Invoice 데이터를 Notion 페이지 속성으로 변환
 */
export function invoiceToNotionProperties(invoice: {
  number: string;
  clientName: string;
  issueDate: string;
  validUntil: string;
  status: InvoiceStatus;
  totalAmount: number;
  itemIds?: string[];
}) {
  return {
    '견적서 번호': {
      title: [
        {
          text: {
            content: invoice.number,
          },
        },
      ],
    },
    '클라이언트명': {
      rich_text: [
        {
          text: {
            content: invoice.clientName,
          },
        },
      ],
    },
    '발행일': {
      date: {
        start: invoice.issueDate,
      },
    },
    '유효기간': {
      date: {
        start: invoice.validUntil,
      },
    },
    '상태': {
      select: {
        name: invoice.status,
      },
    },
    '총 금액': {
      number: invoice.totalAmount,
    },
    ...(invoice.itemIds && {
      '항목': {
        relation: invoice.itemIds.map((id) => ({ id })),
      },
    }),
  };
}

/**
 * Item 데이터를 Notion 페이지 속성으로 변환
 */
export function itemToNotionProperties(item: {
  name: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  invoiceIds?: string[];
}) {
  return {
    '항목명': {
      title: [
        {
          text: {
            content: item.name,
          },
        },
      ],
    },
    '수량': {
      number: item.quantity,
    },
    '단가': {
      number: item.unitPrice,
    },
    '금액': {
      number: item.amount,
    },
    ...(item.invoiceIds && {
      'Invoices': {
        relation: item.invoiceIds.map((id) => ({ id })),
      },
    }),
  };
}
