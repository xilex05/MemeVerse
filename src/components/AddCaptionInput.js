import React, { useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADIUS } from '../constants/theme';

const makeStyles = (C) => StyleSheet.create({
  container: {
    backgroundColor: C.card,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: C.primary,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 8,
  },
  input: {
    fontSize: FONTS.regular,
    color: C.text,
    lineHeight: 22,
    minHeight: 72,
    textAlignVertical: 'top',
    padding: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  charCount: {
    fontSize: 12,
    color: C.subtext,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: C.subtext,
  },
  submitBtn: {
    backgroundColor: C.primary,
    borderRadius: RADIUS.round,
    paddingHorizontal: 20,
    paddingVertical: 8,
    minWidth: 64,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.4,
  },
  submitText: {
    color: C.white,
    fontSize: 14,
    fontWeight: '700',
  },
});

const AddCaptionInput = ({ value, onChangeText, onSubmit, onCancel, loading, isEdit }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{isEdit ? 'Edit your caption' : 'Add your caption'}</Text>
      <TextInput
        style={styles.input}
        placeholder="Write something funny..."
        placeholderTextColor={C.subtext}
        value={value}
        onChangeText={onChangeText}
        multiline
        maxLength={200}
        editable={!loading}
      />
      <View style={styles.footer}>
        <Text style={styles.charCount}>{value.length}/200</Text>
        <View style={styles.actions}>
          {isEdit && (
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} disabled={loading}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.submitBtn, (!value.trim() || loading) && styles.submitBtnDisabled]}
            onPress={onSubmit}
            disabled={!value.trim() || loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={C.white} size="small" />
            ) : (
              <Text style={styles.submitText}>{isEdit ? 'Update' : 'Post'}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default AddCaptionInput;
