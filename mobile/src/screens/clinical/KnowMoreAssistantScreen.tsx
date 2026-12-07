import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Send, Wifi, WifiOff } from 'lucide-react-native';
import { colors, radii, spacing, touchTargets } from '../../theme/tokens';
import { BerryHeaderLayout } from '../../components/BerryHeaderLayout';
import { useClinicalStore } from '../../store/useClinicalStore';

const SUGGESTED_TOPICS = [
  'Why do periods hurt?',
  'Menstrual hygiene',
  'Nutrition',
  'Anemia signs',
] as const;

export const KnowMoreAssistantScreen: React.FC = () => {
  const navigation = useNavigation();
  const messages = useClinicalStore((s) => s.knowMoreMessages);
  const askKnowMore = useClinicalStore((s) => s.askKnowMore);
  const [question, setQuestion] = useState('');
  const [isOnlinePreview, setIsOnlinePreview] = useState(true);

  const submitQuestion = (qText?: string) => {
    const target = (qText ?? question).trim();
    if (!target) return;
    askKnowMore(target, !isOnlinePreview);
    if (!qText) setQuestion('');
  };

  return (
    <BerryHeaderLayout
      title="Know More"
      subtitle={`AI assistant | ${isOnlinePreview ? 'Online' : 'Offline queue'}`}
      onBack={() => navigation.goBack()}
      footer={
        <View style={styles.inputRow}>
          <TextInput
            testID="know-more-input"
            style={styles.input}
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask a question"
            placeholderTextColor={colors.textMuted}
            returnKeyType="send"
            onSubmitEditing={() => submitQuestion()}
          />
          <Pressable
            testID="know-more-send-btn"
            accessibilityLabel="Ask a question"
            onPress={() => submitQuestion()}
            style={styles.sendBtn}
          >
            <Send size={18} color={colors.textOnPrimary} />
          </Pressable>
        </View>
      }
    >
      <Pressable
        onPress={() => setIsOnlinePreview((v) => !v)}
        style={styles.modeToggle}
      >
        {isOnlinePreview ? (
          <Wifi size={15} color={colors.success} />
        ) : (
          <WifiOff size={15} color={colors.warning} />
        )}
        <Text style={styles.modeText}>
          {isOnlinePreview
            ? 'Online RAG preview active (tap to test Offline mode)'
            : 'Offline mode: Questions queued or answered from saved tips'}
        </Text>
      </Pressable>

      <View style={styles.messagesList}>
        {messages.map((msg) => (
          <View key={msg.id} style={styles.qaBlock}>
            <View style={styles.questionBubble}>
              <Text style={styles.questionText}>{msg.question}</Text>
            </View>
            <View style={styles.answerCard}>
              <Text style={styles.answerText}>{msg.answer}</Text>
              <Text style={styles.sourceText}>{msg.sourceNote}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.topicsSection}>
        <Text style={styles.topicsLabel}>Try asking</Text>
        <View style={styles.topicsRow}>
          {SUGGESTED_TOPICS.map((topic) => (
            <Pressable
              key={topic}
              testID={`know-more-topic-${topic}`}
              onPress={() => submitQuestion(topic)}
              style={styles.topicChip}
            >
              <Text style={styles.topicChipText}>{topic}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.offlineNote}>
        Needs internet. Offline, your question is queued or shows saved tips.
      </Text>
    </BerryHeaderLayout>
  );
};

const styles = StyleSheet.create({
  modeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  modeText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  messagesList: {
    gap: spacing.md,
  },
  qaBlock: {
    gap: spacing.sm,
  },
  questionBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    maxWidth: '85%',
  },
  questionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textOnPrimary,
  },
  answerCard: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: 6,
    maxWidth: '94%',
  },
  answerText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  sourceText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  topicsSection: {
    gap: spacing.sm,
  },
  topicsLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  topicsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  topicChip: {
    backgroundColor: colors.surfaceTinted,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  topicChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  offlineNote: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: touchTargets.minHeight,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.lg,
    fontSize: 14,
    color: colors.textPrimary,
  },
  sendBtn: {
    width: touchTargets.minHeight,
    height: touchTargets.minHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
