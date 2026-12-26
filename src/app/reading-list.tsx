import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { Button, MessageState, ProgressBar } from '../components/ui'
import { useReaderStore } from '../store/readerStore'
import { colors } from '../theme/colors'
import { formatCount, pluralize, tagLabel } from '../utils/posts'

export default function ReadingListScreen() {
  const router = useRouter()
  const readingList = useReaderStore((s) => s.readingList)
  const read = useReaderStore((s) => s.read)
  const toggleRead = useReaderStore((s) => s.toggleRead)
  const removeSaved = useReaderStore((s) => s.removeSaved)
  const clearSaved = useReaderStore((s) => s.clearSaved)
  const [confirmClear, setConfirmClear] = useState(false)

  const readCount = readingList.filter((p) => read.includes(p.id)).length

  return (
    <View style={styles.screen}>
      <FlatList
        data={readingList}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="reading" />
            <Text style={styles.title}>Lista de leitura</Text>
            <Text style={styles.hint}>
              {readingList.length > 0
                ? `${pluralize(readingList.length, 'artigo salvo', 'artigos salvos')} neste aparelho · ${readCount} já ${readCount === 1 ? 'lido' : 'lidos'}`
                : 'Salvos neste aparelho, mesmo sem internet.'}
            </Text>
            {readingList.length > 0 ? <ProgressBar value={readCount / readingList.length} label="Progresso da lista de leitura" /> : null}
          </View>
        }
        renderItem={({ item }) => {
          const isRead = read.includes(item.id)
          return (
            <Pressable
              onPress={() => router.push({ pathname: '/post/[id]', params: { id: String(item.id) } })}
              accessibilityRole="button"
              accessibilityLabel={`Ler artigo ${item.title}`}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
            >
              <Pressable
                onPress={() => toggleRead(item.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isRead }}
                accessibilityLabel={isRead ? `Marcar ${item.title} como não lido` : `Marcar ${item.title} como lido`}
                hitSlop={6}
                style={[styles.check, isRead && styles.checkOn]}
              >
                <Text style={styles.checkText}>{isRead ? '✓' : ''}</Text>
              </Pressable>
              <View style={styles.body}>
                <Text style={[styles.name, isRead && styles.nameRead]} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {item.tags.map(tagLabel).join(' · ') || 'Sem tag'} · 👍 {formatCount(item.likes)} · 👁 {formatCount(item.views)}
                </Text>
              </View>
              <Pressable
                onPress={() => removeSaved(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`Remover ${item.title} da lista de leitura`}
                hitSlop={8}
                style={styles.remove}
              >
                <Text style={styles.removeText}>✕</Text>
              </Pressable>
            </Pressable>
          )
        }}
        ListEmptyComponent={
          <MessageState emoji="🔖" title="Sua lista está vazia" hint="Toque no 📑 de um artigo para salvá-lo e ler depois." actionLabel="Ver artigos" onAction={() => router.replace('/')} />
        }
        ListFooterComponent={
          readingList.length > 0 ? (
            <View style={styles.footer}>
              {confirmClear ? (
                <>
                  <Text style={styles.hint}>Esvaziar a lista de leitura?</Text>
                  <View style={styles.confirmRow}>
                    <Button
                      label="Sim, esvaziar"
                      onPress={() => {
                        clearSaved()
                        setConfirmClear(false)
                      }}
                      style={styles.confirmButton}
                    />
                    <Button label="Cancelar" variant="secondary" onPress={() => setConfirmClear(false)} style={styles.confirmButton} />
                  </View>
                </>
              ) : (
                <Button label="Esvaziar lista" variant="ghost" onPress={() => setConfirmClear(true)} />
              )}
            </View>
          ) : undefined
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 6 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900' },
  hint: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 12 },
  check: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkText: { color: colors.onPrimary, fontWeight: '900', fontSize: 15 },
  body: { flex: 1, gap: 4 },
  name: { color: colors.text, fontSize: 15, fontWeight: '800' },
  nameRead: { color: colors.textMuted, textDecorationLine: 'line-through' },
  subtitle: { color: colors.textMuted, fontSize: 12 },
  remove: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceAlt },
  removeText: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
  footer: { marginTop: 12, gap: 10, alignItems: 'center' },
  confirmRow: { flexDirection: 'row', gap: 10 },
  confirmButton: { flex: 1 },
})
