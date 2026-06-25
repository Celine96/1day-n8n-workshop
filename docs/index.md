---
layout: home

hero:
  name: "1DAY n8n WORKSHOP"
  text: "카드뉴스 인스타그램 자동 발행"
  tagline: 카드 제작에서 멈추지 않고, n8n으로 인스타그램 발행까지 자동으로. 여러 클라이언트 계정을 운영하는 스튜디오 PD를 위한 6시간 실습.
  actions:
    - theme: brand
      text: 시작하기 (Day 1)
      link: /day1/0-orientation
    - theme: alt
      text: 부록 · 트러블슈팅
      link: /appendix

features:
  - icon: "🧭"
    title: "Part 0. 오리엔테이션"
    details: "왜 자동 발행인가 — 스튜디오 PD의 다계정 운영 페인과 전체 그림"
    link: /day1/0-orientation
  - icon: "🖼️"
    title: "Part 1. 카드뉴스 제작"
    details: "config.json 1개로 카드 3~4장 + 캡션 자동 생성"
    link: /day1/1-cardnews
  - icon: "🔗"
    title: "Part 2. 발행 준비 (Meta 세팅)"
    details: "프로페셔널 전환 → FB 페이지 → 앱 생성 → 개발모드 토큰 발급"
    link: /day1/2-meta-setup
  - icon: "⚙️"
    title: "Part 3. n8n 자동 발행"
    details: "로컬 Docker n8n → 캐러셀 발행 워크플로 → 클라이언트 라우팅"
    link: /day2/3-n8n-publish
  - icon: "🔄"
    title: "Part 4. 운영 자동화 + SOP"
    details: "장기 토큰 자동 갱신 · 발행 대장 · 인수인계/권한 회수"
    link: /day2/4-operations
  - icon: "🧵"
    title: "Part 5. (심화) Threads 동시 발행"
    details: "같은 워크플로에 Threads 분기 추가하기"
    link: /day2/5-threads
---

## 이 워크숍이 끝나면

여러분은 **카드 폴더 하나를 떨구고 webhook 한 번**으로,
n8n이 이미지 호스팅 → Instagram Graph API 캐러셀 발행 → 결과 로깅까지
**자동으로 처리**하는 파이프라인을 갖게 됩니다.

- **[개념]** → 읽고 이해하는 파트
- **[실습]** → 직접 손으로 따라하는 파트
- **[체크포인트]** → "여기까지 됐으면 OK" 확인
- 막히면 언제든 질문하세요!

## 누구를 위한 워크숍인가

> 이 워크숍은 **개인 1계정**이 아니라, **여러 클라이언트의 인스타그램을 대행 운영하는 3인칭 스튜디오 PD**를 기준으로 설계됐습니다.
> 그래서 모든 단계를 "내 계정 1개"가 아니라 **"스튜디오 앱 1개 → 클라이언트 N개 계정"** 관점으로 다룹니다.

## 구성 — 2일 × 3시간 (총 6시간)

| 일자 | 파트 | 내용 | 시간 |
|---|---|---|---|
| **Day 1** | Part 0 | 오리엔테이션 | 20분 |
| | Part 1 | 카드뉴스 제작 | 60분 |
| | Part 2 | 발행 준비 (Meta 세팅) | 100분 |
| **Day 2** | Part 3 | n8n 자동 발행 | 90분 |
| | Part 4 | 운영 자동화 + SOP | 70분 |
| | Part 5 | (심화) Threads 동시 발행 | 20분 |

## 사전 준비물

- 노트북 (Windows / macOS), 인터넷 연결
- **Docker Desktop** 설치 (Part 3에서 n8n 셀프호스팅에 사용)
- 운영할 **클라이언트 인스타그램 계정** (또는 테스트용 본인 계정)
- 페이스북 계정 (Meta 개발자 콘솔 로그인용)
- **Cloudinary** 무료 계정 (이미지 호스팅)
- Claude Code (카드 제작·캡션 작성 보조)

> 코딩 경험은 필요 없습니다. 명령어는 전부 복사-붙여넣기로 따라할 수 있게 적어두었습니다.
