# Notion Invoice Manager

Notion을 CMS로 활용한 견적서 관리 웹 애플리케이션입니다.

## 🎯 프로젝트 소개

Notion Invoice Manager는 프리랜서, 소규모 대행사, 스타트업을 위한 견적서 관리 시스템입니다. Notion 데이터베이스를 CMS로 활용하여 다음과 같은 기능을 제공합니다:

- **대시보드**: 총 매출 및 상태별 통계를 한눈에 확인
- **견적서 관리**: CRUD 기능을 통한 완전한 견적서 생성, 조회, 수정, 삭제
- **실시간 동기화**: Notion API를 통한 양방향 데이터 동기화
- **모던 UI/UX**: shadcn/ui 기반의 직관적이고 반응형 인터페이스
- **검색 및 필터링**: 클라이언트명, 견적서 번호 검색 및 상태별 필터링
- **실시간 검증**: 폼 입력 시 즉각적인 피드백 제공

## 🛠 기술 스택

- **프레임워크**: Next.js 16 (App Router)
- **UI 라이브러리**: React 19
- **언어**: TypeScript 5
- **스타일링**: Tailwind CSS 4
- **UI 컴포넌트**: shadcn/ui (new-york 스타일)
- **아이콘**: lucide-react
- **CMS**: Notion API (@notionhq/client)
- **알림**: Sonner (토스트 메시지)
- **배포**: Vercel (권장)

## 📋 사전 요구사항

1. **Node.js**: 18.17 이상
2. **npm**: 9.0 이상
3. **Notion 계정**: Integration 및 데이터베이스 생성 필요

## 🚀 시작하기

### 1. 프로젝트 클론 및 설치

```bash
# 저장소 클론
git clone <repository-url>
cd multi-nextjs-app-main

# 의존성 설치
npm install
```

### 2. Notion API 설정

#### 2.1 Notion Integration 생성

1. [Notion Integrations 페이지](https://www.notion.so/my-integrations)에서 새 Integration 생성
2. **Integration 이름** 입력 (예: Invoice Manager)
3. **Associated workspace** 선택
4. **Submit** 클릭하여 생성
5. **Internal Integration Token** 복사 (NOTION_API_KEY로 사용)

#### 2.2 Notion 데이터베이스 생성

**Invoices 데이터베이스** 생성:
- 속성:
  - `견적서 번호` (제목/Title): 견적서 번호
  - `클라이언트명` (서식 있는 텍스트/Rich Text): 클라이언트명
  - `발행일` (날짜/Date): 발행일
  - `유효기간` (날짜/Date): 유효기간
  - `상태` (선택/Select): pending, approved, rejected (옵션 3개 생성)
  - `총 금액` (숫자/Number): 총 금액
  - `항목` (관계/Relation): Items 데이터베이스와 연결

**Items 데이터베이스** 생성:
- 속성:
  - `항목명` (제목/Title): 항목명
  - `수량` (숫자/Number): 수량
  - `단가` (숫자/Number): 단가
  - `금액` (숫자/Number): 금액
  - `Invoices` (관계/Relation): Invoices 데이터베이스와 연결 (다대다 관계)

#### 2.3 Integration 연결

1. Invoices 데이터베이스 페이지에서 **⋯ → Connections → 생성한 Integration 추가**
2. Items 데이터베이스 페이지에서도 동일하게 연결
3. 각 데이터베이스 URL에서 **Database ID** 복사

### 3. 환경 변수 설정

`.env.local` 파일 생성:

```bash
# .env.example을 복사하여 생성
cp .env.example .env.local
```

`.env.local` 파일 내용:

```env
# Notion API 키 (Integration Token)
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Invoices 데이터베이스 ID
NOTION_INVOICES_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Items 데이터베이스 ID
NOTION_ITEMS_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 4. 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 애플리케이션을 확인할 수 있습니다.

### 5. 프로덕션 빌드

```bash
# 빌드 생성
npm run build

# 프로덕션 서버 실행
npm run start
```

## 📁 프로젝트 구조

```
├── app/                        # App Router 라우트
│   ├── actions/                # Server Actions
│   │   └── invoice-actions.ts  # 견적서 CRUD actions
│   ├── invoices/               # 견적서 관련 라우트
│   │   ├── [id]/               # 견적서 상세/수정
│   │   ├── new/                # 새 견적서 작성
│   │   └── page.tsx            # 견적서 목록
│   ├── error.tsx               # 에러 바운더리
│   ├── not-found.tsx           # 404 페이지
│   ├── loading.tsx             # 로딩 UI
│   ├── layout.tsx              # 루트 레이아웃
│   ├── page.tsx                # 대시보드
│   └── globals.css             # 전역 스타일
├── components/                 # 재사용 가능한 컴포넌트
│   ├── ui/                     # shadcn/ui 컴포넌트
│   ├── dashboard-stats.tsx     # 통계 카드
│   ├── invoice-table.tsx       # 견적서 테이블
│   ├── invoice-list-client.tsx # 검색/필터 UI
│   ├── status-badge.tsx        # 상태 배지
│   ├── delete-invoice-button.tsx # 삭제 버튼
│   ├── sidebar.tsx             # 사이드바
│   └── header.tsx              # 페이지 헤더
├── lib/                        # 라이브러리 및 유틸리티
│   ├── types.ts                # TypeScript 타입 정의
│   ├── utils.ts                # 유틸리티 함수
│   ├── notion.ts               # Notion 클라이언트 설정
│   ├── notion-api.ts           # Notion API 래퍼 함수
│   └── notion-parser.ts        # 데이터 파싱 함수
├── docs/                       # 프로젝트 문서
│   └── PRD.md                  # 제품 요구사항 명세서
├── tasks/                      # 개발 작업 명세서
├── ROADMAP.md                  # 개발 로드맵
├── next.config.ts              # Next.js 설정
└── .env.example                # 환경 변수 템플릿
```

## 🎨 주요 기능

### 대시보드
- 총 매출 및 상태별 견적서 통계
- 최근 견적서 5개 목록
- 30초마다 자동 갱신 (ISR)

### 견적서 관리
- **생성**: 견적서 정보 입력 및 항목 추가
- **조회**: 견적서 상세 정보 및 포함된 항목
- **수정**: 기존 견적서 수정
- **삭제**: 확인 다이얼로그를 통한 안전한 삭제

### 검색 및 필터링
- 클라이언트명, 견적서 번호 실시간 검색
- 상태별 필터링 (전체/대기/승인/거절)
- 발행일 기준 정렬 (최신순/오래된순)
- URL 쿼리 파라미터로 상태 유지

## 🌐 배포하기 (Vercel)

### 1. Vercel 계정 생성

[Vercel](https://vercel.com) 계정이 없다면 생성합니다.

### 2. 프로젝트 배포

```bash
# Vercel CLI 설치 (선택사항)
npm install -g vercel

# 배포
vercel
```

또는 [Vercel 대시보드](https://vercel.com/new)에서 GitHub 저장소 연결하여 배포할 수 있습니다.

### 3. 환경 변수 설정

Vercel 프로젝트 설정에서 **Environment Variables** 추가:

- `NOTION_API_KEY`
- `NOTION_INVOICES_DB_ID`
- `NOTION_ITEMS_DB_ID`

### 4. 재배포

환경 변수 설정 후 자동으로 재배포되거나, 수동으로 **Redeploy** 실행합니다.

## 🔧 개발 가이드

### 새 shadcn/ui 컴포넌트 추가

```bash
npx shadcn@latest add [컴포넌트명]
```

### 경로 별칭

`@/*` 별칭으로 프로젝트 루트 참조:

```tsx
import { Button } from "@/components/ui/button"
import { getInvoices } from "@/lib/notion-api"
```

### 캐싱 전략

- **대시보드**: 30초 (`revalidate: 30`)
- **견적서 목록/상세**: 60초 (`revalidate: 60`)
- **Server Actions**: `revalidatePath`로 캐시 무효화

## 📖 참고 문서

- [Next.js 공식 문서](https://nextjs.org/docs)
- [Notion API 문서](https://developers.notion.com/)
- [shadcn/ui 문서](https://ui.shadcn.com)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [프로젝트 PRD](./docs/PRD.md)
- [개발 로드맵](./ROADMAP.md)

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 🤝 기여하기

버그 리포트, 기능 제안, Pull Request를 환영합니다!
