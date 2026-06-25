# Part 2. 발행 준비 (Meta 세팅)

> **소요 100분 · [실습]**
> 6단계 발행 세팅 중 **1~4**를 끝냅니다. 끝나면 클라이언트 계정마다 **"발행용 토큰 + IG 계정 ID"** 한 쌍을 손에 쥐게 됩니다. 이게 Day 2 n8n의 연료입니다.

::: info 두 가지 발행 경로 — 이 워크숍이 택하는 길
인스타그램 자동 발행에는 공식적으로 두 경로가 있습니다.
- **Instagram API with Facebook Login** (`graph.facebook.com`) — 페이스북 페이지에 IG 비즈니스 계정을 연결해서 씁니다. **이 워크숍의 6단계가 이 경로**입니다.
- **Instagram API with Instagram Login** (`graph.instagram.com`) — 페이스북 페이지 없이 인스타 비즈니스 로그인만으로 씁니다. 번들된 REXA 코드(`token_health.py`)가 이 변형을 씁니다.

**캐러셀 발행 개념(컨테이너 3스텝)과 60일 장기 토큰은 두 경로가 동일**합니다. 본문은 6단계대로 Facebook Login 경로로 진행하고, Instagram Login 차이는 [부록](../appendix)에 정리했습니다.
:::

::: warning Meta 콘솔 UI는 자주 바뀝니다
아래 클릭 경로는 현재 기준입니다. 버튼 이름·위치가 다르면 **개념(무엇을 하려는지)**을 기준으로 찾으세요. API 호출(`curl`) 부분은 잘 바뀌지 않으니 그게 더 믿을 만한 기준점입니다.
:::

---

## 2.1 <span class="step">1</span> 클라이언트 IG → 프로페셔널(비즈니스) 전환

자동 발행은 **프로페셔널 계정(비즈니스/크리에이터)**에서만 됩니다. 개인 계정은 Graph API 발행이 막혀 있습니다.

**[실습]** 클라이언트 인스타그램 앱에서:
1. 프로필 → **☰ → 설정 및 개인정보**
2. **계정 유형 및 도구 → 프로페셔널 계정으로 전환**
3. 카테고리 선택 → **비즈니스** 선택 (크리에이터도 가능하나 비즈니스 권장)

> **체크포인트 ✅** 프로필에 "프로페셔널 대시보드"가 보이면 전환 완료.

::: tip 다계정 운영 팁
클라이언트별로 이 전환을 **각각** 해야 합니다. 계정 목록을 스프레드시트로 관리하세요: `클라이언트명 / IG 핸들 / 계정유형 / 전환일`.
:::

---

## 2.2 <span class="step">2</span> 페이스북 페이지 생성 + 인스타 연결

Facebook Login 경로는 **IG 비즈니스 계정이 페이스북 페이지에 연결**돼 있어야 합니다.

**[실습]**
1. [facebook.com/pages/create](https://www.facebook.com/pages/create) → 클라이언트용 페이지 생성 (페이지 이름 = 클라이언트 브랜드)
2. 페이지 **설정 → 연결된 계정 → Instagram → 연결**
3. 클라이언트 IG 계정으로 로그인해 연결 승인

> **체크포인트 ✅** 페이지 설정의 Instagram 항목에 클라이언트 핸들이 연결됨으로 표시.

::: info 왜 빈 페이지를 만드나
이 페이지는 콘텐츠를 올리는 용도가 아니라, **"이 IG 계정을 내가 API로 다룰 권한이 있다"는 연결고리** 역할입니다. 비공개·미게시 상태여도 됩니다.
:::

---

## 2.3 <span class="step">3</span> Meta 개발자 앱 생성 (+ Instagram 제품 추가)

::: danger 스튜디오는 여기서 앱을 단 1개만 만듭니다
클라이언트가 10곳이어도 **앱은 1개**입니다. 클라이언트는 Part 2.4에서 이 앱에 **테스터로 추가**합니다. 앱을 클라이언트마다 만들지 마세요.
:::

**[실습]**
1. [developers.facebook.com](https://developers.facebook.com) → 우상단 **내 앱 → 앱 만들기**
2. 유형: **비즈니스** 선택
3. 앱 이름: `스튜디오명-ig-publisher` 처럼 식별 가능하게
4. 대시보드 → **제품 추가**에서 **Instagram → 설정** (또는 "Instagram Graph API")
5. 앱 설정 → 기본에서 **앱 ID**와 **앱 시크릿**을 메모 (토큰 교환에 사용)

> **체크포인트 ✅** 좌측 메뉴에 **Instagram** 제품이 보이면 OK.

---

## 2.4 <span class="step">4</span> 개발 모드에서 계정 연결 + 토큰 발급 (앱 심사 불필요)

여기가 스튜디오 운영의 핵심입니다. **앱을 "개발 모드"로 둔 채** 클라이언트 계정을 테스터로 넣으면, **App Review(앱 심사) 없이** 발행이 됩니다.

### (a) 클라이언트 계정을 테스터로 추가

1. 앱 대시보드 → **앱 역할(App Roles) → 역할** → **Instagram 테스터 추가**
2. 클라이언트 IG 사용자명 입력 → 초대
3. 클라이언트 IG 앱에서 **설정 → 비즈니스 도구 및 컨트롤 → 초대 수락** (또는 developers.facebook.com 알림에서 수락)

::: info 앱 심사가 왜 불필요한가
앱이 개발 모드일 때는 **앱에 역할(관리자/개발자/테스터)로 등록된 계정에 한해** 모든 권한이 열립니다. 일반 사용자에게 공개 출시할 때만 심사가 필요하죠. 스튜디오는 "우리가 관리하는 클라이언트 계정"만 다루므로 **개발 모드 + 테스터로 충분**합니다.
:::

### (b) 토큰 발급 — 단기 → 60일 장기 토큰

**그래프 API 탐색기**(Graph API Explorer)로 받습니다.
1. [developers.facebook.com/tools/explorer](https://developers.facebook.com/tools/explorer)
2. 우측에서 내 앱 선택 → **권한(Permissions)** 에 다음 추가:
   `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `business_management`
3. **Generate Access Token** → 클라이언트 계정/페이지 권한 허용 → **단기 토큰** 발급
4. 이 단기 토큰을 **60일 장기 토큰으로 교환**:

```bash
curl -s "https://graph.facebook.com/v21.0/oauth/access_token\
?grant_type=fb_exchange_token\
&client_id=<앱ID>\
&client_secret=<앱시크릿>\
&fb_exchange_token=<단기토큰>"
# → { "access_token": "<60일 장기토큰>", "expires_in": 5183944 }
```

### (c) 발행 대상 IG 계정 ID 확인

```bash
# 내가 권한 가진 페이지 목록 → 각 페이지에 연결된 IG 비즈니스 계정 ID
curl -s "https://graph.facebook.com/v21.0/me/accounts?access_token=<장기토큰>"
curl -s "https://graph.facebook.com/v21.0/<페이지ID>?fields=instagram_business_account&access_token=<장기토큰>"
# → { "instagram_business_account": { "id": "1784xxxxxxxxxxx" } }
```

이 **`instagram_business_account.id`** 가 Day 2 발행에서 쓸 **IG 계정 ID**입니다.

### (d) 클라이언트별로 분리 저장 — 네이밍 규칙

받은 토큰·ID를 `.env`에 **클라이언트별 키**로 저장합니다. (번들의 `bundle/.env.example` 참고)

```bash
# bundle/.env  — 실제 키는 절대 깃에 올리지 않음 (.gitignore에 포함됨)
IG_TOKEN_CLIENTA=EAAB...               # 60일 장기 토큰
IG_ID_CLIENTA=17841400000000001        # instagram_business_account.id
APP_ID_CLIENTA=1234567890
APP_SECRET_CLIENTA=abcd...

IG_TOKEN_CLIENTB=EAAB...
IG_ID_CLIENTB=17841400000000002
APP_ID_CLIENTB=1234567890              # 같은 스튜디오 앱이면 동일
APP_SECRET_CLIENTB=abcd...
```

> **체크포인트 ✅** 클라이언트 1곳 기준으로 **(장기 토큰, IG 계정 ID, 앱 ID, 앱 시크릿)** 4종이 `.env`에 들어갔다.

::: warning 보안 — 지금부터 끝까지
- `.env`는 **절대 깃/공개 저장소에 올리지 않습니다.** (이 워크숍 repo의 `.gitignore`가 `.env`를 차단)
- 토큰은 비밀번호와 같습니다. 슬랙·메모 앱에 평문으로 붙여 공유하지 마세요.
- 클라이언트 계약 종료 시 **권한 회수**(Part 4.3)로 토큰을 무효화합니다.
:::

---

## 이 파트의 산출물

클라이언트마다 아래가 준비됐으면 Day 1 끝. Day 2에서 바로 발행에 들어갑니다.

| 항목 | 어디서 받았나 | 어디에 저장 |
|---|---|---|
| 60일 장기 토큰 | 2.4 (b) | `.env` `IG_TOKEN_<CLIENT>` |
| IG 계정 ID | 2.4 (c) | `.env` `IG_ID_<CLIENT>` |
| 앱 ID / 시크릿 | 2.3 | `.env` `APP_ID_*` / `APP_SECRET_*` |

> 다음 → **[Part 3. n8n 자동 발행](../day2/3-n8n-publish)**
