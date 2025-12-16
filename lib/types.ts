// 견적서 상태 타입
export type InvoiceStatus = 'pending' | 'approved' | 'rejected';

// 견적서 인터페이스
export interface Invoice {
  id: string;
  number: string;
  clientName: string;
  issueDate: string;
  validUntil: string;
  status: InvoiceStatus;
  totalAmount: number;
  items: Item[];
}

// 항목 인터페이스
export interface Item {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

// 견적서 생성/수정 입력 타입
export interface InvoiceInput {
  number: string;
  clientName: string;
  issueDate: string;
  validUntil: string;
  status: InvoiceStatus;
  items: ItemInput[];
}

// 항목 입력 타입
export interface ItemInput {
  itemId?: string; // 기존 항목 참조 (선택적)
  name: string;
  quantity: number;
  unitPrice: number;
}

// 대시보드 통계 타입
export interface DashboardStats {
  totalRevenue: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
}

// 견적서 필터 타입
export interface InvoiceFilter {
  status?: InvoiceStatus | 'all';
  searchQuery?: string;
}
