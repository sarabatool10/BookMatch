import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../theme';
import { Button, Chip } from '../components/ui';
import { useApp } from '../context/AppContext';

export default function ProfileScreen({ navigation }) {
  const { user, profile, logout } = useApp();
  const name = profile.name || user.displayName || 'Reader';

  const confirmLogout = () =>
    Alert.alert('Log out', 'Kya tum log out karna chahte ho?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => logout() },
    ]);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={[s.card, shadow, { alignItems: 'center' }]}>
          <View style={s.avatar}><Text style={s.avatarText}>{name.charAt(0).toUpperCase()}</Text></View>
          <Text style={s.name}>{name}</Text>
          <Text style={s.email}>{user.email}</Text>
          <View style={s.stats}>
            <Stat n={profile.favourites.length} label="Favourites" />
            <Stat n={profile.lists.want.length} label="Want to read" />
            <Stat n={profile.lists.finished.length} label="Finished" />
          </View>
        </View>

        <View style={[s.card, shadow, { marginTop: 14 }]}>
          <View style={s.rowBetween}>
            <Text style={s.h2}>My genres</Text>
            <Ionicons name="create-outline" size={22} color={colors.primary} onPress={() => navigation.navigate('EditGenres', { edit: true })} />
          </View>
          <View style={s.wrap}>
            {profile.genres.map((g) => <Chip key={g} label={g} selected />)}
          </View>
          {profile.interests.length ? (
            <>
              <Text style={[s.h2, { marginTop: 8 }]}>My interests</Text>
              <View style={s.wrap}>{profile.interests.map((i) => <Chip key={i} label={i} />)}</View>
            </>
          ) : null}
          <Button title="Edit preferences" icon="options-outline" variant="outline" style={{ marginTop: 8 }} onPress={() => navigation.navigate('EditGenres', { edit: true })} />
        </View>

        <Button title="Log out" icon="log-out-outline" variant="danger" style={{ marginTop: 18 }} onPress={confirmLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ n, label }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={s.statN}>{n}</Text>
      <Text style={s.statL}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 18 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 10 },
  email: { color: colors.muted, marginTop: 2 },
  stats: { flexDirection: 'row', marginTop: 18, width: '100%' },
  statN: { fontSize: 20, fontWeight: '800', color: colors.primary },
  statL: { fontSize: 11, color: colors.muted, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  h2: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
});
