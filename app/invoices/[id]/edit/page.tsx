'use client';

import { useState, useTransition, useEffect } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { formatCurrency } from '@/lib/utils';
import { updateInvoiceAction } from '@/app/actions/invoice-actions';
import { getDummyInvoiceById } from '@/lib/dummy-data';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { InvoiceStatus, Item } from '@/lib/types';

export default function EditInvoicePage() {
  const params = useParams();
  const invoiceId = params.id as string;
  const [isPending, startTransition] = useTransition();
  const [isLoading, setIsLoading] = useState(true);

  // 더미 데이터로 초기화 (실제로는 Server Component에서 전달받아야 함)
  const invoice = getDummyInvoiceById(invoiceId);

  useEffect(() => {
    if (invoice) {
      setNumber(invoice.number);
      setClientName(invoice.clientName);
      setIssueDate(invoice.issueDate);
      setValidUntil(invoice.validUntil);
      setStatus(invoice.status);
      setItems(invoice.items.map(({ id, ...rest }) => rest));
      setIsLoading(false);
    }
  }, [invoice]);

  if (!invoice) {
    notFound();
  }

  // 기본 정보 상태
  const [number, setNumber] = useState(invoice.number);
  const [clientName, setClientName] = useState(invoice.clientName);
  const [issueDate, setIssueDate] = useState(invoice.issueDate);
  const [validUntil, setValidUntil] = useState(invoice.validUntil);
  const [status, setStatus] = useState<InvoiceStatus>(invoice.status);

  // 항목 목록 상태
  const [items, setItems] = useState<Omit<Item, 'id'>[]>(
    invoice.items.map(({ id, ...rest }) => rest)
  );

  // 항목 추가
  const addItem = () => {
    setItems([...items, { name: '', quantity: 1, unitPrice: 0, amount: 0 }]);
  };

  // 항목 제거
  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // 항목 업데이트
  const updateItem = (index: number, field: keyof Omit<Item, 'id'>, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };

    // 수량 또는 단가 변경 시 금액 자동 계산
    if (field === 'quantity' || field === 'unitPrice') {
      const quantity = field === 'quantity' ? Number(value) : newItems[index].quantity;
      const unitPrice = field === 'unitPrice' ? Number(value) : newItems[index].unitPrice;
      newItems[index].amount = quantity * unitPrice;
    }

    setItems(newItems);
  };

  // 총 금액 계산
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

  // 저장 처리
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append('number', number);
        formData.append('clientName', clientName);
        formData.append('issueDate', issueDate);
        formData.append('validUntil', validUntil);
        formData.append('status', status);
        formData.append('items', JSON.stringify(items));

        const result = await updateInvoiceAction(invoiceId, formData);

        if (!result.success) {
          toast.error(result.message);
        } else {
          toast.success('견적서가 수정되었습니다.');
        }
      } catch (error) {
        toast.error('견적서 수정 중 오류가 발생했습니다.');
      }
    });
  };

  if (isLoading) {
    return <div>로딩 중...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <Link href={`/invoices/${invoiceId}`}>
          <Button variant="ghost" size="sm" disabled={isPending}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            상세보기로
          </Button>
        </Link>
      </div>

      <Header
        title={`견적서 수정: ${invoice.number}`}
        description={`${invoice.clientName}의 견적서를 수정합니다`}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 기본 정보 카드 */}
        <Card>
          <CardHeader>
            <CardTitle>기본 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="number">견적서 번호 *</Label>
                <Input
                  id="number"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="INV-001"
                  required
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientName">클라이언트명 *</Label>
                <Input
                  id="clientName"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="클라이언트 이름"
                  required
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="issueDate">발행일 *</Label>
                <Input
                  id="issueDate"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  required
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="validUntil">유효기간 *</Label>
                <Input
                  id="validUntil"
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  required
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">상태 *</Label>
                <Select
                  value={status}
                  onValueChange={(value) => setStatus(value as InvoiceStatus)}
                  disabled={isPending}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">대기</SelectItem>
                    <SelectItem value="approved">승인</SelectItem>
                    <SelectItem value="rejected">거절</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 항목 목록 카드 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>항목 목록</CardTitle>
              <Button
                type="button"
                onClick={addItem}
                variant="outline"
                size="sm"
                disabled={isPending}
              >
                <Plus className="h-4 w-4 mr-2" />
                항목 추가
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>항목명</TableHead>
                  <TableHead className="w-24">수량</TableHead>
                  <TableHead className="w-32">단가</TableHead>
                  <TableHead className="w-32">금액</TableHead>
                  <TableHead className="w-16"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Input
                        value={item.name}
                        onChange={(e) => updateItem(index, 'name', e.target.value)}
                        placeholder="항목명"
                        required
                        disabled={isPending}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                        required
                        disabled={isPending}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        step="1000"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))}
                        required
                        disabled={isPending}
                      />
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatCurrency(item.amount)}
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(index)}
                        disabled={items.length === 1 || isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={3} className="text-right font-semibold">
                    총 금액
                  </TableCell>
                  <TableCell className="text-right font-bold text-lg" colSpan={2}>
                    {formatCurrency(totalAmount)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* 액션 버튼 */}
        <div className="flex justify-end gap-4">
          <Link href={`/invoices/${invoiceId}`}>
            <Button type="button" variant="outline" disabled={isPending}>
              취소
            </Button>
          </Link>
          <Button type="submit" disabled={isPending}>
            {isPending ? '저장 중...' : '저장'}
          </Button>
        </div>
      </form>
    </div>
  );
}
