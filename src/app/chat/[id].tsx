import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ActionButton from '../../components/ActionButton';
import EmptyState from '../../components/EmptyState';
import InputField from '../../components/InputField';
import RequestStatus from '../../components/RequestStatus';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import { colors, radius, spacing } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/api';
import type { Match, Message } from '../../types/conversation';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, request } = useAuth();
  const path = `/matches/${encodeURIComponent(id)}`;
  const [match, setMatch] = useState<Match | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sendError, setSendError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    async function load() {
      try {
        const [summary, received] = await Promise.all([
          request<Match>(path),
          request<Message[]>(path + '/messages'),
        ]);
        if (!active) return;
        setMatch(summary);
        setMessages(received);
        const last = received[received.length - 1];
        if (last) {
          await request<void>(path + '/read', { method: 'POST', body: { throughId: last.id } });
        }
      } catch (problem) {
        if (active) setError(errorMessage(problem));
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [path, request, attempt]);

  function refresh() {
    setAttempt((value) => value + 1);
  }

  async function send() {
    const body = draft.trim();
    if (!body || sending || loading || !match) return;
    setSending(true);
    setSendError('');
    try {
      await request<void>(path + '/messages', { method: 'POST', body: { body } });
      setDraft('');
      refresh();
    } catch (problem) {
      setSendError(errorMessage(problem));
    } finally {
      setSending(false);
    }
  }

  return (
    <ScreenContent bottomSafeArea>
      {match && <ScreenHeading category="GESPREK" title={match.farmName} />}
      <RequestStatus loading={loading} error={error} onRetry={refresh} />
      {match && (
        <>
          <ActionButton label="Berichten vernieuwen" onPress={refresh} disabled={loading || sending} secondary />
          {!loading && !error && !messages.length && (
            <EmptyState icon={{ android: 'chat', ios: 'bubble.left' }}
              title="Nog geen berichten." description="Stuur een eerste bericht om het gesprek te starten." />
          )}
          {messages.map((message) => {
            const own = message.senderId === user?.id;
            return (
              <View key={message.id} style={[styles.bubble, own && styles.own]}>
                <Text accessibilityLabel={`${own ? 'Jij' : match.farmName}: ${message.body}`}
                  style={[styles.message, own && styles.ownMessage]}>{message.body}</Text>
                <Text style={[styles.time, own && styles.ownTime]}>
                  {new Date(message.sentAt).toLocaleString('nl-BE', { dateStyle: 'short', timeStyle: 'short' })}
                </Text>
              </View>
            );
          })}
          <InputField label="Nieuw bericht" value={draft} onChangeText={setDraft} maxLength={1000} multiline editable={!sending} />
          <RequestStatus error={sendError} />
          <ActionButton label={sending ? 'Verzenden…' : 'Verstuur'} onPress={send}
            disabled={sending || loading || !draft.trim()} />
        </>
      )}
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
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
