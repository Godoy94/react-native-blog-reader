import { fetchPost, fetchPosts, mapPost } from './postApi'

const raw = { id: 1, title: 'Título', body: 'Corpo', tags: ['history'], reactions: { likes: 5, dislikes: 2 }, views: 10, userId: 3 }

const mockFetch = (impl: (url: string) => { ok?: boolean; status?: number; body?: unknown }) => {
  const fn = jest.fn(async (url: string) => {
    const r = impl(url)
    return { ok: r.ok ?? true, status: r.status ?? 200, json: async () => r.body }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

describe('mapPost', () => {
  it('converte os campos da API', () => {
    expect(mapPost(raw)).toEqual(raw)
  })

  it('aceita reações no formato numérico antigo e preenche padrões', () => {
    const p = mapPost({ id: 2, reactions: 7 as unknown as { likes: number; dislikes: number } })
    expect(p.reactions).toEqual({ likes: 7, dislikes: 0 })
    expect(p.title).toBe('Artigo sem título')
    expect(p.tags).toEqual([])
    expect(mapPost(null).id).toBe(0)
  })
})

describe('fetchPosts', () => {
  it('busca a lista de artigos', async () => {
    const fn = mockFetch(() => ({ body: { posts: [raw], total: 1 } }))
    await expect(fetchPosts(30)).resolves.toEqual([raw])
    expect(fn).toHaveBeenCalledWith('https://dummyjson.com/posts?limit=30')
  })

  it('falha com resposta inválida', async () => {
    mockFetch(() => ({ body: {} }))
    await expect(fetchPosts()).rejects.toThrow('Resposta inválida da DummyJSON Posts API.')
  })

  it('trata falha de rede', async () => {
    globalThis.fetch = jest.fn(async () => {
      throw new Error('offline')
    }) as unknown as typeof fetch
    await expect(fetchPosts()).rejects.toThrow('Sem conexão com a DummyJSON Posts API. Verifique sua internet.')
  })
})

describe('fetchPost', () => {
  it('busca um artigo por id', async () => {
    const fn = mockFetch(() => ({ body: raw }))
    await expect(fetchPost('1')).resolves.toEqual(raw)
    expect(fn).toHaveBeenCalledWith('https://dummyjson.com/posts/1')
  })

  it('trata 404 e ids inválidos', async () => {
    const fn = mockFetch(() => ({ ok: false, status: 404 }))
    await expect(fetchPost(999)).rejects.toThrow('Artigo não encontrado.')
    await expect(fetchPost('abc')).rejects.toThrow('Artigo não encontrado.')
    expect(fn).toHaveBeenCalledTimes(1)
  })
})
