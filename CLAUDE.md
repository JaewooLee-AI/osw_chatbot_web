# CLAUDE.md — 일본스토리 홈페이지 AI 챗봇 (웹)

**작업 규칙의 기준은 옆 폴더 `../osw_chatbot_admin/CLAUDE.md`입니다.** 가능하면 관리자 앱 폴더를 기준으로 Claude Code를 열고(이 폴더가 함께 열림), 이 폴더만 열었다면 그 파일을 먼저 읽습니다.

핵심만 다시 적습니다.

1. `main`에 직접 커밋·푸시하지 않습니다. 브랜치 → PR → 사용자 확인 후 병합. **병합하면 Vercel이 바로 운영에 배포합니다.**
2. `.env`, Supabase 키, Gmail 앱 비밀번호를 커밋·출력하지 않습니다. 이 저장소는 **공개 저장소일 수 있으니** 비밀값·고객 개인정보·실제 원가를 절대 넣지 않습니다. 운영 값은 Vercel 환경변수에만 있습니다.
3. 답변 규칙(`src/lib/rag.ts`, `handoff.ts`, `embedding.ts`)과 견적 계산(`src/lib/quote/calc.ts`)은 **관리자 앱에 같은 규칙이 있어** 함께 고쳐야 합니다. 공통 시험 `tests/parity_cases.json`(관리자 앱이 만듦)·`tests/quote_cases.json`(이 폴더 `tools/build_quote_cases.ts`가 만듦)은 손으로 고치지 않습니다.
4. 커밋 전: `npm run typecheck && npm test`, 화면을 바꿨으면 `npm run build`.
5. 되돌리기: Vercel → Deployments → 이전 배포 → Promote.

## 폴더

| 경로 | 무엇 |
|---|---|
| `src/app/api/chat` | 질문 → 검색 → 답변 (`src/lib/rag.ts`) |
| `src/app/api/quote` | 간단견적 계산·연락처·알림 메일 (`src/lib/quote/`) |
| `src/app/widget`, `src/components` | 홈페이지에 뜨는 챗봇 화면 (`ChatWidget`, `MessageBubble`, `QuoteCard`) |
| `public/embed.js` | 홈페이지에 넣는 한 줄 코드가 부르는 파일 |
| `src/lib/supabase.ts` | DB 설정 읽기 (1분 캐시 — 관리자 앱에서 바꾼 값은 1분 안에 반영) |
| `src/lib/guard.ts` | 호출 횟수 제한, 허용 사이트(`ALLOWED_ORIGINS`) |
