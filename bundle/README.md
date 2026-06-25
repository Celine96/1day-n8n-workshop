# bundle — 실습 자료

워크숍에서 그대로 쓰는 파일 모음입니다.

| 파일 | 설명 | 다루는 파트 |
|---|---|---|
| `docker-compose.yml` | n8n 로컬 셀프호스팅 (이미지 볼륨 마운트) | Part 3.1 |
| `.env.example` | 클라이언트별 토큰 네이밍 규칙 (복사해서 `.env` 생성) | Part 2.4 / 3.5 |
| `n8n/instagram_publish_workflow_full.json` | Graph API 노드까지 완성한 발행 워크플로 (n8n Import) | Part 3.2 |
| `samples/` | 발행 테스트용 샘플 카드 + 캡션 | Part 3.6 |

## 빠른 시작

```bash
# 1) 환경변수 준비
cp .env.example .env        # 실제 토큰/Cloudinary 값 채우기 (Part 2.4)

# 2) n8n 기동
docker compose up -d        # http://localhost:5678

# 3) 워크플로 임포트
#    n8n ⋯ → Import from File → n8n/instagram_publish_workflow_full.json
#    저장 후 Active 토글 ON

# 4) 첫 발행 테스트 (Part 3.6의 curl)
```

> ⚠️ `.env`(실제 키)는 절대 깃에 올리지 마세요. `.gitignore`가 차단합니다.

## samples 준비

테스트용 카드는 딜 도감 파이프라인으로 직접 생성합니다.

```bash
# 자동화 폴더에서
python build_cards.py --ratio 1x1
# → 산출물/완성_<지번>/1x1/01_커버.png ... 04_CTA.png
```

이 PNG들을 `samples/`에 복사하거나, `docker-compose.yml`이 `산출물/`을 `/data/output`으로
마운트하므로 webhook의 `image_paths`에 `/data/output/완성_<지번>/1x1/...` 경로를 바로 써도 됩니다.
