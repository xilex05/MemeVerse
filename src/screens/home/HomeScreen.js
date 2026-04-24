import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getAllCaptionsWithScores } from '../../database/db';
import { FONTS, RADIUS, SHADOWS } from '../../constants/theme';
import { MEMES } from '../../constants/memes';

const computeTopMemes = (allCaptions, limit = 3) => {
  if (allCaptions.length === 0) return [];
  const todayStr = new Date().toDateString();
  const todaysCaptions = allCaptions.filter(
    (c) => new Date(c.created_date).toDateString() === todayStr
  );
  const pool = todaysCaptions.length > 0 ? todaysCaptions : allCaptions;
  const best = {};
  pool.forEach((c) => {
    if (!best[c.meme_id] || c.score > best[c.meme_id].score) best[c.meme_id] = c;
  });
  return Object.values(best).sort((a, b) => b.score - a.score).slice(0, limit);
};

const makeStyles = (C) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  greeting: { fontSize: FONTS.xlarge, fontWeight: '800', color: C.text },
  subtitle: { fontSize: FONTS.regular, color: C.subtext, marginTop: 2 },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: C.white, fontSize: FONTS.large, fontWeight: '800' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  statCard: {
    flex: 1, backgroundColor: C.card, borderRadius: RADIUS.md,
    padding: 14, alignItems: 'center', ...SHADOWS.card,
  },
  statEmoji: { fontSize: 24, marginBottom: 4 },
  statValue: { fontSize: FONTS.large, fontWeight: '800', color: C.text },
  statLabel: { fontSize: 11, color: C.subtext, marginTop: 2, fontWeight: '500' },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  lastSection: { marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: FONTS.medium, fontWeight: '800', color: C.text, letterSpacing: 0.2 },
  sectionSub: { fontSize: 12, color: C.subtext, fontWeight: '500' },
  topLoader: { marginVertical: 24 },
  emptyTop: {
    alignItems: 'center', backgroundColor: C.card,
    borderRadius: RADIUS.lg, paddingVertical: 28, ...SHADOWS.card,
  },
  emptyTopEmoji: { fontSize: 36, marginBottom: 8 },
  emptyTopText: { fontSize: FONTS.regular, fontWeight: '700', color: C.text },
  emptyTopSub: { fontSize: 13, color: C.subtext, marginTop: 4 },
  topCard: {
    backgroundColor: C.card, borderRadius: RADIUS.md, padding: 12,
    flexDirection: 'row', alignItems: 'center', marginBottom: 10, ...SHADOWS.card,
  },
  rankEmoji: { fontSize: 22, marginRight: 10 },
  topThumb: { width: 56, height: 56, borderRadius: RADIUS.sm, marginRight: 12, backgroundColor: C.border },
  topInfo: { flex: 1, marginRight: 8 },
  topMemeTitle: { fontSize: 13, fontWeight: '800', color: C.text, marginBottom: 2 },
  topCaption: { fontSize: 12, color: C.subtext, lineHeight: 16, fontStyle: 'italic', marginBottom: 2 },
  topAuthor: { fontSize: 11, color: C.primary, fontWeight: '600' },
  scorePill: { borderWidth: 1.5, borderRadius: RADIUS.round, paddingHorizontal: 9, paddingVertical: 3 },
  scorePillText: { fontSize: 12, fontWeight: '800' },
  exploreCard: {
    backgroundColor: C.primary, borderRadius: RADIUS.lg,
    padding: 18, flexDirection: 'row', alignItems: 'center', ...SHADOWS.card,
  },
  exploreEmoji: { fontSize: 36, marginRight: 14 },
  exploreText: { flex: 1 },
  exploreTitle: { color: C.white, fontSize: FONTS.medium, fontWeight: '800' },
  exploreSubtitle: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  exploreArrow: { color: C.white, fontSize: 28, fontWeight: '300' },
  categoryRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.card,
    borderRadius: RADIUS.md, paddingHorizontal: 16, paddingVertical: 14,
    marginBottom: 8, ...SHADOWS.card,
  },
  categoryDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.primary, marginRight: 12 },
  categoryName: { flex: 1, fontSize: FONTS.regular, fontWeight: '600', color: C.text },
  categoryCount: { fontSize: 13, color: C.subtext },
});

const StatCard = ({ emoji, label, value }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
};

const TopMemeCard = ({ captionData, rank, onPress }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  const meme = MEMES.find((m) => m.id === captionData.meme_id);
  if (!meme) return null;
  const rankEmoji = ['🥇', '🥈', '🥉'][rank] ?? '🏅';
  const score = captionData.score;
  const scoreColor = score >= 0 ? C.success : C.error;

  return (
    <TouchableOpacity style={styles.topCard} onPress={onPress} activeOpacity={0.85}>
      <Text style={styles.rankEmoji}>{rankEmoji}</Text>
      <Image source={{ uri: meme.image }} style={styles.topThumb} resizeMode="cover" />
      <View style={styles.topInfo}>
        <Text style={styles.topMemeTitle} numberOfLines={1}>{meme.title}</Text>
        <Text style={styles.topCaption} numberOfLines={2}>"{captionData.text}"</Text>
        <Text style={styles.topAuthor}>by {captionData.username}</Text>
      </View>
      <View style={[styles.scorePill, { borderColor: scoreColor }]}>
        <Text style={[styles.scorePillText, { color: scoreColor }]}>
          {score > 0 ? '+' : ''}{score}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  const [topMemes, setTopMemes] = useState([]);
  const [topLoading, setTopLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setTopLoading(true);
      getAllCaptionsWithScores()
        .then((captions) => { if (active) setTopMemes(computeTopMemes(captions)); })
        .catch(() => {})
        .finally(() => { if (active) setTopLoading(false); });
      return () => { active = false; };
    }, [])
  );

  const navigateToMeme = (meme_id) => {
    const meme = MEMES.find((m) => m.id === meme_id);
    if (meme) navigation.navigate('Memes', { screen: 'MemeDetail', params: { meme } });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hey, {user?.username} 👋</Text>
          <Text style={styles.subtitle}>Ready to browse memes?</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.username?.[0]?.toUpperCase() ?? '?'}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatCard emoji="😂" label="Memes" value={MEMES.length} />
        <StatCard emoji="🔥" label="Trending" value={MEMES.filter(m => m.category === 'Trending').length} />
        <StatCard emoji="⭐" label="Classic"  value={MEMES.filter(m => m.category === 'Classic').length} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Hot Memes</Text>
          <Text style={styles.sectionSub}>Ranked by caption score</Text>
        </View>
        {topLoading ? (
          <ActivityIndicator color={C.primary} style={styles.topLoader} />
        ) : topMemes.length === 0 ? (
          <View style={styles.emptyTop}>
            <Text style={styles.emptyTopEmoji}>🌅</Text>
            <Text style={styles.emptyTopText}>No captions yet today.</Text>
            <Text style={styles.emptyTopSub}>Be the first to caption a meme!</Text>
          </View>
        ) : (
          topMemes.map((captionData, index) => (
            <TopMemeCard
              key={captionData.caption_id}
              captionData={captionData}
              rank={index}
              onPress={() => navigateToMeme(captionData.meme_id)}
            />
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Explore</Text>
        <TouchableOpacity
          style={styles.exploreCard}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Memes')}
        >
          <Text style={styles.exploreEmoji}>🖼️</Text>
          <View style={styles.exploreText}>
            <Text style={styles.exploreTitle}>Browse All Memes</Text>
            <Text style={styles.exploreSubtitle}>{MEMES.length} memes waiting for you</Text>
          </View>
          <Text style={styles.exploreArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.section, styles.lastSection]}>
        <Text style={styles.sectionTitle}>Categories</Text>
        {['Classic', 'Trending', 'Relatable', 'Debate'].map((cat) => (
          <View key={cat} style={styles.categoryRow}>
            <View style={styles.categoryDot} />
            <Text style={styles.categoryName}>{cat}</Text>
            <Text style={styles.categoryCount}>
              {MEMES.filter(m => m.category === cat).length} memes
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default HomeScreen;
