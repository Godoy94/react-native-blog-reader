import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Button, Card, ErrorState, LoadingState, ProgressBar } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchPost, fetchPosts } from '../../services/postApi'
import { FONT_SIZES, isSaved, useReaderStore } from '../../store/readerStore'
import { colors, paper } from '../../theme/colors'
import { formatCount, formatReadingTime, likeRatio, relatedPosts, tagLabel, toSaved } from '../../utils/posts'

export default function PostDetailScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<{ id: string }>()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  const { data: post, loading, error, reload } = useAsync(() => fetchPost(id ?? ''), [id])
  const related = useAsync(() => fetchPosts(30), [])

  const readingList = useReaderStore((s) => s.readingList)
  const read = useReaderStore((s) => s.read)
  const readingMode = useReaderStore((s) => s.readingMode)
  const fontIndex = useReaderStore((s) => s.fontIndex)
  const toggleSaved = useReaderStore((s) => s.toggleSaved)
  const markRead = useReaderStore((s) => s.markRead)
  const toggleRead = useReaderStore((s) => s.toggleRead)
  const setReadingMode = useReaderStore((s) => s.setReadingMode)
  const increaseFont = useReaderStore((s) => s.increaseFont)
  const decreaseFont = useReaderStore((s) => s.decreaseFont)

  useEffect(() => {
    if (post) markRead(post.id)
  }, [post, markRead])

  const bg = readingMode ? paper.background : colors.background

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: bg }]}>
        <LoadingState label="Carregando artigo…" />
      </View>
    )
  }

  if (error || !post) {
    return (
      <View style={[styles.screen, { backgroundColor: bg }]}>
        <ErrorState message={error ?? 'Artigo não encontrado.'} onRetry={reload} />
        <Button label="Voltar para o feed" variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.backButton} />
      </View>
    )
  }

  const saved = isSaved(readingList, post.id)
  const isRead = read.includes(post.id)
  const fontSize = FONT_SIZES[Math.min(fontIndex, FONT_SIZES.length - 1)]
  const textColor = readingMode ? paper.text : colors.text
  const mutedColor = readingMode ? paper.muted : colors.textMuted
  const suggestions = related.data ? relatedPosts(post, related.data) : []

  return (
    <ScrollView style={[styles.screen, { backgroundColor: bg }]} contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          title: readingMode ? 'Modo leitura' : 'Artigo',
          headerStyle: { backgroundColor: readingMode ? paper.background : colors.headerBackground },
          headerTintColor: readingMode ? paper.text : colors.text,
        }}
      />

      <View style={styles.toolbar}>
        <Pressable
          onPress={() => setReadingMode(!readingMode)}
          accessibilityRole="switch"
          accessibilityState={{ checked: readingMode }}
          accessibilityLabel="Modo leitura"
          style={[styles.tool, readingMode && styles.toolOn, readingMode && { borderColor: paper.border }]}
        >
          <Text style={[styles.toolText, { color: readingMode ? paper.accent : colors.text }]}>{readingMode ? '📖 Modo leitura: ligado' : '📖 Modo leitura'}</Text>
        </Pressable>
        <View style={styles.fontTools}>
          <Pressable
            onPress={decreaseFont}
            disabled={fontIndex === 0}
            accessibilityRole="button"
            accessibilityLabel="Diminuir fonte"
            style={[styles.fontButton, readingMode && { backgroundColor: '#efe9dc' }, fontIndex === 0 && { opacity: 0.4 }]}
          >
            <Text style={[styles.fontText, { color: textColor }]}>A−</Text>
          </Pressable>
          <Pressable
            onPress={increaseFont}
            disabled={fontIndex >= FONT_SIZES.length - 1}
            accessibilityRole="button"
            accessibilityLabel="Aumentar fonte"
            style={[styles.fontButton, readingMode && { backgroundColor: '#efe9dc' }, fontIndex >= FONT_SIZES.length - 1 && { opacity: 0.4 }]}
          >
            <Text style={[styles.fontText, { color: textColor }]}>A+</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.tags}>
        {post.tags.map((t) => (
          <View key={t} style={[styles.tag, readingMode && { backgroundColor: '#ece4fb' }]}>
            <Text style={[styles.tagText, readingMode && { color: paper.accent }]}>{tagLabel(t)}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.title, { color: textColor, fontSize: fontSize + 8, lineHeight: fontSize + 16 }]} accessibilityRole="header">
        {post.title}
      </Text>
      <Text style={[styles.meta, { color: mutedColor }]}>
        ⏱ {formatReadingTime(`${post.title} ${post.body}`)} · 👁 {formatCount(post.views)} visualizações · Autor #{post.userId}
      </Text>

      <Text style={[styles.body, { color: textColor, fontSize, lineHeight: Math.round(fontSize * 1.6) }]}>{post.body}</Text>

      <Card style={[styles.reactions, readingMode && { backgroundColor: '#fffdf8', borderColor: paper.border }]}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>Reações</Text>
        <View style={styles.reactionRow}>
          <Text style={[styles.reaction, { color: textColor }]}>👍 {formatCount(post.reactions.likes)} curtidas</Text>
          <Text style={[styles.reaction, { color: textColor }]}>👎 {formatCount(post.reactions.dislikes)} não curtidas</Text>
        </View>
        <ProgressBar value={likeRatio(post)} label="Proporção de curtidas" />
        <Text style={[styles.meta, { color: mutedColor }]}>{Math.round(likeRatio(post) * 100)}% das reações são positivas</Text>
      </Card>

      <View style={styles.actions}>
        <Button
          label={saved ? '🔖 Salvo · remover' : '📑 Salvar para depois'}
          variant={saved ? 'secondary' : 'primary'}
          onPress={() => toggleSaved(toSaved(post))}
          accessibilityLabel={saved ? `Remover ${post.title} da lista de leitura` : `Salvar ${post.title} na lista de leitura`}
          style={styles.action}
        />
        <Button
          label={isRead ? '✓ Lido' : 'Marcar como lido'}
          variant="secondary"
          onPress={() => toggleRead(post.id)}
          accessibilityLabel={isRead ? `Marcar ${post.title} como não lido` : `Marcar ${post.title} como lido`}
          style={styles.action}
        />
      </View>

      {suggestions.length > 0 ? (
        <View style={styles.related}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Artigos relacionados</Text>
          {suggestions.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push({ pathname: '/post/[id]', params: { id: String(s.id) } })}
              accessibilityRole="button"
              accessibilityLabel={`Ler artigo ${s.title}`}
              style={({ pressed }) => [styles.relatedCard, readingMode && { backgroundColor: '#fffdf8', borderColor: paper.border }, pressed && { opacity: 0.85 }]}
            >
              <Text style={[styles.relatedTitle, { color: textColor }]} numberOfLines={2}>
                {s.title}
              </Text>
              <Text style={[styles.meta, { color: mutedColor }]}>
                {s.tags.map(tagLabel).join(' · ')} · 👁 {formatCount(s.views)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, gap: 14, paddingBottom: 48 },
  backButton: { alignSelf: 'center' },
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  tool: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  toolOn: { backgroundColor: '#ece4fb' },
  toolText: { fontSize: 13, fontWeight: '700' },
  fontTools: { flexDirection: 'row', gap: 6 },
  fontButton: { width: 40, height: 36, borderRadius: 10, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  fontText: { fontWeight: '800', fontSize: 14 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.primarySoft },
  tagText: { color: '#ddd6fe', fontSize: 12, fontWeight: '700' },
  title: { fontWeight: '900' },
  meta: { fontSize: 13 },
  body: {},
  reactions: { gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '800' },
  reactionRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  reaction: { fontSize: 14, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, paddingHorizontal: 10 },
  related: { gap: 8 },
  relatedCard: { backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 12, gap: 4 },
  relatedTitle: { fontSize: 15, fontWeight: '700' },
})
