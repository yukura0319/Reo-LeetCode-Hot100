import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const names = '哈希 双指针 滑动窗口 子串 普通数组 矩阵 链表 二叉树 图论 回溯 二分查找 栈 堆 贪心算法 动态规划 多维动态规划 技巧'.split(' ')
const levels = JSON.parse(readFileSync('metadata/difficulty.json', 'utf8'))
const order = JSON.parse(readFileSync('metadata/order.json', 'utf8'))
const output = resolve('site/content')
const seen = new Set()
const catalog = names.map(name => ({ name, url: 'topics/' + name, items: [] }))

// Mirror paths so relative images and links resolve exactly as in the repository.
rmSync(output, { recursive: true, force: true })
mkdirSync(output + '/topics', { recursive: true })
writeFileSync(output + '/index.md', '# HOT 100\n')

for (const dir of readdirSync('.', { withFileTypes: true })) {
  if (!dir.isDirectory() || !/^\d+-/.test(dir.name)) continue
  const topic = catalog.find(t => t.name === dir.name.replace(/^\d+-/, ''))
  if (!topic) throw new Error('未知专题 ' + dir.name)
  for (const file of readdirSync(dir.name)) {
    const path = dir.name + '/' + file
    if (!file.endsWith('.md')) {
      if (file === 'images') cpSync(path, output + '/' + path, { recursive: true })
      continue
    }
    const match = file.match(/^(\d+)[.-](.+)\.md$/)
    if (!match) continue
    const id = Number(match[1])
    if (seen.has(id)) throw new Error('重复题号 ' + id)
    seen.add(id)
    cpSync(path, output + '/' + path)
    const level = ['easy','medium','hard'].includes(levels[id]) ? levels[id] : 'unknown'
    topic.items.push({ id, title: match[2], level, url: path.slice(0, -3) })
  }
}
const topics = catalog.filter(t => t.items.length)
for (const topic of topics) writeFileSync(output + '/' + topic.url + '.md', '# ' + topic.name + '\n')
const rank = item => {
  const pos = order.indexOf(item.id)
  return pos < 0 ? Infinity : pos
}
for (const t of topics) t.items.sort((a,b) => rank(a) - rank(b) || a.id - b.id)
writeFileSync(output + '/topics.json', JSON.stringify(topics))
console.log(topics.length, '个专题，', seen.size, '篇题解')
