import type { Post, SavedPost } from '../types'

const TAG_LABELS: Record<string, string> = {
  history: 'História',
  american: 'Americana',
  crime: 'Crime',
  french: 'Francesa',
  fiction: 'Ficção',
  english: 'Inglesa',
  mystery: 'Mistério',
  love: 'Romance',
  magical: 'Mágica',
  classic: 'Clássico',
  life: 'Vida',
  books: 'Livros',
}

export const tagLabel = (tag: string) => TAG_LABELS[tag] ?? (tag ? tag.charAt(0).toUpperCase() + tag.slice(1) : 'Sem tag')

export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function matchesQuery(post: Post, query: string): boolean {
  const q = normalize(query)
  if (!q) return true
  if (normalize(post.title).includes(q) || normalize(post.body).includes(q)) return true
  return post.tags.some((t) => normalize(t).includes(q) || normalize(tagLabel(t)).includes(q))
}

export type SortKey = 'recent' | 'views' | 'likes'

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'recent', label: 'Ordem original' },
  { key: 'views', label: 'Mais vistos' },
  { key: 'likes', label: 'Mais curtidos' },
]

export interface PostFilters {
  query: string
  tag: string | null
  sort: SortKey
}

export function filterPosts(posts: Post[], filters: PostFilters): Post[] {
  const result = posts.filter((p) => matchesQuery(p, filters.query) && (!filters.tag || p.tags.includes(filters.tag)))
  if (filters.sort === 'views') return [...result].sort((a, b) => b.views - a.views || a.id - b.id)
  if (filters.sort === 'likes') return [...result].sort((a, b) => b.reactions.likes - a.reactions.likes || a.id - b.id)
  return [...result].sort((a, b) => a.id - b.id)
}

export const hasActiveFilters = (f: PostFilters) => Boolean(f.query.trim() || f.tag || f.sort !== 'recent')

/** Tags presentes, da mais frequente para a menos frequente (empate em ordem alfabética pt-BR). */
export function listTags(posts: Post[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const p of posts) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || tagLabel(a.tag).localeCompare(tagLabel(b.tag), 'pt-BR'))
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

/** Tempo estimado de leitura em minutos (200 palavras por minuto, mínimo 1). */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.ceil(wordCount(text) / 200))
}

export function formatReadingTime(text: string): string {
  const m = readingMinutes(text)
  return `${m} min de leitura`
}

export function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
  return n.toLocaleString('pt-BR')
}

/** Proporção de curtidas sobre o total de reações (0 a 1). */
export function likeRatio(post: Pick<Post, 'reactions'>): number {
  const total = post.reactions.likes + post.reactions.dislikes
  return total === 0 ? 0 : post.reactions.likes / total
}

export function excerpt(text: string, max = 140): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:!?]$/, '')}…`
}

export function pluralize(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`
}

export const toSaved = (post: Post): SavedPost => ({
  id: post.id,
  title: post.title,
  tags: post.tags,
  views: post.views,
  likes: post.reactions.likes,
})

/** Artigos relacionados: compartilham ao menos uma tag, ordenados por tags em comum. */
export function relatedPosts(post: Post, posts: Post[], limit = 3): Post[] {
  return posts
    .filter((p) => p.id !== post.id)
    .map((p) => ({ p, shared: p.tags.filter((t) => post.tags.includes(t)).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || b.p.views - a.p.views)
    .slice(0, limit)
    .map((x) => x.p)
}
