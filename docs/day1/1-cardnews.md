# Part 1. 카드뉴스 제작

> **소요 60분 · [개념] + [실습]**
> 매물/소재 1건 → **카드 3~4장(1080×1080) + 캡션 초안**까지. 발행은 Day 2에서 합니다. 이 파트의 목표는 "발행할 준비가 끝난 카드 폴더 하나"를 만드는 것.

## 1.1 파이프라인 개요 — config.json 하나가 전부

카드 한 세트는 **매물 1건의 모든 카피·데이터·경로를 담은 `config.json` 하나**로 만들어집니다.
렌더 스크립트(`build_cards.py`)가 이 config를 읽어 HTML 템플릿에 값을 끼우고, Playwright(Chromium)로 캡처해 PNG를 뽑습니다.

```
자동화/
├─ build_cards.py        ← 렌더 본체 (이 폴더만 있으면 작동)
├─ fetch_property.py     ← 새 매물 데이터 자동 조회 (선택)
├─ config.json          ← 매물 1건의 카피·데이터·경로
├─ templates/           ← card_cover / card_data / card_insight / card_cta (.html)
├─ assets/              ← 엠블럼, 폰트(Pretendard 번들)
└─ input/photos, input/maps   ← 사진·지도 원본
```

산출물은 비율별 폴더로 저장됩니다.

```
산출물/완성_<지번>/
├─ 4x5/   01_커버 · 02_실거래가 · 03_인사이트 · 04_CTA.png   (1080×1350, 기본)
└─ 1x1/   동일 4장                                          (1080×1080)
```

::: info 카드 4장 구성
**커버**(사진+헤드라인) → **실거래가**(초대형 매매가+데이터표+지도) → **인사이트**(한 줄 해석) → **CTA**(워드마크+슬로건). 인스타 캐러셀로 좌→우 넘기는 순서입니다.
:::

## 1.2 [실습] 빠른 렌더 — 이미 있는 config로 카드 뽑기

먼저 손맛부터. 준비된 예제 config로 카드를 한 번 뽑아봅니다.

::: code-group
```bash [터미널]
# 자동화 폴더에서
python build_cards.py                  # 기본 = 4:5 (인스타 피드용)
python build_cards.py --ratio 1x1      # 1:1 정사각
python build_cards.py --ratio both     # 둘 다
```
```text [더블클릭]
자동화\생성.bat 더블클릭 → 같은 결과
```
:::

> **체크포인트 ✅** `산출물/완성_<지번>/4x5/` 에 PNG 4장이 생겼나요? 열어서 카드가 보이면 성공입니다.

### config.json 핵심 필드

카피·숫자를 바꾸려면 **`config.json`을 직접 수정**한 뒤 다시 렌더하면 됩니다.

| 블록 | 필드 | 설명 |
|---|---|---|
| (공통) | `output_dir` / `photo` / `map` | 결과 폴더 · 배경 사진 · 지도 (프로젝트 루트 기준 상대경로) |
| | `grade` | `true`=원본 사진 자동 보정 / `false`=이미 보정된 사진 톤 보존 |
| `cover` | eyebrow / headline_pre / price / headline_post / source / photo_credit | 커버 카드 카피 |
| `data` | eyebrow / bignum / rows[{label,value}] / station | 실거래가 카드 (rows = 데이터표) |
| `cta` | hero1 / hero2 / sub / signoff / handle | 마지막 CTA 카드 (handle = `@계정`) |

::: tip Claude Code로 카피 다듬기
config의 카피를 일일이 손보지 말고 Claude Code에 맡기세요.
> "이 config.json의 cover.headline과 cta.sub를 더 FOMO 자극되게, 과장 없이 3안씩 제안해줘."
:::

## 1.3 [실습] 새 매물 만들기 — prepare → 사진 드롭 → build

새 매물은 **준비할 수동 입력 4가지**만 있으면 됩니다.

1. **지번** (예: `구로구 구로동 1128-1`)
2. **매수자 + 매물명** (기사에서)
3. **건물 사진** (직접 촬영/수집)
4. **기사** (URL 또는 본문 — 캡션·팩트체크용)

### ① prepare — 데이터·지도·골격 자동 생성

```bash
python fetch_property.py --address "구로구 구로동 1128-1" \
  --buyer "마스턴투자운용" --name "포포인츠 바이 쉐라톤 서울 구로"
```

- 실거래가·건축물대장·지도를 조회해 **`config_<지번>.json` 골격**과 **`캡션_draft.txt`**를 만듭니다.
- 사진은 자동으로 받지 않습니다 → 다음 단계에서 직접 넣습니다.

::: warning 데이터 조회는 실데이터만
수치(매매가·평당가·대지·연면적·준공)는 **조회/기사 확정값만** 씁니다. 추정 금지. 조회가 비면 골격만 생기니, 빈 값은 기사에서 채웁니다.
:::

### ② 사진 드롭 (수동)

안내된 슬롯에 건물 사진을 넣습니다.

```
자동화/input/photos/<지번>.png    ← 여기에 jpg/png 한 장
```

### ③ build — 카드 렌더

```bash
python build_cards.py --config config_구로구_구로동_1128-1.json
```

→ `산출물/완성_구로구_구로동_1128-1/` 에 카드 4장 + `캡션_draft.txt`.

## 1.4 캡션 초안 + 검수 포인트

캡션은 `캡션_draft.txt`로 초안이 잡힙니다. 이걸 **Claude Code로 프로즈(자연스러운 문장)** 다듬습니다.

> "이 캡션 초안을 딜 도감 톤(정보성 + 약간의 FOMO + 따뜻한 절제)으로 다듬어줘. 과장·하드영업 금지. 핸들은 @deal_archive."

::: danger 발행 전 검수는 필수 — Day 2에서 자동화하지만, 원칙은 지금부터
모든 게시물은 발행 전 **두 가지**를 통과해야 합니다.
1. **카드·캡션의 사실/핸들/브랜드/표기** 검수
2. **캡션 vs 기사 원문 팩트체크** — 특히 수치 출처 구분(국토부 실거래가 vs 보도)

Part 4.2에서 이 검수를 **발행 게이트**로 못 박습니다. 지금은 "발행 전엔 반드시 사람이 한 번 본다"만 기억하세요.
:::

## 체크포인트 ✅

- [ ] `python build_cards.py`로 카드 4장을 뽑아봤다
- [ ] config.json에서 카피 한 줄을 바꿔 다시 렌더해봤다
- [ ] `산출물/완성_<지번>/` 폴더에 **카드 4장 + 캡션 초안**이 모여 있다

> 이 폴더가 바로 Day 2에서 **n8n에 떨궈 발행할 입력물**입니다.

> 다음 → **[Part 2. 발행 준비 (Meta 세팅)](./2-meta-setup)**
