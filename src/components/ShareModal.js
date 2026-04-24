import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { searchUsers, shareCaption } from '../database/db';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADIUS } from '../constants/theme';

const makeStyles = (C) => StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheetWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: C.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 32,
    maxHeight: '75%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.border,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  sheetTitle: {
    fontSize: FONTS.large,
    fontWeight: '800',
    color: C.text,
  },
  sheetSubtitle: {
    fontSize: 13,
    color: C.subtext,
    fontStyle: 'italic',
    marginTop: 2,
    maxWidth: 240,
  },
  closeBtn: {
    padding: 4,
  },
  closeBtnText: {
    fontSize: 16,
    color: C.subtext,
    fontWeight: '600',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: RADIUS.md,
    marginHorizontal: 20,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: FONTS.regular,
    color: C.text,
    padding: 0,
  },
  clearText: {
    fontSize: 13,
    color: C.subtext,
    fontWeight: '600',
  },
  resultsContainer: {
    minHeight: 120,
    marginTop: 8,
    paddingHorizontal: 20,
  },
  loader: {
    marginTop: 24,
  },
  hint: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  hintEmoji: {
    fontSize: 32,
  },
  hintText: {
    fontSize: 14,
    color: C.subtext,
    textAlign: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    gap: 12,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: {
    color: C.white,
    fontSize: 16,
    fontWeight: '800',
  },
  userName: {
    flex: 1,
    fontSize: FONTS.regular,
    fontWeight: '600',
    color: C.text,
  },
  sendBtn: {
    backgroundColor: C.primary,
    borderRadius: RADIUS.round,
    paddingHorizontal: 18,
    paddingVertical: 8,
    minWidth: 64,
    alignItems: 'center',
  },
  sendBtnSent: {
    backgroundColor: C.success,
  },
  sendBtnText: {
    color: C.white,
    fontSize: 13,
    fontWeight: '700',
  },
});

const ShareModal = ({ visible, caption, senderId, onClose }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  const [query, setQuery]         = useState('');
  const [results, setResults]     = useState([]);
  const [searching, setSearching] = useState(false);
  const [sentTo, setSentTo]       = useState(new Set());
  const [sending, setSending]     = useState(null);

  useEffect(() => {
    if (!visible) {
      setQuery('');
      setResults([]);
      setSentTo(new Set());
      setSending(null);
    }
  }, [visible]);

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return; }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const users = await searchUsers(query.trim(), senderId);
        setResults(users);
      } catch (_) {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, senderId]);

  const handleSend = useCallback(async (targetUser) => {
    if (!caption || sentTo.has(targetUser.id)) return;
    setSending(targetUser.id);
    try {
      await shareCaption(caption.caption_id, senderId, targetUser.id);
      setSentTo((prev) => new Set([...prev, targetUser.id]));
    } catch (_) {
    } finally {
      setSending(null);
    }
  }, [caption, senderId, sentTo]);

  const renderUser = ({ item }) => {
    const sent    = sentTo.has(item.id);
    const loading = sending === item.id;
    return (
      <View style={styles.userRow}>
        <View style={styles.userAvatar}>
          <Text style={styles.userAvatarText}>{item.username[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.userName}>{item.username}</Text>
        <TouchableOpacity
          style={[styles.sendBtn, sent && styles.sendBtnSent]}
          onPress={() => handleSend(item)}
          disabled={sent || loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={C.white} size="small" />
          ) : (
            <Text style={styles.sendBtnText}>{sent ? 'Sent ✓' : 'Send'}</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <KeyboardAvoidingView
        style={styles.sheetWrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        pointerEvents="box-none"
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetTitle}>Share Caption</Text>
              {caption && (
                <Text style={styles.sheetSubtitle} numberOfLines={1}>
                  "{caption.text}"
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchRow}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by username..."
              placeholderTextColor={C.subtext}
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Text style={styles.clearText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.resultsContainer}>
            {searching ? (
              <ActivityIndicator color={C.primary} style={styles.loader} />
            ) : query.trim().length < 2 ? (
              <View style={styles.hint}>
                <Text style={styles.hintEmoji}>👤</Text>
                <Text style={styles.hintText}>Type at least 2 characters to search</Text>
              </View>
            ) : results.length === 0 ? (
              <View style={styles.hint}>
                <Text style={styles.hintEmoji}>🤷</Text>
                <Text style={styles.hintText}>No users found for "{query}"</Text>
              </View>
            ) : (
              <FlatList
                data={results}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderUser}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ShareModal;
