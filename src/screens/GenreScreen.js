import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { GENRES, INTEREST_SUGGESTIONS } from '../constants';
import { Button, Chip, Input } from '../components/ui';
import { useApp } from '../context/AppContext';

// Onboarding (pehli dafa) aur "Edit preferences" dono ke liye yehi screen use hoti hai
export default function GenreScreen({ navigation, route }) {
  const { profile, savePreferences } = useApp();
  const editing = !!(route.params && route.params.edit);

  const [genres, setGenres] = useState(profile?.genres || []);
  const [interests, setInterests] = useState(profile?.interests || []);
  const [custom, setCustom] = useState('');
  const [saving, setSaving] = useState(false);

  const toggle = (list, setList, value, max) => {
    if (list.includes(value)) return setList(list.filter((x) => x !== value));
    if (max && list.length >= max) return Alert.alert('Limit', `Maximum ${max} select kar sakte ho.`);
    setList([...list, value]);
  };

  const addCustom = () => {
    const v = custom.trim().toLowerCase();
    if (!v) return;
    if (!interests.includes(v)) {
      if (interests.length >= 6) return Alert.alert('Limit', 'Maximum 6 interests select kar sakte ho.');
      setInterests([...interests, v]);
    }
    setCustom('');
  };

  const onSave = async () => {
    if (!genres.length) return Alert.alert('Genre chuno', 'Kam az kam 1 genre select karo.');
    setSaving(true);
    try {
      await savePreferences(genres, interests);
      if (editing) navigation.goBack();
      // onboarding mein navigator khud Home par le jata hai
    } catch (e) {
      Alert.alert('Save nahi hua', 'Firestore rules / internet check karo.\n\n' + (e.message || ''));
      setSaving(false);
    }
  };

  const allInterests = [...new Set([...interests, ...INTEREST_SUGGESTIONS])];

  return (
    <SafeAreaView style={s.safe} edges={editing ? ['bottom'] : ['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
        {!editing && (
          <View style={{ marginBottom: 8 }}>
            <Text style={s.h1}>Tumhe kya padhna pasand hai?</Text>
            <Text style={s.sub}>Genres chuno, hum tumhare liye books recommend karenge.</Text>
          </View>
        )}

        <Text style={s.h2}>Favourite genres <Text style={s.hint}>(max 6)</Text></Text>
        <View style={s.wrap}>
          {GENRES.map((g) => (
            <Chip key={g.label} label={g.label} icon={g.icon} selected={genres.includes(g.label)} onPress={() => toggle(genres, setGenres, g.label, 6)} />
          ))}
        </View>

        <Text style={[s.h2, { marginTop: 18 }]}>Interests <Text style={s.hint}>(optional, max 6)</Text></Text>
        <View style={s.wrap}>
          {allInterests.map((i) => (
            <Chip key={i} label={i} selected={interests.includes(i)} onPress={() => toggle(interests, setInterests, i, 6)} />
          ))}
        </View>

        <View style={s.customRow}>
          <Input style={{ flex: 1, marginBottom: 0 }} placeholder="Apna interest likho (e.g. cricket)" value={custom} onChangeText={setCustom} onSubmitEditing={addCustom} returnKeyType="done" />
          <Button title="Add" onPress={addCustom} style={{ marginLeft: 8, paddingHorizontal: 16 }} />
        </View>
      </ScrollView>

      <View style={s.footer}>
        <Button title={editing ? 'Save preferences' : 'Continue'} icon="arrow-forward" onPress={onSave} loading={saving} />
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  h1: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: 8 },
  sub: { color: colors.muted, marginTop: 6, marginBottom: 12 },
  h2: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 10, marginTop: 6 },
  hint: { color: colors.muted, fontWeight: '400', fontSize: 13 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  customRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border },
});
