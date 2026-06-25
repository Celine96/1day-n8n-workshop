# 부록 — 트러블슈팅 · 보안 · 참고

## A. 트러블슈팅

### 토큰 / 인증

| 증상 | 원인 | 해결 |
|---|---|---|
| 발행이 `OAuthException` (code 190) | 토큰 만료/무효 | Part 2.4로 재발급, 또는 Part 4.1 refresh 확인 |
| 도달·발행이 **조용히 0** | 토큰 만료를 예외가 가림 | `token_status.json` 잔여일 확인 → 강제 refresh |
| refresh가 안 됨 | 토큰이 24시간 미경과 | IG 정책상 24h 후 가능 — 시간 두고 재시도 |
| 권한 부족 에러 | scope 누락 | `instagram_content_publish` 등 권한 재확인 |

### 이미지 / Cloudinary

| 증상 | 원인 | 해결 |
|---|---|---|
| `image_url` 거부 | 비공개/접근불가 URL | Cloudinary `secure_url`인지, 브라우저로 열리는지 확인 |
| 컨테이너가 계속 `processing` | 발행이 너무 빠름 | 컨테이너 생성 후 **대기(2~5초) 노드** 삽입 후 publish |
| 카드가 깨져 보임 | 비율/용량 문제 | JPEG·정사각(1x1) 권장, 8MB 이하 |

### n8n / Docker

| 증상 | 원인 | 해결 |
|---|---|---|
| 컨테이너가 이미지를 못 찾음 | 볼륨 마운트 경로 불일치 | `docker-compose.yml`의 `:/data/output` 매핑과 payload 경로 일치 확인 |
| webhook 404 | 워크플로 비활성 | 워크플로 **Active** 토글 ON (운영 URL은 `/webhook/...`) |
| `$env.IG_TOKEN_*` 가 빈 값 | env 미주입 | compose에 `env_file: ../bundle/.env` 추가 후 재기동 |
| 로그인 쿠키 경고 | HTTPS 아님 | 로컬은 `N8N_SECURE_COOKIE=false` |

## B. 보안 — 반드시 지킬 것

::: danger 비밀키는 절대 깃에 올리지 않습니다
- `.env`(실제 토큰/시크릿)는 이 repo의 `.gitignore`가 차단합니다. **`.env.example`만 커밋**.
- 토큰 = 비밀번호. 슬랙/메모/이슈에 평문 금지. 공유는 1Password 같은 보안 채널.
- 클라이언트 계약 종료 시 **권한 회수**(Part 4.3) 필수 — 토큰 삭제만으론 부족, 앱-계정 연결을 끊으세요.
- Cloudinary는 테스트엔 unsigned preset, **운영은 signed** 업로드 권장.
:::

## C. 발행 경로 비교 — Facebook Login vs Instagram Login

| | Facebook Login (본문 6단계) | Instagram Login (번들 코드) |
|---|---|---|
| API 베이스 | `graph.facebook.com` | `graph.instagram.com` |
| FB 페이지 | **필요** (IG-페이지 연결) | 불필요 |
| 발행 ID | `instagram_business_account.id` | IG 비즈니스 user id |
| 토큰 refresh | `fb_exchange_token` 재호출 | `refresh_access_token` (`ig_refresh_token`) |
| 캐러셀 3스텝 | **동일** | **동일** |

> 본문은 6단계(Facebook Login)를 기준으로 썼습니다. 번들 REXA 코드는 Instagram Login 변형이며, **캐러셀 발행 개념은 1:1로 옮겨집니다.**

## D. 번들 자료 안내

| 파일 | 용도 |
|---|---|
| `bundle/docker-compose.yml` | n8n 로컬 셀프호스팅 (이미지 볼륨 마운트) |
| `bundle/n8n/instagram_publish_workflow_full.json` | Graph API 노드까지 완성한 발행 워크플로 (임포트용) |
| `bundle/.env.example` | 클라이언트별 토큰 네이밍 규칙 (실제 키 없음) |
| `bundle/samples/` | 발행 테스트용 샘플 카드 + 캡션 |

## E. 참고 — 실제 운영 코드 위치

이 워크숍은 아래 **실제 동작하는 코드**를 근거로 구성했습니다 (수정하지 않고 참조).

- `marketing_agent/channels/instagram.py` — Cloudinary 업로드 + Graph API 캐러셀 3스텝
- `marketing_agent/channels/n8n_publisher.py` — webhook 송신 + 컨테이너 경로 변환
- `marketing_agent/channels/threads.py` — Threads 캐러셀 발행
- `marketing_agent/tools/token_health.py` — 장기 토큰 자동 갱신(60→14일)
- `marketing_agent/n8n/instagram_publish_workflow.json` — webhook 골격(원본)
- `자동화/build_cards.py`, `자동화/fetch_property.py` — 카드 제작 파이프라인

## F. 다음 단계

- 발행 대장을 Notion/스프레드시트로 연결해 클라이언트 리포트 자동화
- KPI 추적(도달·저장·팔로워)을 IG Insights API로 붙여 주간 리포트
- 검수 게이트를 검수 에이전트(LLM)로 1차 자동화 + 사람 최종 컨펌
