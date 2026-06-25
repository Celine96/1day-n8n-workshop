# Part 3. n8n 자동 발행

> **소요 90분 · [실습]**
> 6단계의 **5번**. Day 1에서 만든 카드 폴더 + 토큰으로, **로컬 Docker n8n**이 캐러셀을 자동 발행하게 만듭니다.

## 3.1 n8n 로컬 Docker 설치

n8n은 노드를 선으로 잇는 **자동화 워크플로 도구**입니다. 이 워크숍은 **로컬 Docker 셀프호스팅**(무료, 데이터가 내 PC에)으로 씁니다.

::: tip 사전 준비
**Docker Desktop**이 설치·실행 중이어야 합니다. ([docker.com](https://www.docker.com/products/docker-desktop) → 설치 후 한 번 실행)
:::

번들의 **`bundle/docker-compose.yml`** 폴더에서:

```bash
docker compose up -d
```

`docker-compose.yml` 핵심은 **이미지 폴더를 컨테이너 안으로 마운트**하는 것입니다.

```yaml
services:
  n8n:
    image: n8nio/n8n:latest
    ports:
      - "5678:5678"
    environment:
      - GENERIC_TIMEZONE=Asia/Seoul
      - N8N_SECURE_COOKIE=false
    volumes:
      - ./n8n_data:/home/node/.n8n          # 워크플로·자격증명 영속
      - "../../산출물:/data/output:ro"        # 카드 PNG를 컨테이너에서 읽기(읽기전용)
```

> 브라우저에서 **http://localhost:5678** 접속 → 최초 1회 계정 생성.

::: info 왜 폴더를 마운트하나
n8n 컨테이너는 격리돼 있어서 내 PC의 `산출물/` 폴더를 그냥은 못 봅니다. 그래서 **`/data/output`이라는 컨테이너 내부 경로로 연결(mount)**합니다. 그래서 webhook payload의 이미지 경로도 `/data/output/...` 형태로 보냅니다. (번들 `n8n_publisher.py`의 `_to_container_path`가 이 변환을 합니다.)
:::

> **체크포인트 ✅** localhost:5678에서 n8n 대시보드가 뜨면 성공.

## 3.2 발행 워크플로 임포트 & 구조 이해

번들의 **`bundle/n8n/instagram_publish_workflow_full.json`**을 임포트합니다.

1. n8n 우상단 **⋯ → Import from File**
2. `instagram_publish_workflow_full.json` 선택

워크플로 구조는 이렇습니다.

```
[Webhook 수신]  POST /webhook/instagram-publish
      │   payload: { client, type, caption, hashtags, image_paths[], image_count }
      ▼
[입력값 검증]  image_count > 0 AND channel == instagram   ── 실패 → [에러 응답 400]
      ▼
[클라이언트 라우팅]  client 값 → 해당 IG_ID/IG_TOKEN 선택   (3.5)
      ▼
[이미지 호스팅]  로컬 PNG → Cloudinary 업로드 → 공개 URL[]   (3.3)
      ▼
[Graph API · 캐러셀 3스텝]                                  (3.4)
   ① 이미지별 미디어 컨테이너 생성 (is_carousel_item=true)
   ② 캐러셀 컨테이너 생성 (media_type=CAROUSEL, children=[...], caption)
   ③ 발행 (media_publish)
      ▼
[결과 로깅]  성공/실패 → 발행 대장(Part 4.2)
      ▼
[성공 응답]  { status: published, permalink }
```

::: info 출발점: 번들 워크플로의 현재 상태
REXA 원본(`marketing_agent/n8n/instagram_publish_workflow.json`)은 **수신·검증까지만** 구현돼 있고 Graph API 노드는 Sticky Note에 TODO로만 있었습니다. 이 워크숍 번들(`_full.json`)은 **그 TODO를 완성한 교안용 사본**입니다. (원본은 수정하지 않습니다.)
:::

## 3.3 이미지 호스팅 (Cloudinary)

::: danger Graph API는 로컬 파일을 못 받습니다 — 반드시 공개 URL
Instagram 발행은 **인터넷에서 접근 가능한 이미지 URL**만 받습니다. 그래서 로컬 카드 PNG를 먼저 **Cloudinary**에 올려 공개 URL로 바꿉니다.
:::

**[실습] Cloudinary 세팅**
1. [cloudinary.com](https://cloudinary.com) 무료 가입 → Dashboard에서 **Cloud name / API Key / API Secret** 확인
2. n8n의 이미지 호스팅 노드(HTTP Request)에 업로드 엔드포인트 설정:

```
POST https://api.cloudinary.com/v1_1/<cloud_name>/image/upload
form-data:
  file        = (컨테이너 경로의 PNG, 예: /data/output/완성_.../01_커버.png)
  upload_preset = <unsigned preset>   또는 signed(api_key+timestamp+signature)
→ 응답의 secure_url 이 공개 이미지 URL
```

::: tip unsigned upload preset이 가장 쉬움
Cloudinary Settings → Upload → **Add upload preset** → Signing Mode: **Unsigned** 로 만들면, API Secret 없이 `upload_preset` 이름만으로 업로드됩니다. 교육·테스트엔 이게 편합니다. (운영은 signed 권장)
:::

> **체크포인트 ✅** 카드 1장을 수동으로 업로드해 `secure_url`을 브라우저에서 열어 이미지가 보이면 OK.

## 3.4 Graph API 캐러셀 3스텝 — 핵심 메커니즘

캐러셀(여러 장)은 **컨테이너를 쌓아 올리는 3스텝**입니다. n8n 노드 3개(+반복)로 구현돼 있습니다.

```bash
# ① 이미지마다 미디어 컨테이너 (carousel item)
POST https://graph.facebook.com/v21.0/<IG_ID>/media
  image_url=<cloudinary secure_url>
  is_carousel_item=true
  access_token=<IG_TOKEN>
# → { "id": "<item-container-id>" }   ← 장수만큼 반복해서 id 수집

# ② 캐러셀 컨테이너 (자식들을 묶고 캡션 첨부)
POST https://graph.facebook.com/v21.0/<IG_ID>/media
  media_type=CAROUSEL
  children=<id1>,<id2>,<id3>,<id4>
  caption=<캡션 + 해시태그>
  access_token=<IG_TOKEN>
# → { "id": "<carousel-container-id>" }

# ③ 발행
POST https://graph.facebook.com/v21.0/<IG_ID>/media_publish
  creation_id=<carousel-container-id>
  access_token=<IG_TOKEN>
# → { "id": "<published-media-id>" }   ← 게시 완료!
```

::: warning 캐러셀 제약 (외우세요)
- 한 캐러셀에 **2~10장**. (카드 3~4장이면 안전)
- 이미지는 **JPEG 권장**, 공개 URL이어야 함.
- 컨테이너 생성 직후 발행이 가끔 `processing`일 수 있음 → **짧은 대기 후 재시도** 노드 권장.
- 단일 이미지면 ①을 건너뛰고 바로 `image_url`로 컨테이너 → 발행.
:::

## 3.5 클라이언트 라우팅 — 다계정의 핵심

webhook payload의 **`client`** 값으로 어느 계정에 쏠지 고릅니다. n8n의 **Set / Switch 노드**에서 분기합니다.

```
payload.client = "clientA"
   → IG_ID  = {{$env.IG_ID_CLIENTA}}
   → IG_TOKEN = {{$env.IG_TOKEN_CLIENTA}}

payload.client = "clientB"
   → IG_ID  = {{$env.IG_ID_CLIENTB}}
   → IG_TOKEN = {{$env.IG_TOKEN_CLIENTB}}
```

`.env` 값은 `docker-compose.yml`의 `env_file: ../bundle/.env` 로 n8n 컨테이너에 주입하면 n8n 표현식 `$env.IG_TOKEN_CLIENTA` (이중 중괄호로 감싸 사용)로 참조됩니다.

::: tip 라우팅을 깔끔하게
Switch 노드 대신 **n8n 자격증명(Credentials)**을 클라이언트별로 등록하거나, 작은 매핑 테이블(Code 노드)로 `client → {id, token}`을 반환하게 하면 클라이언트가 늘어도 노드 수가 안 늘어납니다.
:::

## 3.6 [실습] 첫 캐러셀 발행

먼저 **테스트 계정**으로 쏴봅니다. (실 클라이언트 계정은 검수 통과 후)

```bash
curl -X POST http://localhost:5678/webhook/instagram-publish \
  -H 'Content-Type: application/json' \
  -d '{
    "channel": "instagram",
    "client": "test",
    "type": "carousel",
    "content_id": "guro_1128_1",
    "caption": "구로동 포포인츠 바이 쉐라톤 859억 거래 ...\n\n@deal_archive",
    "hashtags": ["상업용부동산","딜도감","구로"],
    "image_paths": [
      "/data/output/완성_구로구_구로동_1128-1/1x1/01_커버.png",
      "/data/output/완성_구로구_구로동_1128-1/1x1/02_실거래가.png",
      "/data/output/완성_구로구_구로동_1128-1/1x1/03_인사이트.png",
      "/data/output/완성_구로구_구로동_1128-1/1x1/04_CTA.png"
    ],
    "image_count": 4
  }'
```

> **체크포인트 ✅** n8n 실행 로그가 ③ media_publish까지 초록불이고, 테스트 계정 피드에 캐러셀이 올라왔으면 **자동 발행 성공!** 🎉

::: info webhook test vs production URL
n8n 워크플로를 **저장·활성화(Active)** 하면 `/webhook/...`(운영 URL)이 살아납니다. 편집 중 테스트는 캔버스의 **"Listen for test event"** + `/webhook-test/...` URL을 씁니다.
:::

> 다음 → **[Part 4. 운영 자동화 + SOP](./4-operations)**
