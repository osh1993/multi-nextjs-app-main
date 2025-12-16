import type { Invoice, Item, InvoiceStatus } from './types';

/**
 * 더미 항목 데이터
 */
export const dummyItems: Item[] = [
  {
    id: 'item-1',
    name: '웹사이트 디자인',
    quantity: 1,
    unitPrice: 3000000,
    amount: 3000000,
  },
  {
    id: 'item-2',
    name: '로고 제작',
    quantity: 2,
    unitPrice: 500000,
    amount: 1000000,
  },
  {
    id: 'item-3',
    name: '명함 디자인',
    quantity: 100,
    unitPrice: 10000,
    amount: 1000000,
  },
  {
    id: 'item-4',
    name: '브랜드 가이드',
    quantity: 1,
    unitPrice: 2000000,
    amount: 2000000,
  },
  {
    id: 'item-5',
    name: '모바일 앱 UI',
    quantity: 1,
    unitPrice: 5000000,
    amount: 5000000,
  },
];

/**
 * 더미 견적서 데이터
 */
export const dummyInvoices: Invoice[] = [
  {
    id: 'inv-1',
    number: 'INV-2025-001',
    clientName: 'ABC 회사',
    issueDate: '2025-01-10',
    validUntil: '2025-01-17',
    status: 'pending',
    totalAmount: 5000000,
    items: [dummyItems[0], dummyItems[1], dummyItems[2]],
  },
  {
    id: 'inv-2',
    number: 'INV-2025-002',
    clientName: 'BBB 회사',
    issueDate: '2025-01-12',
    validUntil: '2025-01-19',
    status: 'approved',
    totalAmount: 3000000,
    items: [dummyItems[0]],
  },
  {
    id: 'inv-3',
    number: 'INV-2025-003',
    clientName: 'CCC 회사',
    issueDate: '2025-01-15',
    validUntil: '2025-01-22',
    status: 'pending',
    totalAmount: 7000000,
    items: [dummyItems[0], dummyItems[3]],
  },
  {
    id: 'inv-4',
    number: 'INV-2025-004',
    clientName: 'DDD 회사',
    issueDate: '2025-01-18',
    validUntil: '2025-01-25',
    status: 'rejected',
    totalAmount: 2000000,
    items: [dummyItems[1], dummyItems[2]],
  },
  {
    id: 'inv-5',
    number: 'INV-2025-005',
    clientName: 'EEE 회사',
    issueDate: '2025-01-20',
    validUntil: '2025-01-27',
    status: 'approved',
    totalAmount: 5000000,
    items: [dummyItems[4]],
  },
  {
    id: 'inv-6',
    number: 'INV-2025-006',
    clientName: 'FFF 회사',
    issueDate: '2025-01-22',
    validUntil: '2025-01-29',
    status: 'pending',
    totalAmount: 6000000,
    items: [dummyItems[0], dummyItems[1], dummyItems[2]],
  },
];

/**
 * ID로 더미 견적서 찾기
 */
export function getDummyInvoiceById(id: string): Invoice | undefined {
  return dummyInvoices.find((inv) => inv.id === id);
}

/**
 * 더미 대시보드 통계 계산
 */
export function getDummyDashboardStats() {
  const totalRevenue = dummyInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const pendingCount = dummyInvoices.filter((inv) => inv.status === 'pending').length;
  const approvedCount = dummyInvoices.filter((inv) => inv.status === 'approved').length;
  const rejectedCount = dummyInvoices.filter((inv) => inv.status === 'rejected').length;

  return {
    totalRevenue,
    pendingCount,
    approvedCount,
    rejectedCount,
  };
}

/**
 * 최근 더미 견적서 가져오기
 */
export function getRecentDummyInvoices(limit: number = 5): Invoice[] {
  return dummyInvoices
    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
    .slice(0, limit);
}
