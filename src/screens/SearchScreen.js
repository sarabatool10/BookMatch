import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
import { Button, Chip, EmptyState, Input, Loader } from '../components/ui';
import BookCard from '../components/BookCard';
import { searchBooks } from '../services/booksApi';

const MODES = [
  { key: 'all', label: 'Keyword' },
  { key: 'title', label: 'Title' },
  { key: 'author', label: 'Author' },
];

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('all');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const reqId = useRef(0);

  const run = async (q, m) => {
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    try {
      const res = await searchBooks(q, m);
      if (id !== reqId.current) return; // purani request ignore
      setResults(res);
      setSearched(true);
    } catch (e) {
      if (id !== reqId.current) return;
      setError(e.message);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  // Type karte hi (0.6 sec ruk kar) khud search
  useEffect(() => {
    if (query.trim().length < 2) {
      reqId.current++;
      setResults([]); setSearched(false); setError(null); setLoading(false);
      return undefined;
    }
    const t = setTimeout(() => run(query, mode), 600);
    return () => clearTimeout(t);
  }, [query, mode]);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.top}>
        <Text style={s.h1}>Search</Text>
        <View style={s.box}>
          <Ionicons name="search" size={20} color={colors.muted} />
          <Input
            style={s.input}
            placeholder="Title, author ya keyword..."
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => { Keyboard.dismiss(); if (query.trim()) run(query, mode); }}
            autoCorrect={false}
          />
          {query ? <Ionicons name="close-circle" size={20} color={colors.muted} onPress={() => setQuery('')} /> : null}
        </View>
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          {MODES.map((m) => (
            <Chip key={m.key} label={m.label} selected={mode === m.key} onPress={() => setMode(m.key)} />
          ))}
        </View>
      </View>

      {loading ? (
        <Loader text="Dhoondh rahe hain..." />
      ) : error ? (
        <EmptyState icon="cloud-offline-outline" title="Search nahi ho saki" subtitle={error}
          action={<Button title="Dobara try karo" onPress={() => run(query, mode)} style={{ marginTop: 16 }} />} />
      ) : !searched ? (
        <EmptyState icon="search-outline" title="Koi bhi kitaab dhoondo" subtitle="Title, author ya keyword likho (kam az kam 2 letters)." />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(b) => b.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <BookCard book={item} onPress={() => navigation.navigate('BookDetail', { book: item })} />}
          ListEmptyComponent={<EmptyState title="Koi result nahi mila" subtitle="Dusra keyword ya search type try karo." />}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: 24, flexGrow: 1 }}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  top: { paddingHorizontal: 16, paddingTop: 12 },
  h1: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 10 },
  box: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12 },
  input: { flex: 1, borderWidth: 0, marginBottom: 0, backgroundColor: 'transparent' },
});
