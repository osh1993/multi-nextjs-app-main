'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createInvoice, updateInvoice, deleteInvoice } from '@/lib/notion-api';
import type { InvoiceStatus } from '@/lib/types';

/**
 * 견적서 생성 결과 타입
 */
type ActionResult = {
  success: boolean;
  message: string;
  invoiceId?: string;
};

/**
 * 폼 데이터 검증
 */
function validateInvoiceData(data: {
  number: string;
  clientName: string;
  issueDate: string;
  validUntil: string;
  status: string;
  items: Array<{ name: string; quantity: number; unitPrice: number; amount: number }>;
}): { valid: boolean; error?: string } {
  // 필수 필드 검증
  if (!data.number || !data.clientName || !data.issueDate || !data.validUntil || !data.status) {
    return { valid: false, error: '모든 필수 필드를 입력해주세요.' };
  }

  // 날짜 검증
  const issueDate = new Date(data.issueDate);
  const validUntil = new Date(data.validUntil);

  if (isNaN(issueDate.getTime()) || isNaN(validUntil.getTime())) {
    return { valid: false, error: '유효한 날짜를 입력해주세요.' };
  }

  if (validUntil < issueDate) {
    return { valid: false, error: '유효기간은 발행일 이후여야 합니다.' };
  }

  // 상태 검증
  if (!['pending', 'approved', 'rejected'].includes(data.status)) {
    return { valid: false, error: '유효하지 않은 상태입니다.' };
  }

  // 항목 검증
  if (!data.items || data.items.length === 0) {
    return { valid: false, error: '최소 1개 이상의 항목을 추가해주세요.' };
  }

  for (const item of data.items) {
    if (!item.name || item.quantity <= 0 || item.unitPrice < 0) {
      return { valid: false, error: '모든 항목의 정보를 올바르게 입력해주세요.' };
    }
  }

  return { valid: true };
}

/**
 * 새 견적서 생성 Server Action
 */
export async function createInvoiceAction(formData: FormData): Promise<ActionResult> {
  try {
    // FormData에서 기본 정보 추출
    const number = formData.get('number') as string;
    const clientName = formData.get('clientName') as string;
    const issueDate = formData.get('issueDate') as string;
    const validUntil = formData.get('validUntil') as string;
    const status = formData.get('status') as InvoiceStatus;

    // 항목 데이터 추출 (JSON 형태로 전달됨)
    const itemsJson = formData.get('items') as string;
    const items = JSON.parse(itemsJson);

    // 총 금액 계산
    const totalAmount = items.reduce(
      (sum: number, item: any) => sum + item.amount,
      0
    );

    // 데이터 검증
    const validation = validateInvoiceData({
      number,
      clientName,
      issueDate,
      validUntil,
      status,
      items,
    });

    if (!validation.valid) {
      return {
        success: false,
        message: validation.error || '입력 데이터가 올바르지 않습니다.',
      };
    }

    // Notion API로 견적서 생성
    const invoiceId = await createInvoice(
      {
        number,
        clientName,
        issueDate,
        validUntil,
        status,
        totalAmount,
      },
      items
    );

    // 캐시 무효화
    revalidatePath('/');
    revalidatePath('/invoices');

    // 성공 후 리다이렉트
    redirect(`/invoices/${invoiceId}`);
  } catch (error) {
    console.error('견적서 생성 실패:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : '견적서 생성에 실패했습니다.',
    };
  }
}

/**
 * 견적서 수정 Server Action
 */
export async function updateInvoiceAction(
  invoiceId: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    // FormData에서 기본 정보 추출
    const number = formData.get('number') as string;
    const clientName = formData.get('clientName') as string;
    const issueDate = formData.get('issueDate') as string;
    const validUntil = formData.get('validUntil') as string;
    const status = formData.get('status') as InvoiceStatus;

    // 항목 데이터 추출
    const itemsJson = formData.get('items') as string;
    const items = JSON.parse(itemsJson);

    // 총 금액 계산
    const totalAmount = items.reduce(
      (sum: number, item: any) => sum + item.amount,
      0
    );

    // 데이터 검증
    const validation = validateInvoiceData({
      number,
      clientName,
      issueDate,
      validUntil,
      status,
      items,
    });

    if (!validation.valid) {
      return {
        success: false,
        message: validation.error || '입력 데이터가 올바르지 않습니다.',
      };
    }

    // Notion API로 견적서 수정
    await updateInvoice(
      invoiceId,
      {
        number,
        clientName,
        issueDate,
        validUntil,
        status,
        totalAmount,
      },
      items
    );

    // 캐시 무효화
    revalidatePath('/');
    revalidatePath('/invoices');
    revalidatePath(`/invoices/${invoiceId}`);

    // 성공 후 리다이렉트
    redirect(`/invoices/${invoiceId}`);
  } catch (error) {
    console.error('견적서 수정 실패:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : '견적서 수정에 실패했습니다.',
    };
  }
}

/**
 * 견적서 삭제 Server Action
 */
export async function deleteInvoiceAction(invoiceId: string): Promise<ActionResult> {
  try {
    // Notion API로 견적서 삭제
    await deleteInvoice(invoiceId);

    // 캐시 무효화
    revalidatePath('/');
    revalidatePath('/invoices');

    return {
      success: true,
      message: '견적서가 삭제되었습니다.',
    };
  } catch (error) {
    console.error('견적서 삭제 실패:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : '견적서 삭제에 실패했습니다.',
    };
  }
}
