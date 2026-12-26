import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'
import type { Post } from '../types'
import { excerpt, formatCount, formatReadingTime, tagLabel } from '../utils/posts'

interface Props {
  post: Post
  saved: boolean
  read: boolean
  onPress: () => void
  onToggleSaved: () => void
}

export function PostCard({ post, saved, read, onPress, onToggleSaved }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ler artigo ${post.title}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.tags}>
        {post.tags.slice(0, 3).map((t) => (
          <View key={t} style={styles.tag}>
            <Text style={styles.tagText}>{tagLabel(t)}</Text>
          </View>
        ))}
        {read ? (
          <View style={[styles.tag, styles.readTag]}>
            <Text style={[styles.tagText, styles.readText]}>✓ Lido</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {post.title}
      </Text>
      <Text style={styles.excerpt} numberOfLines={3}>
        {excerpt(post.body)}
      </Text>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>👍 {formatCount(post.reactions.likes)}</Text>
        <Text style={styles.meta}>👎 {formatCount(post.reactions.dislikes)}</Text>
        <Text style={styles.meta}>👁 {formatCount(post.views)}</Text>
        <Text style={styles.meta}>⏱ {formatReadingTime(`${post.title} ${post.body}`)}</Text>
      </View>
      <Pressable
        onPress={onToggleSaved}
        accessibilityRole="button"
        accessibilityLabel={saved ? `Remover ${post.title} da lista de leitura` : `Salvar ${post.title} na lista de leitura`}
        accessibilityState={{ selected: saved }}
        hitSlop={8}
        style={[styles.save, saved && styles.saveActive]}
      >
        <Text style={styles.saveText}>{saved ? '🔖' : '📑'}</Text>
      </Pressable>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingRight: 40 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.primarySoft },
  tagText: { color: '#ddd6fe', fontSize: 11, fontWeight: '700' },
  readTag: { backgroundColor: colors.successSoft },
  readText: { color: colors.success },
  title: { color: colors.text, fontSize: 17, fontWeight: '800', lineHeight: 23, paddingRight: 36 },
  excerpt: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 2 },
  meta: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  save: { position: 'absolute', right: 10, top: 10, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  saveActive: { borderWidth: 1, borderColor: colors.primary },
  saveText: { fontSize: 17 },
})
