import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
import { LIST_KEYS } from '../constants';
import { Button, Stars } from '../components/ui';
import { Cover } from '../components/BookCard';
import { useApp } from '../context/AppContext';
import { getBook } from '../services/booksApi';

export default function BookDetailScreen({ route, navigation }) {
  const base = route.params.book;
  const { isFavourite, toggleFavourite, listOf, setBookList } = useApp();
  const [book, setBook] = useState(base);
  const [loading, setLoading] = useState(!base.description);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let alive = true;
    getBook(base.id)
      .then((full) => { if (alive) setBook({ ...base, ...full, tag: base.tag }); })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [base.id]);

  useEffect(() => { navigation.setOptions({ title: '' }); }, [navigation]);

  const fav = isFavourite(book.id);
  const current = listOf(book.id);
  const desc = book.description || '';
  const long = desc.length > 320;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <View style={{ alignItems: 'center' }}>
        <Cover uri={book.cover} width={150} height={225} radius={12} />
        <Text style={s.title}>{book.title}</Text>
        <Text style={s.author}>{book.author}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
          <Stars rating={book.rating} size={16} />
          {book.ratingsCount ? <Text style={s.count}>({book.ratingsCount} ratings)</Text> : null}
        </View>
      </View>

      <View style={s.metaRow}>
        {book.pageCount ? <Meta icon="document-text-outline" text={`${book.pageCount} pages`} /> : null}
        {book.publishedDate ? <Meta icon="calendar-outline" text={book.publishedDate.slice(0, 4)} /> : null}
        {book.categories?.[0] ? <Meta icon="pricetag-outline" text={book.categories[0]} /> : null}
      </View>

      <Button
        title={fav ? 'Saved in Favourites' : 'Add to Favourites'}
        icon={fav ? 'heart' : 'heart-outline'}
        variant={fav ? 'outline' : 'primary'}
        onPress={() => toggleFavourite(book)}
      />

      <Text style={s.h2}>Reading list</Text>
      <View style={{ flexDirection: 'row' }}>
        {LIST_KEYS.map((l) => {
          const on = current === l.key;
          return (
            <Pressable key={l.key} onPress={() => setBookList(book, on ? null : l.key)} style={[s.listBtn, on && s.listBtnOn]}>
              <Ionicons name={on ? l.icon.replace('-outline', '') : l.icon} size={20} color={on ? '#fff' : colors.primary} />
              <Text style={[s.listText, on && { color: '#fff' }]}>{l.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={s.hint}>Dobara dabane se list se hat jati hai.</Text>

      <Text style={s.h2}>About this book</Text>
      {loading && !desc ? (
        <ActivityIndicator color={colors.primary} style={{ alignSelf: 'flex-start' }} />
      ) : (
        <>
          <Text style={s.desc} numberOfLines={expanded || !long ? undefined : 7}>
            {desc || 'Is kitaab ki description available nahi hai.'}
          </Text>
          {long ? (
            <Pressable onPress={() => setExpanded(!expanded)}>
              <Text style={s.more}>{expanded ? 'Show less' : 'Read more'}</Text>
            </Pressable>
          ) : null}
        </>
      )}

      <Text style={s.h2}>Read this book</Text>
      <Button
        title="Read full book (free classics)"
        icon="book-outline"
        onPress={() => navigation.navigate('Reader', { book, mode: 'full' })}
      />
      <Button
        title="Read preview"
        icon="eye-outline"
        variant="outline"
        style={{ marginTop: 10 }}
        onPress={() => navigation.navigate('Reader', { book, mode: 'preview' })}
      />
    </ScrollView>
  );
}

function Meta({ icon, text }) {
  return (
    <View style={s.meta}>
      <Ionicons name={icon} size={15} color={colors.primary} />
      <Text style={s.metaText} numberOfLines={1}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: 16 },
  author: { fontSize: 15, color: colors.muted, marginTop: 4, textAlign: 'center' },
  count: { color: colors.muted, marginLeft: 6, fontSize: 12 },
  metaRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginVertical: 18 },
  meta: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primarySoft, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, marginHorizontal: 4, marginBottom: 6, maxWidth: 170 },
  metaText: { color: colors.primary, fontSize: 12, fontWeight: '600', marginLeft: 5 },
  h2: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 24, marginBottom: 10 },
  listBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: colors.primary, marginRight: 8, backgroundColor: '#fff' },
  listBtnOn: { backgroundColor: colors.primary },
  listText: { fontSize: 12, fontWeight: '700', color: colors.primary, marginTop: 4 },
  hint: { color: colors.muted, fontSize: 12, marginTop: 6 },
  desc: { color: colors.text, lineHeight: 22, fontSize: 14 },
  more: { color: colors.primary, fontWeight: '700', marginTop: 8 },
});