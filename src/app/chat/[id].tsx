import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ActionButton from '../../components/ActionButton';
import BackButton from '../../components/BackButton';
import EmptyState from '../../components/EmptyState';
import RequestStatus from '../../components/RequestStatus';
import { colors, radius, spacing } from '../../constants/theme';
import { useFarmMatch } from '../../context/FarmMatchContext';
import { errorMessage } from '../../services/errorMessage';

export default function ChatRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatScreen key={id} id={id} />;
}

function ChatScreen({ id }: { id: string }) {
  const { user, matches, messagesFor, sendMessage, markRead } = useFarmMatch();
  const match = matches.find((item) => item.id === id);
  const messages = messagesFor(id);
  const lastUnread = messages.filter((message) => message.senderId !== user?.id && !message.read).at(-1)?.id;
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [readError, setReadError] = useState('');
  const sendingRequest = useRef(false);
  const list = useRef<ScrollViewInstance>(null);

  const markLatestRead = useCallback(() => {
    if (lastUnread === undefined) return;
    setReadError('');
    void markRead(id, lastUnread).catch((problem) => setReadError(errorMessage(problem)));
  }, [id, lastUnread, markRead]);
  useFocusEffect(markLatestRead);

  async function send() {
    const body = draft.trim();
    if (!body || sendingRequest.current || !match) return;
    sendingRequest.current = true;
    setSending(true);
    setSendError('');
    try {
      await sendMessage(id, body);
      setDraft('');
    } catch (problem) {
      setSendError(errorMessage(problem));
    } finally {
      sendingRequest.current = false;
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding" enabled={Platform.OS === 'ios'}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <BackButton fallback="/matches" />
          <Text accessibilityRole="header" style={styles.title}>{match?.farmName ?? 'Gesprek'}</Text>
        </View>
        <RequestStatus error={readError} onRetry={markLatestRead} />
        <ScrollView
          ref={list}
          style={styles.screen}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        >
          {!match && <EmptyState icon={{ android: 'chat', ios: 'bubble.left' }}
            title="Gesprek niet beschikbaar." description="Ga terug naar je matches." />}
          {match && !messages.length && (
            <EmptyState icon={{ android: 'chat', ios: 'bubble.left' }}
              title="Nog geen berichten." description="Stuur een eerste bericht om het gesprek te starten." />
          )}
          {messages.map((message) => {
            const own = message.senderId === user?.id;
            return (
              <View key={message.id} style={[styles.bubble, own && styles.own]}>
                <Text accessibilityLabel={`${own ? 'Jij' : match?.farmName}: ${message.body}`}
                  style={[styles.message, own && styles.ownMessage]}>{message.body}</Text>
                <Text style={[styles.time, own && styles.ownTime]}>
                  {new Date(message.sentAt).toLocaleString('nl-BE', { dateStyle: 'short', timeStyle: 'short' })}
                </Text>
              </View>
            );
          })}
        </ScrollView>
        {match && (
          <View style={styles.composer}>
            <RequestStatus error={sendError} />
            <View style={styles.composerRow}>
              <TextInput accessibilityLabel="Nieuw bericht" placeholder="Schrijf een bericht"
                placeholderTextColor={colors.secondaryText} value={draft} onChangeText={setDraft}
                maxLength={1000} multiline editable={!sending} style={styles.input} />
              <ActionButton label={sending ? 'Verzenden…' : 'Verstuur'} onPress={send}
                disabled={sending || !draft.trim()} />
            </View>
          </View>
        )}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', padding: spacing.small,
    gap: spacing.small, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { flex: 1, minWidth: 108, fontSize: 20, fontWeight: '700', color: colors.primary },
  messages: { padding: spacing.large, gap: spacing.medium },
  composer: { padding: spacing.medium, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  composerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: spacing.small },
  input: {
    flexGrow: 1, flexBasis: 140, minHeight: 48, maxHeight: 112, padding: spacing.medium, fontSize: 16,
    color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: radius.small,
  },
  bubble: {
    alignSelf: 'flex-start', maxWidth: '90%', borderRadius: radius.large, padding: spacing.medium,
    gap: spacing.small, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1,
  },
  own: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderColor: colors.primary },
  message: { color: colors.text, fontSize: 16 },
  ownMessage: { color: colors.surface },
  time: { color: colors.secondaryText, fontSize: 13 },
  ownTime: { color: colors.accent },
});
