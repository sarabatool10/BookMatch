import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Button, Input } from '../components/ui';
import { friendlyAuthError, useApp } from '../context/AppContext';

export default function LoginScreen({ navigation }) {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    if (!email.trim() || !password) return Alert.alert('Missing info', 'Email aur password dono likho.');
    setLoading(true);
    try {
      await login(email, password);
    } catch (e) {
      Alert.alert('Login failed', friendlyAuthError(e));
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
          <View style={s.logo}><Ionicons name="book" size={40} color="#fff" /></View>
          <Text style={s.title}>BookMatch</Text>
          <Text style={s.sub}>Apni pasand ki kitaab dhoondo</Text>

          <Input placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoCorrect={false} />
          <Input placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
          <Button title="Log in" onPress={onLogin} loading={loading} />

          <Pressable onPress={() => navigation.navigate('Signup')} style={{ marginTop: 20 }}>
            <Text style={s.link}>Account nahi hai? <Text style={{ fontWeight: '700' }}>Sign up</Text></Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { alignSelf: 'center', width: 76, height: 76, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { fontSize: 32, fontWeight: '800', textAlign: 'center', color: colors.text },
  sub: { textAlign: 'center', color: colors.muted, marginBottom: 28, marginTop: 4 },
  link: { textAlign: 'center', color: colors.primary, fontSize: 14 },
});
