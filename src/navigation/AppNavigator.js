import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer, StackActions, TabActions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import HomeScreen from '../screens/home/HomeScreen';
import MemesFeedScreen from '../screens/memes/MemesFeedScreen';
import MemeDetailScreen from '../screens/memes/MemeDetailScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import SharedScreen from '../screens/shared/SharedScreen';

const AuthStack = createNativeStackNavigator();
const MainTab = createBottomTabNavigator();
const MemesStack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Signup" component={SignupScreen} />
  </AuthStack.Navigator>
);

const MemesNavigator = () => {
  const { colors: C } = useTheme();

  return (
    <MemesStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: C.card },
        headerTintColor: C.text,
        headerTitleStyle: { fontWeight: '800' },
      }}
    >
      <MemesStack.Screen
        name="MemesFeed"
        component={MemesFeedScreen}
        options={{ title: 'Memes' }}
      />
      <MemesStack.Screen
        name="MemeDetail"
        component={MemeDetailScreen}
        options={({ route, navigation }) => ({
          title: route.params?.meme?.title ?? 'Meme Detail',
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('MemesFeed')}
              style={navStyles.backBtn}
              activeOpacity={0.7}
            >
              <Text style={[navStyles.backArrow, { color: C.primary }]}>‹</Text>
              <Text style={[navStyles.backLabel, { color: C.primary }]}>Memes</Text>
            </TouchableOpacity>
          ),
        })}
      />
    </MemesStack.Navigator>
  );
};

const tabIcon = (emoji) => ({ focused }) => (
  <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
);

const MainNavigator = () => {
  const { colors: C } = useTheme();

  return (
    <MainTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.subtext,
        tabBarStyle: {
          backgroundColor: C.card,
          borderTopColor: C.border,
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        headerStyle: { backgroundColor: C.card },
        headerTintColor: C.text,
        headerTitleStyle: { fontWeight: '800' },
      }}
    >
      <MainTab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Home', tabBarIcon: tabIcon('🏠') }}
      />
      <MainTab.Screen
        name="Memes"
        component={MemesNavigator}
        options={{ title: 'Memes', headerShown: false, tabBarIcon: tabIcon('😂') }}
        listeners={({ navigation, route }) => ({
          tabPress: (e) => {
            e.preventDefault();
            const state = navigation.getState();
            const memesRoute = state.routes.find(r => r.name === 'Memes');
            if (memesRoute?.state?.key) {
              navigation.dispatch({ ...StackActions.popToTop(), target: memesRoute.state.key });
            }
            navigation.dispatch(TabActions.jumpTo('Memes'));
          },
        })}
      />
      <MainTab.Screen
        name="Shared"
        component={SharedScreen}
        options={{ title: 'Shared', tabBarIcon: tabIcon('📨') }}
      />
      <MainTab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile', tabBarIcon: tabIcon('👤') }}
      />
    </MainTab.Navigator>
  );
};

const AppNavigator = () => {
  const { user } = useAuth();
  const { isDark, colors: C } = useTheme();

  const navTheme = {
    dark: isDark,
    colors: {
      primary: C.primary,
      background: C.background,
      card: C.card,
      text: C.text,
      border: C.border,
      notification: C.error,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <RootStack.Screen name="Main" component={MainNavigator} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

const navStyles = StyleSheet.create({
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 4,
    paddingRight: 12,
    paddingVertical: 6,
  },
  backArrow: {
    fontSize: 32,
    lineHeight: 34,
    marginRight: 2,
  },
  backLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AppNavigator;
