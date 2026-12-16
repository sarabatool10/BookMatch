import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { LIST_KEYS } from '../constants';
import { EmptyState } from '../components/ui';
import BookCard from '../components/BookCard';
import { useApp } from '../context/AppContext';

const TABS = [{ key: 'fav', label: 'Favourites', icon: 'heart-outline' }, ...LIST_KEYS];

export default function LibraryScreen({ navigation }) {
  const { profile, setBookList } = useApp();
  const [tab, setTab] = useState('fav');

  const data = tab === 'fav' ? profile.favourites : profile.lists[tab] || [];
  const current = TABS.find((t) => t.key === tab);

  const count = (k) => (k === 'fav' ? profile.favourites.length : (profile.lists[k] || []).length);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <Text style={s.h1}>My Library</Text>
      <View style={s.tabs}>
        {TABS.map((t) => (
          <Pressable key={t.key} onPress={() => setTab(t.key)} style={[s.tab, tab === t.key && s.tabOn]}>
            <Text style={[s.tabText, tab === t.key && { color: '#fff' }]} numberOfLines={1}>{t.label}</Text>
            <Text style={[s.tabCount, tab === t.key && { color: '#fff' }]}>{count(t.key)}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={data}
        keyExtractor={(b) => b.id}
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onPress={() => navigation.navigate('BookDetail', { book: item })}
            onRemove={tab === 'fav' ? undefined : () => setBookList(item, null)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={current.icon}
            title={`${current.label} khali hai`}
            subtitle={tab === 'fav' ? 'Kisi book par heart dabao to yahan save ho jayegi.' : 'Book detail kholo aur is list mein add karo.'}
          />
        }
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 24, flexGrow: 1 }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  h1: { fontSize: 26, fontWeight: '800', color: colors.text, paddingHorizontal: 16, paddingTop: 12, marginBottom: 12 },
  tabs: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 4 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, marginHorizontal: 4, borderRadius: 12, backgroundColor: colors.primarySoft },
  tabOn: { backgroundColor: colors.primary },
  tabText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  tabCount: { fontSize: 16, fontWeight: '800', color: colors.primary, marginTop: 2 },
});
