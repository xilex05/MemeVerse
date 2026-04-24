import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createUser, getUserByUsername, getUserByCredentials } from '../database/db';

const SESSION_KEY = '@memeverse_session';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const raw = await AsyncStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  const saveSession = async (userData) => {
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (username, password) => {
    if (!username.trim() || !password) throw new Error('All fields are required.');
    const found = await getUserByCredentials(username.trim().toLowerCase(), password);
    if (!found) throw new Error('Invalid username or password.');
    await saveSession({ id: found.id, username: found.username });
  };

  const signup = async (username, password, confirmPassword) => {
    if (!username.trim() || !password || !confirmPassword)
      throw new Error('All fields are required.');
    if (username.trim().length < 3)
      throw new Error('Username must be at least 3 characters.');
    if (password.length < 6)
      throw new Error('Password must be at least 6 characters.');
    if (password !== confirmPassword)
      throw new Error('Passwords do not match.');

    const existing = await getUserByUsername(username.trim().toLowerCase());
    if (existing) throw new Error('Username is already taken.');

    const result = await createUser(username.trim().toLowerCase(), password);
    await saveSession({ id: result.insertId, username: username.trim().toLowerCase() });
  };

  const logout = async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
