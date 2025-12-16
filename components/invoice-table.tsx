import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/status-badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Invoice } from '@/lib/types';

interface InvoiceTableProps {
  invoices: Invoice[];
  showActions?: boolean;
}

export function InvoiceTable({ invoices, showActions = true }: InvoiceTableProps) {
  if (invoices.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground">견적서가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>견적서 번호</TableHead>
            <TableHead>클라이언트</TableHead>
            <TableHead>발행일</TableHead>
            <TableHead>유효기간</TableHead>
            <TableHead>상태</TableHead>
            <TableHead className="text-right">금액</TableHead>
            {showActions && <TableHead className="text-right">액션</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="font-medium">{invoice.number}</TableCell>
              <TableCell>{invoice.clientName}</TableCell>
              <TableCell>{formatDate(invoice.issueDate, 'yyyy-MM-dd')}</TableCell>
              <TableCell>{formatDate(invoice.validUntil, 'yyyy-MM-dd')}</TableCell>
              <TableCell>
                <StatusBadge status={invoice.status} />
              </TableCell>
              <TableCell className="text-right">{formatCurrency(invoice.totalAmount)}</TableCell>
              {showActions && (
                <TableCell className="text-right">
                  <Link href={`/invoices/${invoice.id}`}>
                    <Button variant="ghost" size="sm">
                      상세보기
                    </Button>
                  </Link>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
