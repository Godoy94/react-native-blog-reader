import type { Post, PostsResponse } from '../types'
import { ApiError, getJson } from './http'

export const POSTS_API = 'https://dummyjson.com/posts'
const SERVICE = 'DummyJSON Posts API'

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean) : [])

export function mapPost(raw: Partial<Post> | null | undefined): Post {
  const reactions = raw?.reactions
  return {
    id: num(raw?.id),
    title: text(raw?.title) || 'Artigo sem título',
    body: text(raw?.body),
    tags: list(raw?.tags),
    reactions: {
      likes: typeof reactions === 'object' && reactions ? num(reactions.likes) : num(reactions),
      dislikes: typeof reactions === 'object' && reactions ? num(reactions.dislikes) : 0,
    },
    views: num(raw?.views),
    userId: num(raw?.userId),
  }
}

export async function fetchPosts(limit = 30): Promise<Post[]> {
  const data = await getJson<Partial<PostsResponse>>(`${POSTS_API}?limit=${limit}`, SERVICE)
  if (!data || !Array.isArray(data.posts)) throw new ApiError('Resposta inválida da DummyJSON Posts API.')
  return data.posts.map(mapPost)
}

export async function fetchPost(id: number | string): Promise<Post> {
  const numeric = Number(id)
  if (!Number.isInteger(numeric) || numeric <= 0) throw new ApiError('Artigo não encontrado.')
  const data = await getJson<Partial<Post>>(`${POSTS_API}/${numeric}`, SERVICE, 'Artigo não encontrado.')
  if (!data || typeof data.id !== 'number') throw new ApiError('Resposta inválida da DummyJSON Posts API.')
  return mapPost(data)
}
