# Part 5. (심화) Threads 동시 발행

> **소요 20분 · [개념] · 기본 범위 밖**
> 기본 워크숍은 인스타그램까지입니다. 여유가 되면, **같은 카드·캡션·이미지 URL을 Threads에도** 함께 올리는 분기를 추가합니다.

## 5.1 핵심 아이디어 — IG 자산 재사용

Threads 발행은 IG와 **거의 같은 3스텝**입니다. 그리고 **Cloudinary 공개 URL을 그대로 재사용**하므로 이미지 업로드를 다시 할 필요가 없습니다. (번들 `channels/threads.py`)

### IG ↔ Threads 차이점 (이것만 다름)

| 항목 | Instagram | Threads |
|---|---|---|
| API 베이스 | `graph.facebook.com/v21.0` | `graph.threads.net/v1.0` |
| 발행 엔드포인트 | `/{ig-id}/media` → `/media_publish` | `/{user-id}/threads` → `/threads_publish` |
| 캡션 파라미터 | `caption` | `text` |
| 자식 미디어 타입 | (생략 가능) | `media_type=IMAGE` **명시 필요** |
| 캐러셀 최대 | 10장 | **20장** |
| 컨테이너 대기 | 가끔 processing | **FINISHED 상태 대기** 권장 |

## 5.2 Threads 캐러셀 3스텝

```bash
# ① 이미지마다 컨테이너 (IMAGE 명시)
POST https://graph.threads.net/v1.0/<USER_ID>/threads
  media_type=IMAGE
  image_url=<cloudinary secure_url>
  is_carousel_item=true
  access_token=<THREADS_TOKEN>

# ② 캐러셀 컨테이너
POST https://graph.threads.net/v1.0/<USER_ID>/threads
  media_type=CAROUSEL
  children=<id1>,<id2>,...
  text=<캡션>
  access_token=<THREADS_TOKEN>

# ③ 발행
POST https://graph.threads.net/v1.0/<USER_ID>/threads_publish
  creation_id=<carousel-id>
  access_token=<THREADS_TOKEN>
```

## 5.3 n8n에 분기 추가

발행 워크플로의 **③ media_publish 이후**(또는 병렬로) Threads 브랜치를 답니다.

```
[Cloudinary 공개 URL[]]
      ├─► [IG 캐러셀 3스텝]  → 발행
      └─► [Threads 캐러셀 3스텝]  → 발행   (같은 URL 재사용)
```

payload에 `also_threads: true` 같은 플래그를 두고, 그 값이 true일 때만 Threads 브랜치를 타게 IF 노드로 분기하면 게시물별로 선택 발행이 됩니다.

## 5.4 토큰은 별도 — 중요한 함정

::: danger Threads는 IG 앱에 못 붙입니다
번들 `get_threads_token.py` 주석대로, **기존 IG 앱은 'Business Login for Instagram' use case로 잠겨 Threads API를 추가할 수 없습니다.** Threads용 **새 앱**(use case: *Access the Threads API*)을 따로 만들어 `THREADS_APP_ID/SECRET` → 토큰을 발급받아야 합니다.
:::

- 권한: `threads_basic`, `threads_content_publish`
- 리다이렉트 URL: **localhost 불가** → 실제 도메인 필요 (Meta 정책)
- `.env`: `THREADS_TOKEN_<CLIENT>`, `THREADS_ID_<CLIENT>` 로 IG와 분리 저장

> **체크포인트 ✅** 테스트 계정에서 IG·Threads 양쪽에 같은 캐러셀이 올라오면 심화 성공.

> 다음 → **[부록](../appendix)**
