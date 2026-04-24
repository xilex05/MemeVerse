import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AppButton from '../../components/AppButton';
import { FONTS, RADIUS } from '../../constants/theme';

const makeStyles = (C) => StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: C.background,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 32,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  appName: {
    fontSize: FONTS.xxlarge,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: FONTS.regular,
    color: C.subtext,
    marginTop: 4,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: RADIUS.lg,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  heading: {
    fontSize: FONTS.xlarge,
    fontWeight: '800',
    color: C.text,
    marginBottom: 4,
  },
  subheading: {
    fontSize: FONTS.regular,
    color: C.subtext,
    marginBottom: 24,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: C.text,
    marginBottom: 6,
  },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    fontSize: FONTS.regular,
    color: C.text,
    backgroundColor: C.surface,
  },
  button: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    color: C.subtext,
    fontSize: FONTS.regular,
  },
  footerLink: {
    color: C.primary,
    fontSize: FONTS.regular,
    fontWeight: '700',
  },
});

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const { colors: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      Alert.alert('Login Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.emoji}>😂</Text>
          <Text style={styles.appName}>MemeVerse</Text>
          <Text style={styles.tagline}>Your daily dose of laughs</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Welcome back</Text>
          <Text style={styles.subheading}>Sign in to continue</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your username"
              placeholderTextColor={C.subtext}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor={C.subtext}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <AppButton title="Sign In" onPress={handleLogin} loading={loading} style={styles.button} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.footerLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
