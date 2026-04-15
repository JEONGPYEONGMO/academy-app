# 학원 관리 시스템

## Level: Dynamic (Next.js + bkend.ai BaaS)

## 프로젝트 개요
학원 통합 관리 프로그램. 관리자·강사·학생 3개 역할 기반.

## 기술 스택
- Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS
- Backend: bkend.ai BaaS
- 상태관리: Zustand (auth), TanStack Query (서버 데이터)
- 배포: Vercel

## 사용자 역할
| 역할 | 접근 경로 |
|------|-----------|
| admin | /admin/* |
| instructor | /instructor/* |
| student | /student/* |

## 주요 기능
- 시간표: 폴더 → 수업 카드 클릭 → 수업 관리
- 수업 관리: 수강생, 출석, 수정/삭제
- 학생 페이지: 수업 정보, 강사 공지사항, 출석 확인

## bkend.ai 테이블 목록
- users, folders, classes, enrollments, attendance, notices

## 환경변수
.env.local 참고. NEXT_PUBLIC_BKEND_PROJECT_ID를 bkend 콘솔에서 발급 후 교체 필요.
