# Notion Invoice Manager 개발 로드맵

Notion을 CMS로 활용한 견적서 관리 웹 애플리케이션

## 개요

Notion Invoice Manager는 프리랜서, 소규모 대행사, 스타트업을 위한 견적서 관리 시스템으로 다음 기능을 제공합니다:

- **대시보드**: 총 매출 및 상태별 통계를 한눈에 확인
- **견적서 관리**: CRUD 기능을 통한 완전한 견적서 생성, 조회, 수정, 삭제
- **실시간 동기화**: Notion API를 통한 양방향 데이터 동기화
- **모던 UI/UX**: shadcn/ui 기반의 직관적이고 반응형 인터페이스

## 개발 워크플로우

### 1. 작업 계획

- 기존 코드베이스를 학습하고 현재 상태를 파악
- 새로운 작업을 포함하도록 `ROADMAP.md` 업데이트
- 우선순위 작업은 마지막 완료된 작업 다음에 삽입

### 2. 작업 생성

- 기존 코드베이스를 학습하고 현재 상태를 파악
- `/tasks` 디렉토리에 새 작업 파일 생성
- 명명 형식: `XXX-description.md` (예: `001-routing-setup.md`)
- 고수준 명세서, 관련 파일, 수락 기준, 구현 단계 포함
- API/비즈니스 로직 작업 시 "## 테스트 체크리스트" 섹션 필수 포함
- 예시를 위해 `/tasks` 디렉토리의 마지막 완료된 작업 참조
- 초기 상태의 샘플로 `000-sample.md` 참조

### 3. 작업 구현

- 작업 파일의 명세서를 따름
- 기능과 기능성 구현
- API 연동 및 비즈니스 로직 구현 시 테스트 수행 필수
- 각 단계 후 작업 파일 내 단계 진행 상황 업데이트
- 각 단계 완료 후 중단하고 추가 지시를 기다림

### 4. 로드맵 업데이트

- 로드맵에서 완료된 작업을 ✅로 표시

## 개발 단계

### Phase 1: 애플리케이션 골격 구축 ✅

**목표**: 전체 라우팅 구조와 기본 타입 시스템을 먼저 구축하여 개발 기반 마련

- **Task 001: 프로젝트 라우팅 및 페이지 구조 설정** ✅ - 완료
  - ✅ Next.js App Router 기반 전체 라우트 구조 생성 (`/`, `/invoices`, `/invoices/[id]`, `/invoices/new`, `/invoices/[id]/edit`)
  - ✅ 각 라우트의 빈 페이지 컴포넌트 생성 (기본 레이아웃만 포함)
  - ✅ 기본 메타데이터 설정 (title, description)
  - ✅ 라우팅 테스트 (각 페이지 접근 가능 여부 확인)

- **Task 002: Notion API 기반 설정 및 데이터 타입 정의** ✅ - 완료
  - ✅ `lib/types.ts`: Invoice, Item, InvoiceStatus 등 모든 타입 인터페이스 정의
  - ✅ `lib/notion.ts`: Notion Client 초기화 및 환경 변수 검증
  - ✅ `.env.local`: 환경 변수 템플릿 생성 (NOTION_API_KEY, NOTION_INVOICES_DB_ID, NOTION_ITEMS_DB_ID)
  - ✅ `lib/utils.ts`: formatCurrency, formatDate, calculateTotal, getStatusLabel, getStatusColor 유틸리티 함수 구현
  - ✅ `lib/notion-parser.ts`: Notion API 응답 파싱 및 데이터 변환 함수 구현

### Phase 2: UI/UX 완성 (더미 데이터 활용) ✅

**목표**: 실제 API 연동 전에 완전한 UI를 먼저 구축하여 사용자 경험 검증

- **Task 003: shadcn/ui 컴포넌트 설치** ✅ - 완료
  - ✅ card, table, button, badge, input, select, form, dialog, label 컴포넌트 설치
  - ✅ 각 컴포넌트의 기본 스타일 및 변형(variants) 확인
  - ✅ Tailwind CSS 설정 검증 (다크 모드, 색상 테마)

- **Task 004: 공통 컴포넌트 라이브러리 구현** ✅ - 완료
  - ✅ `components/status-badge.tsx`: 견적서 상태 배지 (대기/승인/거절)
  - ✅ `components/dashboard-stats.tsx`: 통계 카드 컴포넌트 (총 매출, 상태별 건수)
  - ✅ `components/invoice-table.tsx`: 견적서 목록 테이블 컴포넌트
  - ✅ `lib/dummy-data.ts`: 개발용 더미 데이터 생성 함수

- **Task 005: 레이아웃 및 네비게이션 구축** ✅ - 완료
  - ✅ `components/sidebar.tsx`: 사이드바 네비게이션 (대시보드, 견적서 목록, 새 견적서)
  - ✅ `components/header.tsx`: 페이지 헤더 (제목, 액션 버튼)
  - ✅ `app/layout.tsx`: 루트 레이아웃에 사이드바 통합
  - ✅ 네비게이션 활성 상태 표시 (현재 페이지 하이라이트)

- **Task 006: 모든 페이지 UI 완성 (더미 데이터)** ✅ - 완료
  - ✅ `app/page.tsx`: 대시보드 (통계 카드 4개 + 최근 견적서 5개 테이블, 더미 데이터 사용)
  - ✅ `app/invoices/page.tsx`: 견적서 목록 (테이블, 필터, 검색 UI, 더미 데이터 사용)
  - ✅ `app/invoices/[id]/page.tsx`: 견적서 상세 (기본 정보 + 항목 테이블, 더미 데이터 사용)
  - ✅ `app/invoices/new/page.tsx`: 새 견적서 작성 폼 (동적 항목 추가/제거, 자동 금액 계산)
  - ✅ `app/invoices/[id]/edit/page.tsx`: 견적서 수정 폼 (더미 데이터 미리 채움)
  - ✅ 프로덕션 빌드 성공 검증

### Phase 3: 핵심 기능 구현

**목표**: 더미 데이터를 실제 Notion API로 교체하고 CRUD 기능 완성

- **Task 007: Notion API 실제 연동** ✅ - 완료
  - ✅ `lib/notion-api.ts`: Notion API 래퍼 함수 구현 (전체 CRUD)
  - ✅ 더미 데이터를 Notion API 호출로 교체 (대시보드, 목록, 상세 페이지)
  - ✅ Next.js 캐싱 전략 적용 (`revalidate: 60`)
  - ✅ 로딩 상태 UI 추가 (`app/loading.tsx`)
  - ✅ 에러 처리 및 사용자 친화적 메시지

- **Task 008: 견적서 CRUD 기능 구현** ✅ - 완료
  - ✅ Server Actions 생성 (`app/actions/invoice-actions.ts`):
    - `createInvoiceAction`: 새 견적서 생성
    - `updateInvoiceAction`: 견적서 수정
    - `deleteInvoiceAction`: 견적서 삭제
  - ✅ 폼 검증 로직 구현 (필수 필드, 날짜 검증, 항목 검증)
  - ✅ 폼 제출 시 로딩 상태 (useTransition) 및 에러 핸들링
  - ✅ Sonner 토스트 메시지 통합
  - ✅ revalidatePath로 캐시 무효화
  - ✅ 삭제 확인 AlertDialog 구현

- **Task 009: 대시보드 통계 기능 구현**
  - 총 매출 계산 로직 (모든 견적서의 총 금액 합계)
  - 상태별 견적서 건수 계산 (대기, 승인, 거절)
  - 최근 견적서 5개 데이터 페칭 (발행일 기준 정렬)
  - 통계 데이터 캐싱 및 자동 갱신

- **Task 010: 핵심 기능 통합 테스트** - 우선순위
  - 전체 사용자 플로우 E2E 테스트
    - 대시보드 접근 → 견적서 목록 → 새 견적서 작성 → 저장 → 상세 조회 → 수정 → 삭제
  - Notion API 연동 검증 (실제 Notion 데이터베이스와 동기화 확인)
  - 에러 케이스 테스트 (네트워크 오류, API 실패, 잘못된 데이터)
  - 브라우저 호환성 테스트 (Chrome, Firefox, Safari, Edge)

### Phase 4: 고급 기능 및 최적화 ✅

**목표**: 사용자 경험 향상 및 프로덕션 배포 준비

- **Task 011: 검색 및 필터링 고도화** ✅ - 완료
  - ✅ 견적서 목록 페이지:
    - ✅ 클라이언트명 검색 (실시간 필터링)
    - ✅ 견적서 번호 검색
    - ✅ 상태 필터 (전체/대기/승인/거절 탭)
    - ✅ 정렬 기능 (발행일 최신순/오래된순)
  - ✅ 검색/필터 상태 URL 쿼리 파라미터로 관리 (새로고침 시 유지)
  - ✅ 검색 결과가 없을 때 빈 상태 UI

- **Task 012: 성능 최적화** ✅ - 완료
  - ✅ Next.js Server Components 최적화
  - ✅ Notion API 응답 캐싱 전략 최적화 (대시보드 30초, 기타 60초)
  - ✅ Next.js 설정 최적화 (Gzip 압축, 패키지 import 최적화)
  - ✅ Skeleton 컴포넌트로 로딩 UI 개선

- **Task 013: 에러 처리 및 UX 개선** ✅ - 완료
  - ✅ `app/error.tsx`: 전역 에러 바운더리 구현
  - ✅ `app/not-found.tsx`: 404 페이지 커스터마이징
  - ✅ Notion API 오류 시 사용자 친화적 메시지 표시
  - ✅ 로딩 스켈레톤 UI 개선 (Skeleton 컴포넌트)
  - ✅ 폼 입력 시 실시간 검증 피드백

- **Task 014: 배포 준비 및 문서화** ✅ - 완료
  - ✅ Vercel 배포 가이드 작성
  - ✅ `README.md` 업데이트:
    - ✅ 프로젝트 소개
    - ✅ 설치 및 실행 방법
    - ✅ Notion API 설정 가이드
    - ✅ 환경 변수 설정 방법
    - ✅ 배포 가이드
  - ✅ `.env.example` 파일 생성 (환경 변수 템플릿)
  - ✅ 프로덕션 빌드 테스트 성공

## 진행 상황

- [x] Phase 1: 애플리케이션 골격 구축 (2/2 완료) ✅
- [x] Phase 2: UI/UX 완성 (4/4 완료) ✅
- [x] Phase 3: 핵심 기능 구현 (2/4 완료)
- [x] Phase 4: 고급 기능 및 최적화 (4/4 완료) ✅

**전체 진행률**: 12/14 Tasks (86%)

**남은 작업**: Task 009 (대시보드 통계 검증), Task 010 (통합 테스트)

---

## 📌 개발 원칙

1. **구조 우선**: 전체 구조와 타입을 먼저 정의한 후 구현
2. **UI 우선**: 실제 API 연동 전에 UI를 완성하여 사용자 경험 검증
3. **독립성**: 각 Task는 독립적으로 완료 가능하도록 설계
4. **테스트**: 핵심 기능은 반드시 테스트 후 다음 단계 진행
5. **문서화**: 모든 주요 함수와 컴포넌트에 주석 작성

## 🔑 주요 기술 스택

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript 5
- **Styling**: Tailwind CSS 4, shadcn/ui (new-york 스타일)
- **CMS**: Notion API (@notionhq/client)
- **Utilities**: date-fns (날짜 포맷팅), clsx + tailwind-merge (클래스 병합)
- **Deployment**: Vercel

## 📖 참고 문서

- [PRD 문서](./docs/PRD.md)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Notion API 문서](https://developers.notion.com/)
- [shadcn/ui 문서](https://ui.shadcn.com)
