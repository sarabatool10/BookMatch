import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Button, Chip, EmptyState, Loader } from '../components/ui';
import BookCard from '../components/BookCard';
import { useApp } from '../context/AppContext';
import { getRecommendations } from '../services/booksApi';

export default function HomeScreen({ navigation }) {
  const { profile, profileRef } = useApp();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');

  // Sirf genres/interests badalne par dobara fetch hota hai (favourite dabane par list nahi hilti)
  const prefKey = useMemo(
    () => JSON.stringify([profile?.genres || [], profile?.interests || []]),
    [profile?.genres, profile?.interests]
  );

  const load = useCallback(async (fresh = false) => {
    const p = profileRef.current;
    if (!p.genres.length && !p.interests.length) { setLoading(false); return; }
    setError(null);
    try {
      const exclude = new Set([
        ...p.favourites.map((b) => b.id),
        ...Object.values(p.lists).flat().map((b) => b.id),
      ]);
      const res = await getRecommendations({
        genres: p.genres,
        interests: p.interests,
        favourites: p.favourites,
        exclude,
        fresh,
      });
      setBooks(res);
      setFilter('All');
    } catch (e) {
      setError(e.message || 'Recommendations load nahi ho saki.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profileRef]);

  useEffect(() => {
    setLoading(true);
    load(false);
  }, [prefKey, load]);

  const onRefresh = () => { setRefreshing(true); load(true); };

  const tags = useMemo(() => ['All', ...new Set(books.map((b) => b.tag).filter(Boolean))], [books]);
  const visible = filter === 'All' ? books : books.filter((b) => b.tag === filter);
  const firstName = (profile?.name || '').split(' ')[0];

  const header = (
    <View>
      <View style={s.head}>
        <Text style={s.hi}>Hi{firstName ? `, ${firstName}` : ''} 👋</Text>
        <Text style={s.sub}>Tumhare liye chuni hui books</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 6 }}>
        {tags.map((t) => (
          <Chip key={t} label={t} selected={filter === t} onPress={() => setFilter(t)} />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {loading ? (
        <Loader text="Tumhare liye books dhoondh rahe hain..." />
      ) : error && !books.length ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Books load nahi hui"
          subtitle={error}
          action={<Button title="Dobara try karo" onPress={() => { setLoading(true); load(false); }} style={{ marginTop: 16 }} />}
        />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(b) => `${b.id}-${b.tag}`}
          ListHeaderComponent={header}
          renderItem={({ item }) => (
            <BookCard book={item} showTag onPress={() => navigation.navigate('BookDetail', { book: item })} />
          )}
          ListEmptyComponent={
            <EmptyState title="Koi recommendation nahi mili" subtitle="Profile tab se genres badal kar dekho." />
          }
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  hi: { fontSize: 26, fontWeight: '800', color: colors.text },
  sub: { color: colors.muted, marginTop: 2 },
});
