'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Header } from '@/components/header';
import { InvoiceTable } from '@/components/invoice-table';
import { Plus, Search, FileX } from 'lucide-react';
import type { Invoice, InvoiceStatus } from '@/lib/types';

interface InvoiceListClientProps {
  invoices: Omit<Invoice, 'items'>[];
}

type SortOrder = 'newest' | 'oldest';

export function InvoiceListClient({ invoices }: InvoiceListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL 쿼리 파라미터에서 초기값 가져오기
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>(
    (searchParams.get('status') as InvoiceStatus) || 'all'
  );
  const [sortOrder, setSortOrder] = useState<SortOrder>(
    (searchParams.get('sort') as SortOrder) || 'newest'
  );

  // URL 쿼리 파라미터 업데이트
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (sortOrder !== 'newest') params.set('sort', sortOrder);

    const queryString = params.toString();
    router.replace(`/invoices${queryString ? `?${queryString}` : ''}`, { scroll: false });
  }, [searchQuery, statusFilter, sortOrder, router]);

  // 필터링된 견적서 목록
  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.clientName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // 정렬된 견적서 목록
  const sortedInvoices = [...filteredInvoices].sort((a, b) => {
    const dateA = new Date(a.issueDate).getTime();
    const dateB = new Date(b.issueDate).getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  // items 속성 추가 (InvoiceTable 컴포넌트 요구사항)
  const invoicesWithItems = sortedInvoices.map((inv) => ({
    ...inv,
    items: [],
  }));

  return (
    <div>
      <Header
        title="견적서 목록"
        description="모든 견적서를 조회하고 관리할 수 있습니다"
        action={
          <Link href="/invoices/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              새 견적서
            </Button>
          </Link>
        }
      />

      <div className="space-y-4">
        {/* 검색 및 필터 바 */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="견적서 번호 또는 클라이언트명으로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as InvoiceStatus | 'all')}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="상태 필터" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체</SelectItem>
              <SelectItem value="pending">대기</SelectItem>
              <SelectItem value="approved">승인</SelectItem>
              <SelectItem value="rejected">거절</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={sortOrder}
            onValueChange={(value) => setSortOrder(value as SortOrder)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="정렬" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">최신순</SelectItem>
              <SelectItem value="oldest">오래된순</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 빈 상태 UI */}
        {invoicesWithItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <FileX className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">검색 결과가 없습니다</h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery || statusFilter !== 'all'
                ? '다른 검색어나 필터를 시도해보세요.'
                : '아직 생성된 견적서가 없습니다.'}
            </p>
            {!searchQuery && statusFilter === 'all' && (
              <Link href="/invoices/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  첫 견적서 만들기
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* 결과 개수 표시 */}
            <div className="text-sm text-muted-foreground">
              총 {invoicesWithItems.length}개의 견적서
            </div>

            {/* 견적서 테이블 */}
            <InvoiceTable invoices={invoicesWithItems} showActions={true} />
          </>
        )}
      </div>
    </div>
  );
}
