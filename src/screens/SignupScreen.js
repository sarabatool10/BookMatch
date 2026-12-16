import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Button, Input } from '../components/ui';
import { friendlyAuthError, useApp } from '../context/AppContext';

export default function SignupScreen({ navigation }) {
  const { signup } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const onSignup = async () => {
    if (!name.trim() || !email.trim() || !password) return Alert.alert('Missing info', 'Saari fields bharo.');
    if (password.length < 6) return Alert.alert('Weak password', 'Password kam az kam 6 characters ka rakho.');
    if (password !== confirm) return Alert.alert('Password match nahi hua', 'Dono passwords same likho.');
    setLoading(true);
    try {
      await signup(name, email, password);
    } catch (e) {
      Alert.alert('Sign up failed', friendlyAuthError(e));
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
          <View style={s.logo}><Ionicons name="person-add" size={34} color="#fff" /></View>
          <Text style={s.title}>Account banao</Text>
          <Text style={s.sub}>Ek minute mein shuru karo</Text>

          <Input placeholder="Full name" value={name} onChangeText={setName} />
          <Input placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoCorrect={false} />
          <Input placeholder="Password (min 6 characters)" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
          <Input placeholder="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" />
          <Button title="Sign up" onPress={onSignup} loading={loading} />

          <Pressable onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
            <Text style={s.link}>Pehle se account hai? <Text style={{ fontWeight: '700' }}>Log in</Text></Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { alignSelf: 'center', width: 68, height: 68, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { fontSize: 26, fontWeight: '800', textAlign: 'center', color: colors.text },
  sub: { textAlign: 'center', color: colors.muted, marginBottom: 24, marginTop: 4 },
  link: { textAlign: 'center', color: colors.primary, fontSize: 14 },
});
