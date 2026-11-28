# 우리 결혼 준비

둘이 함께 쓰는 결혼 준비 웹앱이에요. 아이폰 사파리에서 링크로 열고, 비밀번호 6자리를 누르면 들어가요.

- **홈**: 결혼식 D-day, 예산 요약, 다가오는 일정, 할 일
- **업체**: 분류별 업체 목록, 상담 중/계약 완료, 계약 총액, 계약금·중도금·잔금 일정
- **비용**: 총예산 대비 사용 현황, 분류별 금액, 납부 예정/완료 목록
- **일정**: 달력. 직접 넣은 일정, 업체 납부일, 할 일 마감일이 함께 보여요
- **할 일**: 시기별 기본 체크리스트 26개, 담당(신랑/신부/함께), 완료 체크
- 한 사람이 바꾸면 다른 사람 폰에도 바로 반영돼요

기술: React + TypeScript + Vite / Supabase(데이터 저장, 로그인, 실시간 동기화) / GitHub Pages(호스팅)

---

## 처음 한 번만 하는 설정 (약 15분)

### 1. Supabase 프로젝트 만들기
1. https://supabase.com 에 가입하고 **New project**를 눌러요. (무료 플랜이면 충분해요)
2. 지역은 **Northeast Asia (Seoul)** 을 고르면 빨라요.

### 2. 데이터 표 만들기
1. 왼쪽 메뉴 **SQL Editor** → **New query**
2. 이 저장소의 [`supabase/schema.sql`](./supabase/schema.sql) 내용을 전부 붙여 넣고 **Run**

### 3. 공용 계정 만들기 (비밀번호 6자리)
1. 왼쪽 메뉴 **Authentication → Users → Add user → Create new user**
2. Email: 둘이 쓸 이메일 하나 (예: 본인 이메일). 메일은 보내지 않아요.
3. Password: **앱에서 누를 비밀번호 6자리 숫자**
4. **Auto Confirm User** 체크 → **Create user**

> 비밀번호는 Supabase에만 저장돼요. 코드나 GitHub 설정에는 절대 적지 마세요.

### 4. 그 계정만 들어올 수 있게 등록
SQL Editor에서 아래 한 줄의 이메일을 3번에서 쓴 이메일로 바꿔 실행해요.

```sql
insert into public.app_account (email) values ('3번에서-쓴-이메일') on conflict do nothing;
```

### 5. 다른 사람이 가입하지 못하게 막기
**Authentication → Sign In / Providers** (또는 Settings) 에서 **Allow new users to sign up** 을 꺼요.

### 6. GitHub에 연결 정보 넣기
1. Supabase **Project Settings → API** (또는 Data API / API Keys)에서 **Project URL**과 **publishable(anon) key**를 복사해요.
2. GitHub 저장소 **Settings → Secrets and variables → Actions → Variables** 탭 → **New repository variable**로 세 개를 만들어요.

| 이름 | 값 |
|---|---|
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | publishable(anon) key |
| `VITE_LOGIN_EMAIL` | 3번에서 쓴 이메일 |

### 7. GitHub Pages 켜기
1. 이 작업 브랜치를 `main`에 병합하면 자동으로 빌드되고 `gh-pages` 브랜치가 생겨요. (Actions 탭에서 진행 상황 확인)
2. **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, Branch **gh-pages / (root)** → Save
3. 1~2분 뒤 `https://<GitHub 아이디>.github.io/<저장소 이름>/` 에서 열려요.

> GitHub 무료 플랜에서는 **공개(public) 저장소**만 Pages를 쓸 수 있어요. 공개 저장소여도 데이터는 Supabase에 있고 비밀번호가 있어야 볼 수 있어요.

### 8. 둘이 같이 쓰기
- 링크와 비밀번호를 여자친구에게 알려 주세요. (앱 **설정 → 같이 쓰기**에서 링크 복사)
- 사파리에서 열고 **공유 버튼 → 홈 화면에 추가**를 누르면 앱처럼 쓸 수 있어요.

---

## 자주 묻는 것

**비밀번호를 바꾸고 싶어요.**
Supabase SQL Editor에서 실행하세요. 바꾼 뒤에는 두 폰 모두 새 비밀번호로 다시 들어가야 할 수 있어요.
```sql
update auth.users
set encrypted_password = extensions.crypt('새 6자리', extensions.gen_salt('bf'))
where email = '공용계정-이메일';
```

**한동안 안 썼더니 안 열려요.**
Supabase 무료 프로젝트는 7일 동안 접속이 없으면 일시 정지돼요. Supabase 대시보드에서 **Restore project**를 누르면 다시 켜져요.

**비밀번호 6자리면 안전한가요?**
Supabase가 로그인 시도 횟수를 제한해서 숫자를 하나씩 대입해 보는 공격은 매우 느려져요. 둘만 쓰는 앱에는 충분한 수준이지만, 링크와 비밀번호는 둘만 알고 있는 게 좋아요.

---

## 개발

```bash
npm ci
npm run dev     # http://localhost:5173 — .env.local이 없으면 데모 모드(이 브라우저에만 저장)
npm test        # 금액·날짜 계산 테스트
npm run build
```

`.env.example`을 복사해 `.env.local`을 만들면 실제 Supabase에 연결돼요.
