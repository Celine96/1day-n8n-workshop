import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'ko-KR',
  title: '1DAY n8n WORKSHOP',
  description: 'n8n으로 카드뉴스 인스타그램 자동 발행 — 3인칭 스튜디오 PD용',
  base: '/1day-n8n-workshop/',
  ignoreDeadLinks: [
    // 로컬 n8n 주소는 빌드 환경에 존재하지 않음 — 정상
    /^https?:\/\/localhost/,
  ],
  themeConfig: {
    nav: [
      { text: '홈', link: '/' },
      { text: 'Day 1', link: '/day1/0-orientation' },
      { text: 'Day 2', link: '/day2/3-n8n-publish' },
      { text: '부록', link: '/appendix' },
    ],
    sidebar: [
      {
        text: '워크숍 소개',
        items: [
          { text: '시작하기', link: '/' },
        ],
      },
      {
        text: 'Day 1 — 카드 제작 + 발행 준비',
        collapsed: false,
        items: [
          { text: 'Part 0. 오리엔테이션', link: '/day1/0-orientation' },
          { text: 'Part 1. 카드뉴스 제작', link: '/day1/1-cardnews' },
          { text: 'Part 2. 발행 준비 (Meta 세팅)', link: '/day1/2-meta-setup' },
        ],
      },
      {
        text: 'Day 2 — n8n 발행 + 운영',
        collapsed: false,
        items: [
          { text: 'Part 3. n8n 자동 발행', link: '/day2/3-n8n-publish' },
          { text: 'Part 4. 운영 자동화 + SOP', link: '/day2/4-operations' },
          { text: 'Part 5. (심화) Threads 동시 발행', link: '/day2/5-threads' },
        ],
      },
      {
        text: '부록',
        items: [
          { text: '트러블슈팅 · 보안 · 참고', link: '/appendix' },
        ],
      },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/Celine96/1day-n8n-workshop' },
    ],
    outline: {
      level: [2, 3],
      label: '목차',
    },
    search: {
      provider: 'local',
    },
    docFooter: {
      prev: '이전',
      next: '다음',
    },
  },
})
