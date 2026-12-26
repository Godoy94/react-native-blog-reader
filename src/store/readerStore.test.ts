import AsyncStorage from '@react-native-async-storage/async-storage'
import type { SavedPost } from '../types'
import { FONT_SIZES, STORAGE_KEY, isSaved, useReaderStore } from './readerStore'

const a: SavedPost = { id: 1, title: 'Artigo A', tags: ['history'], views: 10, likes: 2 }
const b: SavedPost = { id: 2, title: 'Artigo B', tags: ['love'], views: 20, likes: 4 }

beforeEach(async () => {
  useReaderStore.setState({ readingList: [], read: [], readingMode: false, fontIndex: 1 })
  await AsyncStorage.clear()
})

describe('lista de leitura', () => {
  it('adiciona e remove com toggleSaved', () => {
    expect(useReaderStore.getState().toggleSaved(a)).toBe(true)
    expect(isSaved(useReaderStore.getState().readingList, 1)).toBe(true)
    expect(useReaderStore.getState().toggleSaved(a)).toBe(false)
    expect(useReaderStore.getState().readingList).toEqual([])
  })

  it('mantém o mais recente primeiro, remove e limpa', () => {
    useReaderStore.getState().toggleSaved(a)
    useReaderStore.getState().toggleSaved(b)
    expect(useReaderStore.getState().readingList).toEqual([b, a])
    useReaderStore.getState().removeSaved(2)
    expect(useReaderStore.getState().readingList).toEqual([a])
    useReaderStore.getState().clearSaved()
    expect(useReaderStore.getState().readingList).toEqual([])
  })

  it('persiste no AsyncStorage', async () => {
    useReaderStore.getState().toggleSaved(b)
    await new Promise((r) => setTimeout(r, 0))
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toContain('Artigo B')
  })
})

describe('lidos e modo leitura', () => {
  it('marca como lido sem duplicar e alterna', () => {
    useReaderStore.getState().markRead(1)
    useReaderStore.getState().markRead(1)
    expect(useReaderStore.getState().read).toEqual([1])
    useReaderStore.getState().toggleRead(1)
    expect(useReaderStore.getState().read).toEqual([])
    useReaderStore.getState().toggleRead(2)
    expect(useReaderStore.getState().read).toEqual([2])
  })

  it('alterna o modo leitura e limita o tamanho da fonte', () => {
    useReaderStore.getState().setReadingMode(true)
    expect(useReaderStore.getState().readingMode).toBe(true)
    for (let i = 0; i < 10; i++) useReaderStore.getState().increaseFont()
    expect(useReaderStore.getState().fontIndex).toBe(FONT_SIZES.length - 1)
    for (let i = 0; i < 10; i++) useReaderStore.getState().decreaseFont()
    expect(useReaderStore.getState().fontIndex).toBe(0)
  })
})
