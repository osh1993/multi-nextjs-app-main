import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { DashboardStats } from '@/components/dashboard-stats';
import { InvoiceTable } from '@/components/invoice-table';
import { getInvoices } from '@/lib/notion-api';

export const metadata: Metadata = {
  title: '대시보드 | Notion Invoice Manager',
  description: '견적서 현황 및 통계를 확인하세요',
};

// 30초마다 재검증 (대시보드는 더 자주 업데이트)
export const revalidate = 30;

export default async function DashboardPage() {
  try {
    // Notion API에서 견적서 목록 조회
    const invoices = await getInvoices();

    // 통계 계산
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const pendingCount = invoices.filter((inv) => inv.status === 'pending').length;
    const approvedCount = invoices.filter((inv) => inv.status === 'approved').length;
    const rejectedCount = invoices.filter((inv) => inv.status === 'rejected').length;

    // 최근 5개 견적서
    const recentInvoices = invoices.slice(0, 5).map((inv) => ({
      ...inv,
      items: [], // 목록에서는 항목 불필요
    }));

    return (
      <div>
        <Header
          title="대시보드"
          description="견적서 현황과 통계를 한눈에 확인할 수 있습니다"
        />

        <div className="space-y-8">
          <DashboardStats
            totalRevenue={totalRevenue}
            pendingCount={pendingCount}
            approvedCount={approvedCount}
            rejectedCount={rejectedCount}
          />

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold">최근 견적서</h2>
              <Link href="/invoices">
                <Button variant="outline">전체 보기</Button>
              </Link>
            </div>
            <InvoiceTable invoices={recentInvoices} showActions={true} />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    // Notion API 오류 처리
    return (
      <div>
        <Header title="대시보드" description="견적서 현황 확인" />
        <div className="rounded-lg border border-destructive bg-destructive/10 p-6">
          <h3 className="text-lg font-semibold text-destructive mb-2">데이터 로드 실패</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Notion API 연결에 실패했습니다. 환경 변수가 올바르게 설정되었는지 확인하세요.
          </p>
          <p className="text-xs text-muted-foreground font-mono">
            {error instanceof Error ? error.message : '알 수 없는 오류'}
          </p>
        </div>
      </div>
    );
  }
}
