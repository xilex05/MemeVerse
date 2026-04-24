import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AppButton from '../../components/AppButton';
import { getUserStats, getUserCaptions } from '../../database/db';
import { FONTS, RADIUS, SHADOWS } from '../../constants/theme';
import { MEMES } from '../../constants/memes';

const makeStyles = (C) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  profileHeader: {
    alignItems: 'center', paddingVertical: 32,
    backgroundColor: C.card,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center',
    marginBottom: 14,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  avatarText: { color: C.white, fontSize: 40, fontWeight: '800' },
  username: { fontSize: FONTS.xlarge, fontWeight: '800', color: C.text, marginBottom: 8 },
  memberBadge: {
    backgroundColor: C.surface, borderRadius: RADIUS.round,
    paddingHorizontal: 14, paddingVertical: 4,
  },
  memberText: { color: C.primary, fontSize: 12, fontWeight: '700' },
  statsCard: {
    backgroundColor: C.card, marginHorizontal: 20, marginTop: 20,
    borderRadius: RADIUS.lg, flexDirection: 'row', padding: 20, ...SHADOWS.card,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: FONTS.xxlarge, fontWeight: '800', color: C.primary },
  statLabel: { fontSize: 11, color: C.subtext, textAlign: 'center', marginTop: 4, lineHeight: 15 },
  divider: { width: 1, backgroundColor: C.border, marginHorizontal: 8 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  lastSection: { marginBottom: 40 },
  sectionTitle: {
    fontSize: 12, fontWeight: '800', color: C.text,
    marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  loader: { marginTop: 20 },
  emptyCaptions: {
    backgroundColor: C.card, borderRadius: RADIUS.lg,
    padding: 28, alignItems: 'center', ...SHADOWS.card,
  },
  emptyEmoji: { fontSize: 36, marginBottom: 8 },
  emptyText: { fontSize: FONTS.regular, fontWeight: '700', color: C.text },
  emptySub: { fontSize: 13, color: C.subtext, marginTop: 4, textAlign: 'center' },
  captionsCard: { backgroundColor: C.card, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.card },
  captionItem: { flexDirection: 'row', padding: 14, alignItems: 'center' },
  captionThumb: { width: 60, height: 60, borderRadius: RADIUS.sm, backgroundColor: C.border, marginRight: 12 },
  captionItemInfo: { flex: 1 },
  captionMemeName: {
    fontSize: 12, fontWeight: '700', color: C.primary,
    marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.3,
  },
  captionItemText: { fontSize: 13, color: C.text, lineHeight: 18, fontStyle: 'italic', marginBottom: 6 },
  captionReactions: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  captionReactionChip: { fontSize: 12, color: C.subtext, fontWeight: '600' },
  captionScoreBadge: { borderWidth: 1.5, borderRadius: RADIUS.round, paddingHorizontal: 8, paddingVertical: 1 },
  captionScoreText: { fontSize: 11, fontWeight: '800' },
  captionSeparator: { height: 1, backgroundColor: C.border, marginHorizontal: 14 },
  infoCard: { backgroundColor: C.card, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.card },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14,
  },
  infoLabel: { fontSize: FONTS.regular, color: C.subtext },
  infoValue: { fontSize: FONTS.regular, fontWeight: '700', color: C.text },
  separator: { height: 1, backgroundColor: C.border, marginHorizontal: 16 },
});

const UserCaptionItem = ({ caption, onPress }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  const meme = MEMES.find((m) => m.id === caption.meme_id);
  if (!meme) return null;
  const score = caption.score;
  const scoreColor = score > 0 ? C.success : score < 0 ? C.error : C.subtext;

  return (
    <TouchableOpacity style={styles.captionItem} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: meme.image }} style={styles.captionThumb} resizeMode="cover" />
      <View style={styles.captionItemInfo}>
        <Text style={styles.captionMemeName} numberOfLines={1}>{meme.title}</Text>
        <Text style={styles.captionItemText} numberOfLines={2}>"{caption.text}"</Text>
        <View style={styles.captionReactions}>
          <Text style={styles.captionReactionChip}>😂 {caption.funny_count}</Text>
          <Text style={styles.captionReactionChip}>🔥 {caption.savage_count}</Text>
          <Text style={styles.captionReactionChip}>🤡 {caption.cringe_count}</Text>
          <View style={[styles.captionScoreBadge, { borderColor: scoreColor }]}>
            <Text style={[styles.captionScoreText, { color: scoreColor }]}>
              {score > 0 ? '+' : ''}{score}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { isDark, colors: C, toggleTheme } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  const [loggingOut, setLoggingOut] = useState(false);
  const [stats, setStats] = useState({ captionCount: 0, reactionsReceived: 0 });
  const [userCaptions, setUserCaptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      Promise.all([getUserStats(user.id), getUserCaptions(user.id)])
        .then(([s, captions]) => {
          if (active) { setStats(s); setUserCaptions(captions); }
        })
        .catch(() => {})
        .finally(() => { if (active) setLoading(false); });
      return () => { active = false; };
    }, [user.id])
  );

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => { setLoggingOut(true); await logout(); },
      },
    ]);
  };

  const navigateToMeme = (meme_id) => {
    const meme = MEMES.find((m) => m.id === meme_id);
    if (meme) navigation.navigate('Memes', { screen: 'MemeDetail', params: { meme } });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Avatar + name */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.username?.[0]?.toUpperCase() ?? '?'}</Text>
        </View>
        <Text style={styles.username}>{user?.username}</Text>
        <View style={styles.memberBadge}>
          <Text style={styles.memberText}>MemeVerse Member</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{loading ? '—' : stats.captionCount}</Text>
          <Text style={styles.statLabel}>Captions{'\n'}Added</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{loading ? '—' : stats.reactionsReceived}</Text>
          <Text style={styles.statLabel}>Reactions{'\n'}Received</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{MEMES.length}</Text>
          <Text style={styles.statLabel}>Total{'\n'}Memes</Text>
        </View>
      </View>

      {/* My Captions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Captions</Text>
        {loading ? (
          <ActivityIndicator color={C.primary} style={styles.loader} />
        ) : userCaptions.length === 0 ? (
          <View style={styles.emptyCaptions}>
            <Text style={styles.emptyEmoji}>✏️</Text>
            <Text style={styles.emptyText}>No captions yet</Text>
            <Text style={styles.emptySub}>Go to the Memes tab and start captioning!</Text>
          </View>
        ) : (
          <View style={styles.captionsCard}>
            {userCaptions.map((caption, index) => (
              <View key={caption.caption_id}>
                {index > 0 && <View style={styles.captionSeparator} />}
                <UserCaptionItem
                  caption={caption}
                  onPress={() => navigateToMeme(caption.meme_id)}
                />
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Account */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>{user?.username ?? '—'}</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>User ID</Text>
            <Text style={styles.infoValue}>{`#${user?.id ?? '—'}`}</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: C.border, true: C.primary }}
              thumbColor={C.white}
            />
          </View>
          <View style={styles.separator} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>2.0.0 (Phase 3)</Text>
          </View>
        </View>
      </View>

      <View style={[styles.section, styles.lastSection]}>
        <AppButton title="Sign Out" onPress={handleLogout} loading={loggingOut} variant="outline" />
      </View>
    </ScrollView>
  );
};

export default ProfileScreen;
