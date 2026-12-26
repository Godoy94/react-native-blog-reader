import type { Post } from '../types'
import {
  excerpt,
  filterPosts,
  formatCount,
  formatReadingTime,
  hasActiveFilters,
  likeRatio,
  listTags,
  matchesQuery,
  normalize,
  pluralize,
  readingMinutes,
  relatedPosts,
  tagLabel,
  toSaved,
  wordCount,
} from './posts'

const post = (id: number, title: string, tags: string[], likes: number, views: number, body = 'Texto curto do artigo.'): Post => ({
  id,
  title,
  body,
  tags,
  reactions: { likes, dislikes: 10 },
  views,
  userId: 1,
})

const all = [
  post(1, 'His mother had always taught him', ['history', 'american', 'crime'], 192, 305),
  post(2, 'He was an expert but not in a discipline', ['fiction', 'english'], 50, 900),
  post(3, 'Dave was not exactly sure', ['english', 'classic', 'american'], 15, 38),
  post(4, 'Les mystères', ['french', 'mystery', 'crime'], 300, 1200),
]

describe('rótulos', () => {
  it('traduz tags conhecidas e capitaliza as demais', () => {
    expect(tagLabel('history')).toBe('História')
    expect(tagLabel('mystery')).toBe('Mistério')
    expect(tagLabel('travel')).toBe('Travel')
    expect(tagLabel('')).toBe('Sem tag')
  })

  it('normaliza acentos', () => {
    expect(normalize(' História ')).toBe('historia')
  })
})

describe('busca, filtros e ordenação', () => {
  it('busca por título, texto ou tag traduzida', () => {
    expect(matchesQuery(all[0], 'mother')).toBe(true)
    expect(matchesQuery(all[0], 'texto curto')).toBe(true)
    expect(matchesQuery(all[0], 'história')).toBe(true)
    expect(matchesQuery(all[1], 'crime')).toBe(false)
  })

  it('filtra por tag mantendo a ordem original', () => {
    expect(filterPosts(all, { query: '', tag: 'english', sort: 'recent' }).map((p) => p.id)).toEqual([2, 3])
  })

  it('ordena por visualizações e curtidas', () => {
    expect(filterPosts(all, { query: '', tag: null, sort: 'views' }).map((p) => p.id)).toEqual([4, 2, 1, 3])
    expect(filterPosts(all, { query: '', tag: null, sort: 'likes' }).map((p) => p.id)).toEqual([4, 1, 2, 3])
  })

  it('combina busca e tag', () => {
    expect(filterPosts(all, { query: 'dave', tag: 'american', sort: 'recent' }).map((p) => p.id)).toEqual([3])
    expect(filterPosts(all, { query: 'dave', tag: 'french', sort: 'recent' })).toEqual([])
  })

  it('detecta filtros ativos', () => {
    expect(hasActiveFilters({ query: '', tag: null, sort: 'recent' })).toBe(false)
    expect(hasActiveFilters({ query: '', tag: null, sort: 'views' })).toBe(true)
  })

  it('lista tags por frequência', () => {
    const tags = listTags(all)
    expect(tags[0].count).toBe(2)
    expect(tags.map((t) => t.tag).slice(0, 3).sort()).toEqual(['american', 'crime', 'english'])
  })
})

describe('leitura e números', () => {
  it('estima o tempo de leitura', () => {
    expect(wordCount('um dois três')).toBe(3)
    expect(readingMinutes('poucas palavras')).toBe(1)
    expect(readingMinutes(Array(450).fill('palavra').join(' '))).toBe(3)
    expect(formatReadingTime('oi')).toBe('1 min de leitura')
  })

  it('formata contagens grandes', () => {
    expect(formatCount(305)).toBe('305')
    expect(formatCount(1200)).toBe('1,2 mil')
  })

  it('calcula a proporção de curtidas', () => {
    expect(likeRatio({ reactions: { likes: 75, dislikes: 25 } })).toBe(0.75)
    expect(likeRatio({ reactions: { likes: 0, dislikes: 0 } })).toBe(0)
  })

  it('gera um resumo sem cortar palavras', () => {
    expect(excerpt('curto')).toBe('curto')
    const long = 'palavra '.repeat(40)
    const result = excerpt(long, 50)
    expect(result.endsWith('…')).toBe(true)
    expect(result.length).toBeLessThanOrEqual(51)
    expect(result).not.toContain('palavr…')
  })

  it('pluraliza e converte para a lista de leitura', () => {
    expect(pluralize(1, 'artigo', 'artigos')).toBe('1 artigo')
    expect(toSaved(all[0])).toEqual({ id: 1, title: all[0].title, tags: ['history', 'american', 'crime'], views: 305, likes: 192 })
  })

  it('sugere relacionados por tags em comum', () => {
    expect(relatedPosts(all[0], all).map((p) => p.id)).toEqual([4, 3])
    expect(relatedPosts(all[1], all, 1).map((p) => p.id)).toEqual([3])
  })
})
