import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADIUS, SHADOWS } from '../constants/theme';

export const REACTIONS = [
  { type: 'funny',  emoji: '😂', label: 'Funny'  },
  { type: 'savage', emoji: '🔥', label: 'Savage' },
  { type: 'cringe', emoji: '🤡', label: 'Cringe' },
];

const makeStyles = (C) => StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: RADIUS.md,
    padding: 14,
    marginBottom: 10,
    ...SHADOWS.card,
  },
  ownCard: {
    borderLeftWidth: 3,
    borderLeftColor: C.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: C.white,
    fontSize: 14,
    fontWeight: '800',
  },
  headerMeta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  username: {
    fontSize: 13,
    fontWeight: '700',
    color: C.text,
  },
  youBadge: {
    backgroundColor: C.primary,
    borderRadius: RADIUS.round,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  youBadgeText: {
    color: C.white,
    fontSize: 10,
    fontWeight: '700',
  },
  scoreBadge: {
    borderWidth: 1.5,
    borderRadius: RADIUS.round,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  scoreText: {
    fontSize: 12,
    fontWeight: '800',
  },
  captionText: {
    fontSize: FONTS.regular,
    color: C.text,
    lineHeight: 22,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reactions: {
    flexDirection: 'row',
    gap: 8,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  shareBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 8,
  },
  shareBtnText: {
    fontSize: 13,
    color: C.subtext,
    fontWeight: '600',
  },
  reactionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.surface,
    borderRadius: RADIUS.round,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  reactionBtnActive: {
    backgroundColor: C.surface,
    borderColor: C.primary,
  },
  reactionEmoji: {
    fontSize: 16,
  },
  reactionCount: {
    fontSize: 13,
    fontWeight: '700',
    color: C.subtext,
  },
  reactionCountActive: {
    color: C.primary,
  },
});

const CaptionCard = ({ caption, onReact, onShare, isOwn }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  const { username, text, score, funny_count, savage_count, cringe_count, user_reaction } = caption;
  const counts = { funny: funny_count, savage: savage_count, cringe: cringe_count };
  const scoreColor = score > 0 ? C.success : score < 0 ? C.error : C.subtext;

  return (
    <View style={[styles.card, isOwn && styles.ownCard]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{username[0].toUpperCase()}</Text>
        </View>

        <View style={styles.headerMeta}>
          <Text style={styles.username}>{username}</Text>
          {isOwn && (
            <View style={styles.youBadge}>
              <Text style={styles.youBadgeText}>You</Text>
            </View>
          )}
        </View>

        <View style={[styles.scoreBadge, { borderColor: scoreColor }]}>
          <Text style={[styles.scoreText, { color: scoreColor }]}>
            {score > 0 ? '+' : ''}{score}
          </Text>
        </View>
      </View>

      <Text style={styles.captionText}>{text}</Text>

      <View style={styles.footer}>
        <View style={styles.reactions}>
          {REACTIONS.map(({ type, emoji }) => {
            const active = user_reaction === type;
            return (
              <TouchableOpacity
                key={type}
                style={[styles.reactionBtn, active && styles.reactionBtnActive]}
                onPress={() => onReact(caption.caption_id, type)}
                activeOpacity={0.7}
              >
                <Text style={styles.reactionEmoji}>{emoji}</Text>
                <Text style={[styles.reactionCount, active && styles.reactionCountActive]}>
                  {counts[type]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {onShare && (
          <TouchableOpacity style={styles.shareBtn} onPress={() => onShare(caption)} activeOpacity={0.7}>
            <Text style={styles.shareBtnText}>📨 Share</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default CaptionCard;
