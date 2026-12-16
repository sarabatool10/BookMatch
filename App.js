import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors } from './src/theme';
import { isFirebaseConfigured } from './src/config';
import { AppProvider, useApp } from './src/context/AppContext';
import { Loader } from './src/components/ui';

import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import GenreScreen from './src/screens/GenreScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import BookDetailScreen from './src/screens/BookDetailScreen';
import ReaderScreen from './src/screens/ReaderScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.primary, card: '#fff', text: colors.text, border: colors.border },
};

const TAB_ICONS = {
  Home: ['home', 'home-outline'],
  Search: ['search', 'search-outline'],
  Library: ['library', 'library-outline'],
  Profile: ['person', 'person-outline'],
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={TAB_ICONS[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { user, authLoading, profile } = useApp();

  if (authLoading || (user && !profile)) return <Loader text="Loading..." />;

  return (
    <Stack.Navigator screenOptions={{ headerTintColor: colors.primary, headerShadowVisible: false, headerStyle: { backgroundColor: colors.bg } }}>
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
        </>
      ) : profile.genres.length === 0 ? (
        <Stack.Screen name="Onboarding" component={GenreScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ title: '' }} />
          <Stack.Screen name="Reader" component={ReaderScreen} options={{ title: 'Read' }} />
          <Stack.Screen name="EditGenres" component={GenreScreen} options={{ title: 'Edit preferences' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

function SetupNeeded() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <View style={s.box}>
          <Ionicons name="construct-outline" size={42} color={colors.primary} />
          <Text style={s.h1}>Firebase setup baaki hai</Text>
          <Text style={s.p}>1. Firebase console par project banao{'\n'}2. Authentication mein Email/Password enable karo{'\n'}3. Firestore Database banao{'\n'}4. Web app ka config copy karo{'\n'}5. src/config.js mein FIREBASE_CONFIG paste karo{'\n'}6. Terminal mein 'r' dabao (reload)</Text>
          <Text style={s.p}>Poori detail SETUP.md file mein hai.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {isFirebaseConfigured() ? (
        <AppProvider>
          <NavigationContainer theme={navTheme}>
            <RootNavigator />
          </NavigationContainer>
        </AppProvider>
      ) : (
        <SetupNeeded />
      )}
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: '#fff', borderRadius: 16, padding: 22, alignItems: 'center', marginTop: 40 },
  h1: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 12, marginBottom: 12, textAlign: 'center' },
  p: { color: colors.text, lineHeight: 24, marginBottom: 10, alignSelf: 'stretch' },
});