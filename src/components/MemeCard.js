import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADIUS, SHADOWS } from '../constants/theme';

const makeStyles = (C) => StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: RADIUS.lg,
    marginHorizontal: 16,
    marginVertical: 8,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  header: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: C.surface,
    borderRadius: RADIUS.round,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  categoryText: {
    color: C.primary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  imageContainer: {
    width: '100%',
    height: 240,
    backgroundColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  errorContainer: {
    alignItems: 'center',
    gap: 6,
  },
  errorEmoji: {
    fontSize: 32,
  },
  errorText: {
    color: C.subtext,
    fontSize: FONTS.regular,
  },
  footer: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    fontSize: FONTS.medium,
    fontWeight: '700',
    color: C.text,
    marginRight: 12,
  },
  captionButton: {
    backgroundColor: C.primary,
    borderRadius: RADIUS.round,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  captionButtonText: {
    color: C.white,
    fontSize: 13,
    fontWeight: '700',
  },
});

const MemeCard = ({ meme, onViewCaptions }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{meme.category}</Text>
        </View>
      </View>

      <View style={styles.imageContainer}>
        {imageLoading && !imageError && (
          <ActivityIndicator style={StyleSheet.absoluteFill} color={C.primary} />
        )}
        {imageError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorEmoji}>😅</Text>
            <Text style={styles.errorText}>Image unavailable</Text>
          </View>
        ) : (
          <Image
            source={{ uri: meme.image }}
            style={styles.image}
            resizeMode="cover"
            onLoadStart={() => setImageLoading(true)}
            onLoadEnd={() => setImageLoading(false)}
            onError={() => { setImageError(true); setImageLoading(false); }}
          />
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.title} numberOfLines={1}>{meme.title}</Text>
        <TouchableOpacity style={styles.captionButton} onPress={onViewCaptions} activeOpacity={0.8}>
          <Text style={styles.captionButtonText}>View Captions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MemeCard;
