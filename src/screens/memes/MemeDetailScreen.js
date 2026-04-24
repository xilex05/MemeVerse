import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getCaptionsForMeme, upsertCaption, toggleReaction } from '../../database/db';
import CaptionCard from '../../components/CaptionCard';
import AddCaptionInput from '../../components/AddCaptionInput';
import ShareModal from '../../components/ShareModal';
import { FONTS, RADIUS, SHADOWS } from '../../constants/theme';

const makeStyles = (C) => StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.background },
  container: { flex: 1, backgroundColor: C.background },
  imageContainer: {
    width: '100%', height: 300,
    backgroundColor: C.card, justifyContent: 'center', alignItems: 'center',
  },
  image: { width: '100%', height: '100%' },
  errorBox: { alignItems: 'center' },
  errorEmoji: { fontSize: 48 },
  errorText: { color: C.subtext, marginTop: 8, fontSize: FONTS.regular },
  info: {
    paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: C.card,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  categoryBadge: {
    alignSelf: 'flex-start', backgroundColor: C.surface,
    borderRadius: RADIUS.round, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 6,
  },
  categoryText: {
    color: C.primary, fontSize: 11, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  title: { fontSize: FONTS.xlarge, fontWeight: '800', color: C.text },
  captionsSection: { padding: 16, paddingBottom: 40 },
  captionsTitleRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 14,
  },
  captionsTitle: { fontSize: FONTS.large, fontWeight: '800', color: C.text },
  captionCount: {
    fontSize: 13, fontWeight: '700', color: C.subtext,
    backgroundColor: C.card, paddingHorizontal: 10,
    paddingVertical: 3, borderRadius: RADIUS.round,
  },
  myCaptionBanner: { marginBottom: 4 },
  editBtn: { alignSelf: 'flex-end', marginTop: -4, marginBottom: 12, paddingHorizontal: 4 },
  editBtnText: { fontSize: 13, color: C.primary, fontWeight: '600' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 8 },
  divider: { flex: 1, height: 1, backgroundColor: C.border },
  dividerText: {
    fontSize: 11, color: C.subtext, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  emptyState: { alignItems: 'center', paddingVertical: 32 },
  emptyEmoji: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { fontSize: FONTS.medium, fontWeight: '800', color: C.text, marginBottom: 4 },
  emptySubtitle: { fontSize: FONTS.regular, color: C.subtext },
  loader: { marginTop: 24 },
});

const MemeDetailScreen = ({ route }) => {
  const { meme } = route.params;
  const { user } = useAuth();
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  const [captions, setCaptions] = useState([]);
  const [captionText, setCaptionText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [sharingCaption, setSharingCaption] = useState(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const myCaption = captions.find((c) => c.user_id === user?.id) ?? null;

  const loadCaptions = useCallback(async () => {
    try {
      const data = await getCaptionsForMeme(meme.id, user.id);
      setCaptions(data);
    } catch (_) {
      Alert.alert('Error', 'Failed to load captions.');
    } finally {
      setLoading(false);
    }
  }, [meme.id, user.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadCaptions();
    }, [loadCaptions])
  );

  const handleSubmitCaption = async () => {
    if (!captionText.trim()) return;
    setSubmitting(true);
    try {
      await upsertCaption(meme.id, user.id, captionText.trim());
      setEditMode(false);
      await loadCaptions();
    } catch (_) {
      Alert.alert('Error', 'Failed to save caption.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReact = async (caption_id, emoji_type) => {
    try {
      await toggleReaction(caption_id, user.id, emoji_type);
      await loadCaptions();
    } catch (_) {
      Alert.alert('Error', 'Failed to save reaction.');
    }
  };

  const startEdit = () => { setCaptionText(myCaption?.text ?? ''); setEditMode(true); };
  const cancelEdit = () => { setCaptionText(''); setEditMode(false); };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          {imageLoading && !imageError && (
            <ActivityIndicator style={StyleSheet.absoluteFill} color={C.primary} size="large" />
          )}
          {imageError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorEmoji}>😅</Text>
              <Text style={styles.errorText}>Could not load image</Text>
            </View>
          ) : (
            <Image
              source={{ uri: meme.image }}
              style={styles.image}
              resizeMode="contain"
              onLoadStart={() => setImageLoading(true)}
              onLoadEnd={() => setImageLoading(false)}
              onError={() => { setImageError(true); setImageLoading(false); }}
            />
          )}
        </View>

        <View style={styles.info}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{meme.category}</Text>
          </View>
          <Text style={styles.title}>{meme.title}</Text>
        </View>

        <View style={styles.captionsSection}>
          <View style={styles.captionsTitleRow}>
            <Text style={styles.captionsTitle}>Captions</Text>
            {loading ? (
              <ActivityIndicator size="small" color={C.primary} />
            ) : (
              <Text style={styles.captionCount}>{captions.length}</Text>
            )}
          </View>

          {(editMode || !myCaption) && (
            <AddCaptionInput
              value={captionText}
              onChangeText={setCaptionText}
              onSubmit={handleSubmitCaption}
              onCancel={cancelEdit}
              loading={submitting}
              isEdit={!!myCaption}
            />
          )}

          {myCaption && !editMode && (
            <View style={styles.myCaptionBanner}>
              <CaptionCard caption={myCaption} onReact={handleReact} onShare={setSharingCaption} isOwn />
              <TouchableOpacity style={styles.editBtn} onPress={startEdit}>
                <Text style={styles.editBtnText}>✏️  Edit my caption</Text>
              </TouchableOpacity>
            </View>
          )}

          {myCaption && captions.filter((c) => c.user_id !== user.id).length > 0 && (
            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>Other captions</Text>
              <View style={styles.divider} />
            </View>
          )}

          {loading ? (
            <ActivityIndicator color={C.primary} style={styles.loader} />
          ) : captions.filter((c) => c.user_id !== user.id).length === 0 && myCaption ? null : (
            captions
              .filter((c) => c.user_id !== user.id)
              .map((caption) => (
                <CaptionCard
                  key={caption.caption_id}
                  caption={caption}
                  onReact={handleReact}
                  onShare={setSharingCaption}
                  isOwn={false}
                />
              ))
          )}

          {!loading && captions.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyTitle}>No captions yet</Text>
              <Text style={styles.emptySubtitle}>Be the first to caption this meme!</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <ShareModal
        visible={sharingCaption !== null}
        caption={sharingCaption}
        senderId={user.id}
        onClose={() => setSharingCaption(null)}
      />
    </KeyboardAvoidingView>
  );
};

export default MemeDetailScreen;
