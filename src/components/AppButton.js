import React, { useMemo } from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADIUS } from '../constants/theme';

const makeStyles = (C) => StyleSheet.create({
  base: {
    height: 52,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  primary: {
    backgroundColor: C.primary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: C.primary,
  },
  label: {
    color: C.white,
    fontSize: FONTS.medium,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  labelOutline: {
    color: C.primary,
  },
});

const AppButton = ({ title, onPress, loading = false, variant = 'primary', style }) => {
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity
      style={[styles.base, isOutline ? styles.outline : styles.primary, style]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? C.primary : C.white} />
      ) : (
        <Text style={[styles.label, isOutline && styles.labelOutline]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

export default AppButton;
