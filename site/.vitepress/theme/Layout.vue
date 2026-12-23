<script setup>
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import Outline from './Outline.vue'
import { CodeXml, Search, Moon, Sun, Github, FolderClosed, ChevronRight, ChevronLeft, X } from 'lucide-vue-next'

const { page, theme, isDark } = useData()
const levels = { easy:'简单', medium:'中等', hard:'困难', unknown:'待核对' }
const path = computed(() => page.value.relativePath.replace(/\.md$/, ''))
const topics = computed(() => theme.value.topics)
const all = computed(() => topics.value.flatMap(t => t.items))
const topic = computed(() => topics.value.find(t => t.url === path.value || t.items.some(i => i.url === path.value)))
const position = computed(() => all.value.findIndex(i => i.url === path.value))
const article = computed(() => all.value[position.value])
const hasOutline = computed(() => article.value && page.value.headers.length > 0)
const link = item => withBase('/' + item.url + '.html')
const dialog = ref()
const query = ref('')
function search() {
  query.value = ''
  dialog.value.showModal()
}
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  return all.value.filter(i => String(i.id).includes(q) || Number(q) === i.id || i.title.toLowerCase().includes(q))
    .sort((a,b) => Number(b.id === Number(q)) - Number(a.id === Number(q)))
})
</script>

<template>
  <header>
    <div class="bar">
      <a class="brand" :href="withBase('/')"><CodeXml/>LeetCode HOT 100</a>
      <button aria-label="搜索" @click="search"><Search/></button>
      <button aria-label="切换主题" @click="isDark = !isDark"><Sun v-if="isDark"/><Moon v-else/></button>
      <a aria-label="GitHub" :href="theme.github" target="_blank" rel="noopener"><Github/></a>
    </div>
  </header>
  <dialog ref="dialog" aria-label="搜索" @click.self="dialog.close()">
    <div class="field"><Search/><input v-model="query" autofocus type="search" placeholder="搜索题目、题号..."><button aria-label="关闭" @click="dialog.close()"><X/></button></div>
    <a v-for="r in results" :key="r.id" :href="link(r)" @click="dialog.close()">{{ r.id }}　{{ r.title }}</a>
    <p v-if="query.trim() && !results.length" class="muted">未找到相关题解</p>
  </dialog>
  <div class="shell" :class="{ reading: hasOutline }">
    <aside>
      <nav aria-label="算法专题">
        <strong>算法专题</strong>
        <a v-for="t in topics" :key="t.name" :href="link(t)" :class="{ active: t === topic }">{{ t.name }}</a>
      </nav>
    </aside>
    <main v-if="path === 'index'" class="home">
      <div class="muted">ALGORITHM KNOWLEDGE BASE</div>
      <h1>HOT 100</h1>
      <p class="muted">理解算法，独立实现。</p>
      <button class="field" @click="search"><Search/>搜索题目、题号...</button>
      <a v-for="t in topics" :key="t.name" :href="link(t)" class="row">
        <FolderClosed/>{{ t.name }}<ChevronRight/>
      </a>
    </main>
    <main v-else-if="topic" :key="path">
      <a class="back" :href="article ? link(topic) : withBase('/')"><ChevronLeft/>返回{{ article ? ' '+topic.name : '首页' }}</a>
      <template v-if="!article">
        <h1>{{ topic.name }}</h1>
        <p class="muted subtitle">LeetCode HOT 100 · {{ topic.name }}</p>
        <a v-for="item in topic.items" :key="item.id" :href="link(item)" class="row entry">
          <span class="muted">{{ item.id }}</span><strong>{{ item.title }}</strong>
          <span class="badge" :class="item.level">{{ levels[item.level] }}</span><ChevronRight/>
        </a>
        <footer class="muted">LeetCode HOT 100 · Python</footer>
      </template>
      <template v-else>
        <p class="muted crumb">{{ topic.name }} / {{ article.id }}</p>
        <Content class="vp-doc"/>
        <nav class="pager">
          <template v-for="step in [-1,1]" :key="step">
            <a v-if="all[position+step]" :href="link(all[position+step])" :rel="step === 1 ? 'next' : 'prev'">
              <span class="muted">{{ step === -1 ? '上一题' : '下一题' }}</span>
              {{ all[position+step].title }}
            </a>
          </template>
        </nav>
      </template>
    </main>
    <main v-else><a :href="withBase('/')">返回首页</a><h1>404</h1></main>
    <Outline v-if="hasOutline" :key="path" :headers="page.headers"/>
  </div>
</template>
