import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../theme';
import { useApp } from '../context/AppContext';
import { Stars } from './ui';

export function Cover({ uri, width = 64, height = 96, radius = 8 }) {
  if (!uri) {
    return (
      <View style={{ width, height, borderRadius: radius, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="book" size={width * 0.4} color={colors.primary} />
      </View>
    );
  }
  return <Image source={{ uri }} style={{ width, height, borderRadius: radius, backgroundColor: colors.primarySoft }} resizeMode="cover" />;
}

export default function BookCard({ book, onPress, showTag, onRemove }) {
  const { isFavourite, toggleFavourite } = useApp();
  const fav = isFavourite(book.id);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.card, shadow, pressed && { opacity: 0.85 }]}>
      <Cover uri={book.cover} />
      <View style={s.info}>
        <Text style={s.title} numberOfLines={2}>{book.title}</Text>
        <Text style={s.author} numberOfLines={1}>{book.author}</Text>
        <View style={{ marginTop: 6 }}><Stars rating={book.rating} /></View>
        {showTag && book.tag ? (
          <View style={s.tag}><Text style={s.tagText} numberOfLines={1}>{book.tag}</Text></View>
        ) : null}
      </View>
      {onRemove ? (
        <Pressable hitSlop={10} onPress={onRemove} style={s.iconBtn}>
          <Ionicons name="close-circle-outline" size={24} color={colors.muted} />
        </Pressable>
      ) : (
        <Pressable hitSlop={10} onPress={() => toggleFavourite(book)} style={s.iconBtn}>
          <Ionicons name={fav ? 'heart' : 'heart-outline'} size={24} color={fav ? colors.danger : colors.muted} />
        </Pressable>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, padding: 12, marginHorizontal: 16, marginBottom: 12 },
  info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  author: { fontSize: 13, color: colors.muted, marginTop: 2 },
  tag: { alignSelf: 'flex-start', backgroundColor: colors.primarySoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginTop: 8 },
  tagText: { fontSize: 11, color: colors.primary, fontWeight: '600' },
  iconBtn: { paddingLeft: 8, justifyContent: 'flex-start' },
});
