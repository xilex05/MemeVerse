import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getSharedWithMe, deleteSharedItem } from '../../database/db';
import { FONTS, RADIUS, SHADOWS } from '../../constants/theme';
import { MEMES } from '../../constants/memes';

const timeAgo = (isoString) => {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return 'just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

const makeStyles = (C) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.background },
  list: { padding: 16, paddingBottom: 32 },
  listEmpty: { flex: 1 },
  listHeader: {
    fontSize: 12, fontWeight: '700', color: C.subtext,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10,
  },
  card: {
    backgroundColor: C.card, borderRadius: RADIUS.lg,
    marginBottom: 12, flexDirection: 'row', overflow: 'hidden', ...SHADOWS.card,
  },
  thumb: { width: 90, height: '100%', minHeight: 110, backgroundColor: C.border },
  cardContent: { flex: 1, padding: 12 },
  memeName: {
    fontSize: 11, fontWeight: '700', color: C.primary,
    textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 4,
  },
  captionText: { fontSize: 13, color: C.text, lineHeight: 18, fontStyle: 'italic', marginBottom: 3 },
  captionOwner: { fontSize: 11, color: C.subtext, marginBottom: 6 },
  ownerName: { fontWeight: '700', color: C.text },
  reactionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6, flexWrap: 'wrap' },
  reactionChip: { fontSize: 12, color: C.subtext, fontWeight: '600' },
  scorePill: { borderWidth: 1.5, borderRadius: RADIUS.round, paddingHorizontal: 7, paddingVertical: 1 },
  scoreText: { fontSize: 11, fontWeight: '800' },
  senderRow: { fontSize: 11 },
  senderLabel: { color: C.subtext },
  senderName: { color: C.text, fontWeight: '700' },
  deleteBtn: { paddingHorizontal: 12, justifyContent: 'center' },
  deleteBtnText: { fontSize: 15, color: C.subtext, fontWeight: '600' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: FONTS.large, fontWeight: '800', color: C.text, marginBottom: 8 },
  emptySub: { fontSize: FONTS.regular, color: C.subtext, textAlign: 'center', lineHeight: 22 },
});

const SharedItem = ({ item, onPress, onDelete }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  const meme  = MEMES.find((m) => m.id === item.meme_id);
  const score = item.score;
  const scoreColor = score > 0 ? C.success : score < 0 ? C.error : C.subtext;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <Image source={{ uri: meme?.image }} style={styles.thumb} resizeMode="cover" />
      <View style={styles.cardContent}>
        <Text style={styles.memeName} numberOfLines={1}>{meme?.title ?? 'Unknown Meme'}</Text>
        <Text style={styles.captionText} numberOfLines={2}>"{item.caption_text}"</Text>
        <Text style={styles.captionOwner}>
          by <Text style={styles.ownerName}>{item.caption_owner_username}</Text>
        </Text>
        <View style={styles.reactionRow}>
          <Text style={styles.reactionChip}>😂 {item.funny_count}</Text>
          <Text style={styles.reactionChip}>🔥 {item.savage_count}</Text>
          <Text style={styles.reactionChip}>🤡 {item.cringe_count}</Text>
          <View style={[styles.scorePill, { borderColor: scoreColor }]}>
            <Text style={[styles.scoreText, { color: scoreColor }]}>
              {score > 0 ? '+' : ''}{score}
            </Text>
          </View>
        </View>
        <Text style={styles.senderRow}>
          <Text style={styles.senderLabel}>Shared by </Text>
          <Text style={styles.senderName}>{item.sender_username}</Text>
          <Text style={styles.senderLabel}>  ·  {timeAgo(item.shared_at)}</Text>
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={onDelete}
        hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
      >
        <Text style={styles.deleteBtnText}>✕</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const SharedScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getSharedWithMe(user.id);
      setItems(data);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleDelete = (share_id) => {
    Alert.alert('Remove', 'Remove this shared caption from your inbox?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          await deleteSharedItem(share_id, user.id);
          setItems((prev) => prev.filter((i) => i.share_id !== share_id));
        },
      },
    ]);
  };

  const handleOpen = (item) => {
    const meme = MEMES.find((m) => m.id === item.meme_id);
    if (meme) navigation.navigate('Memes', { screen: 'MemeDetail', params: { meme } });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={items}
      keyExtractor={(item) => String(item.share_id)}
      renderItem={({ item }) => (
        <SharedItem
          item={item}
          onPress={() => handleOpen(item)}
          onDelete={() => handleDelete(item.share_id)}
        />
      )}
      ListHeaderComponent={
        items.length > 0 ? (
          <Text style={styles.listHeader}>
            {items.length} {items.length === 1 ? 'caption' : 'captions'} shared with you
          </Text>
        ) : null
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📭</Text>
          <Text style={styles.emptyTitle}>Nothing here yet</Text>
          <Text style={styles.emptySub}>
            When someone shares a caption with you, it will appear here.
          </Text>
        </View>
      }
      contentContainerStyle={[styles.list, items.length === 0 && styles.listEmpty]}
      showsVerticalScrollIndicator={false}
    />
  );
};

export default SharedScreen;
