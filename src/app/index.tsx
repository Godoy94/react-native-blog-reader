import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { PostCard } from '../components/PostCard'
import { SearchBar } from '../components/SearchBar'
import { Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchPosts } from '../services/postApi'
import { isSaved, useReaderStore } from '../store/readerStore'
import { colors } from '../theme/colors'
import { SORT_OPTIONS, filterPosts, hasActiveFilters, listTags, pluralize, tagLabel, toSaved, type SortKey } from '../utils/posts'

export default function FeedScreen() {
  const router = useRouter()
  const readingList = useReaderStore((s) => s.readingList)
  const read = useReaderStore((s) => s.read)
  const toggleSaved = useReaderStore((s) => s.toggleSaved)
  const { data, loading, error, reload } = useAsync(() => fetchPosts(30), [])

  const [query, setQuery] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>('recent')

  const all = useMemo(() => data ?? [], [data])
  const tags = useMemo(() => listTags(all), [all])
  const filters = { query, tag, sort }
  const visible = useMemo(() => filterPosts(all, filters), [all, query, tag, sort]) // eslint-disable-line react-hooks/exhaustive-deps
  const filtered = hasActiveFilters(filters)

  const clearFilters = () => {
    setQuery('')
    setTag(null)
    setSort('recent')
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : visible}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="feed" />
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Artigos para ler depois</Text>
              <Text style={styles.heroText}>
                {all.length > 0 && !loading ? `${all.length} artigos da DummyJSON. ` : ''}Filtre por tag, veja reações e visualizações e salve na sua lista.
              </Text>
            </View>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por título, texto ou tag…" />
            <Text style={styles.filterLabel}>Tags</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todas" selected={tag === null} onPress={() => setTag(null)} />
              {tags.map((t) => (
                <Chip key={t.tag} label={`${tagLabel(t.tag)} (${t.count})`} selected={tag === t.tag} onPress={() => setTag(tag === t.tag ? null : t.tag)} />
              ))}
            </ScrollView>
            <Text style={styles.filterLabel}>Ordenar</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {SORT_OPTIONS.map((o) => (
                <Chip key={o.key} label={o.label} selected={sort === o.key} onPress={() => setSort(o.key)} />
              ))}
            </ScrollView>
            {!loading && !error && all.length > 0 ? (
              <View style={styles.countRow}>
                <Text style={styles.count}>{pluralize(visible.length, 'artigo encontrado', 'artigos encontrados')}</Text>
                {filtered ? (
                  <Text style={styles.clear} onPress={clearFilters} accessibilityRole="button" accessibilityLabel="Limpar filtros">
                    Limpar filtros
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <PostCard
            post={item}
            saved={isSaved(readingList, item.id)}
            read={read.includes(item.id)}
            onPress={() => router.push({ pathname: '/post/[id]', params: { id: String(item.id) } })}
            onToggleSaved={() => toggleSaved(toSaved(item))}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Carregando artigos…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : all.length === 0 ? (
            <MessageState emoji="📰" title="Nenhum artigo disponível" hint="A DummyJSON não retornou artigos agora." actionLabel="Tentar novamente" onAction={reload} />
          ) : (
            <MessageState emoji="🔍" title="Nenhum artigo encontrado" hint="Tente outro termo ou remova alguns filtros." actionLabel="Limpar filtros" onAction={clearFilters} />
          )
        }
        ListFooterComponent={!loading && !error && visible.length > 0 ? <Text style={styles.note}>Títulos e textos vêm da DummyJSON em inglês.</Text> : undefined}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  hero: { gap: 4, paddingTop: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  filterLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  chips: { gap: 8, paddingRight: 8 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { color: colors.textMuted, fontSize: 13 },
  clear: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  note: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 8 },
})
