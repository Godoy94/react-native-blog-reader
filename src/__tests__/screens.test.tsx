import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import PostsScreen from '../app/index'
import PostDetailScreen from '../app/post/[id]'
import ReadingListScreen from '../app/reading-list'
import { useReaderStore } from '../store/readerStore'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = {
  index: PostsScreen,
  'reading-list': ReadingListScreen,
  'post/[id]': PostDetailScreen,
}

const posts = [
  { id: 1, title: 'His mother had always taught him', body: 'His mother had always taught him not to ever think of himself as better than others.', tags: ['history', 'american', 'crime'], reactions: { likes: 192, dislikes: 25 }, views: 305, userId: 121 },
  { id: 2, title: 'He was an expert but not in a discipline', body: 'He was an expert but not in a discipline that anyone could fully appreciate.', tags: ['fiction', 'english'], reactions: { likes: 50, dislikes: 5 }, views: 900, userId: 12 },
  { id: 3, title: 'Dave was not exactly sure', body: 'Dave was not exactly sure how he had ended up in this predicament.', tags: ['english', 'classic', 'american'], reactions: { likes: 15, dislikes: 8 }, views: 38, userId: 98 },
  { id: 4, title: 'Les mystères de Paris', body: 'Une histoire de crime et de mystère.', tags: ['french', 'mystery', 'crime'], reactions: { likes: 300, dislikes: 20 }, views: 1200, userId: 4 },
]

type Handler = (url: string) => { body: unknown; ok?: boolean; status?: number } | undefined

const routeFetch = (handler?: Handler) => {
  const fn = jest.fn(async (url: string) => {
    const custom = handler?.(url)
    if (custom) return { ok: custom.ok ?? true, status: custom.status ?? 200, json: async () => custom.body }
    if (url.includes('/posts?')) return { ok: true, status: 200, json: async () => ({ posts, total: posts.length }) }
    const match = url.match(/\/posts\/(\d+)$/)
    if (match) {
      const found = posts.find((p) => p.id === Number(match[1]))
      return found ? { ok: true, status: 200, json: async () => found } : { ok: false, status: 404, json: async () => ({}) }
    }
    return { ok: false, status: 404, json: async () => ({}) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useReaderStore.setState({ readingList: [], read: [], readingMode: false, fontIndex: 1 })
  routeFetch()
})

describe('feed de artigos', () => {
  it('lista os artigos com reações e visualizações', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('His mother had always taught him')).toBeTruthy()
    expect(screen.getByText('4 artigos encontrados')).toBeTruthy()
    expect(screen.getByText('👁 1,2 mil')).toBeTruthy()
    expect(screen.getByText('👍 192')).toBeTruthy()
  })

  it('filtra por tag traduzida', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('His mother had always taught him')
    await fireEvent.press(screen.getByRole('radio', { name: 'Inglesa (2)' }))
    await waitFor(() => expect(screen.queryByText('Les mystères de Paris')).toBeNull())
    expect(screen.getByText('2 artigos encontrados')).toBeTruthy()
  })

  it('busca por título', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('His mother had always taught him')
    await fireEvent.changeText(screen.getByLabelText('Buscar por título, texto ou tag…'), 'dave')
    await waitFor(() => expect(screen.queryByText('His mother had always taught him')).toBeNull())
    expect(screen.getByText('Dave was not exactly sure')).toBeTruthy()
  })

  it('ordena pelos mais vistos', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('His mother had always taught him')
    await fireEvent.press(screen.getByRole('radio', { name: 'Mais vistos' }))
    await waitFor(() => {
      const titles = screen.getAllByText(/^(His mother|He was|Dave|Les myst)/).map((n) => n.props.children)
      expect(titles[0]).toBe('Les mystères de Paris')
    })
  })

  it('salva na lista de leitura pelo card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('His mother had always taught him')
    await fireEvent.press(screen.getByLabelText('Salvar Dave was not exactly sure na lista de leitura'))
    expect(useReaderStore.getState().readingList.map((p) => p.id)).toEqual([3])
    expect(await screen.findByText('🔖 Lista de leitura (1)')).toBeTruthy()
  })

  it('mostra estado vazio e limpa os filtros', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('His mother had always taught him')
    await fireEvent.changeText(screen.getByLabelText('Buscar por título, texto ou tag…'), 'zzzz')
    expect(await screen.findByText('Nenhum artigo encontrado')).toBeTruthy()
    await fireEvent.press(screen.getAllByRole('button', { name: 'Limpar filtros' })[0])
    expect(await screen.findByText('His mother had always taught him')).toBeTruthy()
  })

  it('mostra erro e tenta novamente', async () => {
    let fail = true
    routeFetch((url) => (fail && url.includes('/posts?') ? { ok: false, status: 500, body: {} } : undefined))
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Algo deu errado')).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('His mother had always taught him')).toBeTruthy()
  })

  it('abre o artigo ao tocar no card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('His mother had always taught him')
    await fireEvent.press(screen.getByLabelText('Ler artigo Les mystères de Paris'))
    expect(await screen.findByText('Reações')).toBeTruthy()
    expect(screen.getByText('Une histoire de crime et de mystère.')).toBeTruthy()
  })
})

describe('tela do artigo', () => {
  it('mostra o texto, reações e marca como lido', async () => {
    await renderRouter(routes, { initialUrl: '/post/1' })
    expect(await screen.findByText('Reações')).toBeTruthy()
    expect(screen.getByText('👍 192 curtidas')).toBeTruthy()
    expect(screen.getByText('88% das reações são positivas')).toBeTruthy()
    await waitFor(() => expect(useReaderStore.getState().read).toEqual([1]))
    expect(await screen.findByText('Artigos relacionados')).toBeTruthy()
  })

  it('ativa o modo leitura e ajusta a fonte', async () => {
    await renderRouter(routes, { initialUrl: '/post/2' })
    await screen.findByText('Reações')
    await fireEvent.press(screen.getByLabelText('Modo leitura'))
    expect(useReaderStore.getState().readingMode).toBe(true)
    expect(await screen.findByText('📖 Modo leitura: ligado')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Aumentar fonte'))
    expect(useReaderStore.getState().fontIndex).toBe(2)
    await fireEvent.press(screen.getByLabelText('Diminuir fonte'))
    expect(useReaderStore.getState().fontIndex).toBe(1)
  })

  it('salva para depois e alterna lido', async () => {
    await renderRouter(routes, { initialUrl: '/post/3' })
    await fireEvent.press(await screen.findByLabelText('Salvar Dave was not exactly sure na lista de leitura'))
    expect(useReaderStore.getState().readingList[0]?.likes).toBe(15)
    await waitFor(() => expect(useReaderStore.getState().read).toEqual([3]))
    await fireEvent.press(screen.getByLabelText('Marcar Dave was not exactly sure como não lido'))
    expect(useReaderStore.getState().read).toEqual([])
  })

  it('mostra erro para artigo inexistente', async () => {
    await renderRouter(routes, { initialUrl: '/post/999' })
    expect(await screen.findByText('Artigo não encontrado.')).toBeTruthy()
  })
})

describe('lista de leitura', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/reading-list' })
    expect(await screen.findByText('Sua lista está vazia')).toBeTruthy()
  })

  it('lista, marca como lido, remove e esvazia com confirmação', async () => {
    useReaderStore.setState({
      readingList: [
        { id: 1, title: 'His mother had always taught him', tags: ['history'], views: 305, likes: 192 },
        { id: 3, title: 'Dave was not exactly sure', tags: ['english'], views: 38, likes: 15 },
      ],
    })
    await renderRouter(routes, { initialUrl: '/reading-list' })
    expect(await screen.findByText('Dave was not exactly sure')).toBeTruthy()
    expect(screen.getByText(/2 artigos salvos neste aparelho · 0 já lidos/)).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Marcar Dave was not exactly sure como lido'))
    expect(useReaderStore.getState().read).toEqual([3])
    await fireEvent.press(screen.getByLabelText('Remover His mother had always taught him da lista de leitura'))
    await waitFor(() => expect(screen.queryByText('His mother had always taught him')).toBeNull())
    await fireEvent.press(screen.getByRole('button', { name: 'Esvaziar lista' }))
    await fireEvent.press(await screen.findByRole('button', { name: 'Sim, esvaziar' }))
    expect(await screen.findByText('Sua lista está vazia')).toBeTruthy()
  })
})
