import type { Metadata } from 'next';
import { InvoiceListClient } from '@/components/invoice-list-client';
import { getInvoices } from '@/lib/notion-api';

export const metadata: Metadata = {
  title: '견적서 목록 | Notion Invoice Manager',
  description: '모든 견적서를 조회하고 관리하세요',
};

// 60초마다 재검증
export const revalidate = 60;

export default async function InvoicesPage() {
  try {
    const invoices = await getInvoices();

    return <InvoiceListClient invoices={invoices} />;
  } catch (error) {
    return (
      <div className="rounded-lg border border-destructive bg-destructive/10 p-6">
        <h3 className="text-lg font-semibold text-destructive mb-2">데이터 로드 실패</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Notion API 연결에 실패했습니다. 환경 변수가 올바르게 설정되었는지 확인하세요.
        </p>
        <p className="text-xs text-muted-foreground font-mono">
          {error instanceof Error ? error.message : '알 수 없는 오류'}
        </p>
      </div>
    );
  }
}
