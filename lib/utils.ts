import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"
import { ko } from "date-fns/locale"
import type { Item } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 숫자를 원화 형식으로 포맷팅
 * @param amount - 금액
 * @returns 포맷된 문자열 (예: ₩1,000,000)
 */
export function formatCurrency(amount: number): string {
  return `₩${amount.toLocaleString('ko-KR')}`
}

/**
 * 날짜를 한국어 형식으로 포맷팅
 * @param date - 날짜 문자열 또는 Date 객체
 * @param formatStr - 포맷 문자열 (기본값: 'yyyy년 MM월 dd일')
 * @returns 포맷된 날짜 문자열
 */
export function formatDate(date: string | Date, formatStr: string = 'yyyy년 MM월 dd일'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return format(dateObj, formatStr, { locale: ko })
}

/**
 * 항목 배열의 총 금액 계산
 * @param items - 항목 배열
 * @returns 총 금액
 */
export function calculateTotal(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0)
}

/**
 * 상태를 한글로 변환
 * @param status - 견적서 상태
 * @returns 한글 상태명
 */
export function getStatusLabel(status: string): string {
  const statusMap: Record<string, string> = {
    pending: '대기',
    approved: '승인',
    rejected: '거절',
  }
  return statusMap[status] || status
}

/**
 * 상태에 따른 배지 색상 클래스 반환
 * @param status - 견적서 상태
 * @returns Tailwind CSS 클래스
 */
export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    approved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }
  return colorMap[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
}
