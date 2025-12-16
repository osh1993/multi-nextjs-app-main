'use client';

import { useState, useTransition, useEffect } from 'react';
import Link from 'next/link';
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
import { createInvoiceAction } from '@/app/actions/invoice-actions';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { InvoiceStatus, Item } from '@/lib/types';

export default function NewInvoicePage() {
  const [isPending, startTransition] = useTransition();

  // 기본 정보 상태
  const [number, setNumber] = useState('');
  const [clientName, setClientName] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('pending');

  // 실시간 검증 상태
  const [validationErrors, setValidationErrors] = useState<{
    number?: string;
    clientName?: string;
    dates?: string;
    items?: string;
  }>({});

  // 항목 목록 상태
  const [items, setItems] = useState<Omit<Item, 'id'>[]>([
    { name: '', quantity: 1, unitPrice: 0, amount: 0 },
  ]);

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

  // 실시간 검증
  useEffect(() => {
    const errors: typeof validationErrors = {};

    // 견적서 번호 검증
    if (number && !/^[A-Z0-9-]+$/i.test(number)) {
      errors.number = '견적서 번호는 영문, 숫자, 하이픈만 사용 가능합니다';
    }

    // 클라이언트명 검증
    if (clientName && clientName.length < 2) {
      errors.clientName = '클라이언트명은 최소 2자 이상이어야 합니다';
    }

    // 날짜 검증
    if (issueDate && validUntil) {
      const issue = new Date(issueDate);
      const valid = new Date(validUntil);
      if (valid < issue) {
        errors.dates = '유효기간은 발행일 이후여야 합니다';
      }
    }

    // 항목 검증 (항목이 있을 때만)
    if (items.length > 0) {
      const hasEmptyItem = items.some((item) => item.name && (item.quantity <= 0 || item.unitPrice < 0));
      if (hasEmptyItem) {
        errors.items = '수량과 단가는 0 이상이어야 합니다';
      }
    }

    setValidationErrors(errors);
  }, [number, clientName, issueDate, validUntil, items]);

  // 제출 시 검증
  const validateForm = () => {
    const errors: typeof validationErrors = {};

    // 필수 필드 검증
    if (!number) {
      errors.number = '견적서 번호를 입력해주세요';
    } else if (!/^[A-Z0-9-]+$/i.test(number)) {
      errors.number = '견적서 번호는 영문, 숫자, 하이픈만 사용 가능합니다';
    }

    if (!clientName) {
      errors.clientName = '클라이언트명을 입력해주세요';
    } else if (clientName.length < 2) {
      errors.clientName = '클라이언트명은 최소 2자 이상이어야 합니다';
    }

    if (!issueDate || !validUntil) {
      errors.dates = '발행일과 유효기간을 입력해주세요';
    } else {
      const issue = new Date(issueDate);
      const valid = new Date(validUntil);
      if (valid < issue) {
        errors.dates = '유효기간은 발행일 이후여야 합니다';
      }
    }

    // 항목 검증
    const hasEmptyItem = items.some((item) => !item.name || item.quantity <= 0 || item.unitPrice < 0);
    if (hasEmptyItem) {
      errors.items = '모든 항목의 정보를 올바르게 입력해주세요';
    }

    if (totalAmount === 0) {
      errors.items = '총 금액은 0원보다 커야 합니다';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 저장 처리
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 폼 검증
    if (!validateForm()) {
      toast.error('입력 정보를 확인해주세요');
      return;
    }

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append('number', number);
        formData.append('clientName', clientName);
        formData.append('issueDate', issueDate);
        formData.append('validUntil', validUntil);
        formData.append('status', status);
        formData.append('items', JSON.stringify(items));

        const result = await createInvoiceAction(formData);

        if (!result.success) {
          toast.error(result.message);
        } else {
          toast.success('견적서가 생성되었습니다.');
        }
      } catch (error) {
        toast.error('견적서 생성 중 오류가 발생했습니다.');
      }
    });
  };

  return (
    <div>
      <div className="mb-6">
        <Link href="/invoices">
          <Button variant="ghost" size="sm" disabled={isPending}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            목록으로
          </Button>
        </Link>
      </div>

      <Header
        title="새 견적서 작성"
        description="클라이언트를 위한 새로운 견적서를 작성합니다"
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
                  className={validationErrors.number ? 'border-destructive' : ''}
                />
                {validationErrors.number && (
                  <p className="text-sm text-destructive">{validationErrors.number}</p>
                )}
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
                  className={validationErrors.clientName ? 'border-destructive' : ''}
                />
                {validationErrors.clientName && (
                  <p className="text-sm text-destructive">{validationErrors.clientName}</p>
                )}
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
                  className={validationErrors.dates ? 'border-destructive' : ''}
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
                  className={validationErrors.dates ? 'border-destructive' : ''}
                />
                {validationErrors.dates && (
                  <p className="text-sm text-destructive">{validationErrors.dates}</p>
                )}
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
            {validationErrors.items && (
              <p className="text-sm text-destructive mt-2">{validationErrors.items}</p>
            )}
          </CardContent>
        </Card>

        {/* 액션 버튼 */}
        <div className="flex justify-end gap-4">
          <Link href="/invoices">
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
