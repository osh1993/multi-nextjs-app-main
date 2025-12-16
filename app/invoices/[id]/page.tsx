import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Header } from '@/components/header';
import { StatusBadge } from '@/components/status-badge';
import { DeleteInvoiceButton } from '@/components/delete-invoice-button';
import { getInvoiceById } from '@/lib/notion-api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowLeft, Edit } from 'lucide-react';

export const metadata: Metadata = {
  title: '견적서 상세 | Notion Invoice Manager',
  description: '견적서 상세 정보를 확인하세요',
};

// 60초마다 재검증
export const revalidate = 60;

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  try {
    const invoice = await getInvoiceById(params.id);

    if (!invoice) {
      notFound();
    }

    return (
      <div>
        <div className="mb-6">
          <Link href="/invoices">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              목록으로
            </Button>
          </Link>
        </div>

        <Header
          title={`견적서 ${invoice.number}`}
          description={invoice.clientName}
          action={
            <div className="flex gap-2">
              <Link href={`/invoices/${invoice.id}/edit`}>
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  수정
                </Button>
              </Link>
              <DeleteInvoiceButton invoiceId={invoice.id} invoiceNumber={invoice.number} />
            </div>
          }
        />

        <div className="space-y-6">
          {/* 기본 정보 카드 */}
          <Card>
            <CardHeader>
              <CardTitle>기본 정보</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">견적서 번호</p>
                  <p className="text-lg font-semibold">{invoice.number}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">클라이언트</p>
                  <p className="text-lg font-semibold">{invoice.clientName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">발행일</p>
                  <p className="text-lg">{formatDate(invoice.issueDate, 'yyyy-MM-dd')}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">유효기간</p>
                  <p className="text-lg">{formatDate(invoice.validUntil, 'yyyy-MM-dd')}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">상태</p>
                  <div className="mt-1">
                    <StatusBadge status={invoice.status} />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">총 금액</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(invoice.totalAmount)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 항목 목록 카드 */}
          <Card>
            <CardHeader>
              <CardTitle>포함된 항목</CardTitle>
            </CardHeader>
            <CardContent>
              {invoice.items.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>항목명</TableHead>
                      <TableHead className="text-right">수량</TableHead>
                      <TableHead className="text-right">단가</TableHead>
                      <TableHead className="text-right">금액</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoice.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(item.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={3} className="text-right font-semibold">
                        총 금액
                      </TableCell>
                      <TableCell className="text-right font-bold text-lg">
                        {formatCurrency(invoice.totalAmount)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  포함된 항목이 없습니다.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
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
