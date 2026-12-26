import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { SavedPost } from '../types'

export const STORAGE_KEY = 'blog-reader:v1'
export const FONT_SIZES = [16, 18, 20, 23] as const

interface State {
  /** Lista de leitura (artigos salvos para depois). */
  readingList: SavedPost[]
  /** Ids dos artigos já lidos. */
  read: number[]
  /** Preferência do modo leitura. */
  readingMode: boolean
  fontIndex: number
}

interface Actions {
  /** Adiciona ou remove da lista de leitura. Retorna true se passou a estar salvo. */
  toggleSaved: (post: SavedPost) => boolean
  removeSaved: (id: number) => void
  clearSaved: () => void
  markRead: (id: number) => void
  toggleRead: (id: number) => void
  setReadingMode: (value: boolean) => void
  increaseFont: () => void
  decreaseFont: () => void
}

export type ReaderStore = State & Actions

export const useReaderStore = create<ReaderStore>()(
  persist(
    (set, get) => ({
      readingList: [],
      read: [],
      readingMode: false,
      fontIndex: 1,

      toggleSaved: (post) => {
        const { readingList } = get()
        if (readingList.some((p) => p.id === post.id)) {
          set({ readingList: readingList.filter((p) => p.id !== post.id) })
          return false
        }
        set({ readingList: [post, ...readingList] })
        return true
      },

      removeSaved: (id) => set((s) => ({ readingList: s.readingList.filter((p) => p.id !== id) })),

      clearSaved: () => set({ readingList: [] }),

      markRead: (id) => set((s) => (s.read.includes(id) ? s : { read: [...s.read, id] })),

      toggleRead: (id) => set((s) => ({ read: s.read.includes(id) ? s.read.filter((r) => r !== id) : [...s.read, id] })),

      setReadingMode: (value) => set({ readingMode: value }),

      increaseFont: () => set((s) => ({ fontIndex: Math.min(FONT_SIZES.length - 1, s.fontIndex + 1) })),

      decreaseFont: () => set((s) => ({ fontIndex: Math.max(0, s.fontIndex - 1) })),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)

export const isSaved = (list: SavedPost[], id: number) => list.some((p) => p.id === id)
