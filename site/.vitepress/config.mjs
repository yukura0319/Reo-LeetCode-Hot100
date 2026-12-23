import { defineConfig } from 'vitepress'
import topics from '../content/topics.json' with { type: 'json' }

const repo = process.env.GITHUB_REPOSITORY || 'yukura0319/Reo-LeetCode-Hot100'
export default defineConfig({
  lang: 'zh-CN',
  title: 'LeetCode HOT 100',
  description: '理解算法，独立实现。',
  srcDir: 'content',
  base: '/' + repo.split('/')[1] + '/',
  appearance: { initialValue: 'light' },
  scrollOffset: 24,
  themeConfig: { topics, github: 'https://github.com/' + repo },
  markdown: { headers: true, math: true, image: { lazyLoading: true } }
})
