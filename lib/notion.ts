import { Client } from '@notionhq/client';

// Notion 클라이언트 초기화
export const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

// 데이터베이스 ID
export const INVOICES_DB_ID = process.env.NOTION_INVOICES_DB_ID || '';
export const ITEMS_DB_ID = process.env.NOTION_ITEMS_DB_ID || '';

// 환경 변수 검증
export function validateEnvVars() {
  if (!process.env.NOTION_API_KEY) {
    throw new Error('NOTION_API_KEY 환경 변수가 설정되지 않았습니다.');
  }
  if (!process.env.NOTION_INVOICES_DB_ID) {
    throw new Error('NOTION_INVOICES_DB_ID 환경 변수가 설정되지 않았습니다.');
  }
  if (!process.env.NOTION_ITEMS_DB_ID) {
    throw new Error('NOTION_ITEMS_DB_ID 환경 변수가 설정되지 않았습니다.');
  }
}
