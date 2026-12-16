import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export function Button({ title, onPress, loading, variant = 'primary', icon, style, disabled }) {
  const outline = variant === 'outline';
  const danger = variant === 'danger';
  return (
    <Pressable
      onPress={onPress}
      disabled={loading || disabled}
      style={({ pressed }) => [
        s.btn,
        outline && s.btnOutline,
        danger && s.btnDanger,
        (pressed || disabled) && { opacity: 0.75 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? colors.primary : '#fff'} />
      ) : (
        <View style={s.row}>
          {icon ? (
            <Ionicons name={icon} size={18} color={outline ? colors.primary : danger ? colors.danger : '#fff'} style={{ marginRight: 6 }} />
          ) : null}
          <Text style={[s.btnText, outline && { color: colors.primary }, danger && { color: colors.danger }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Input(props) {
  return <TextInput placeholderTextColor={colors.muted} {...props} style={[s.input, props.style]} />;
}

export function Chip({ label, selected, onPress, icon }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, selected && s.chipOn]}>
      {icon ? <Ionicons name={icon} size={15} color={selected ? '#fff' : colors.primary} style={{ marginRight: 5 }} /> : null}
      <Text style={[s.chipText, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function Loader({ text }) {
  return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      {text ? <Text style={s.muted}>{text}</Text> : null}
    </View>
  );
}

export function EmptyState({ icon = 'book-outline', title, subtitle, action }) {
  return (
    <View style={s.center}>
      <Ionicons name={icon} size={54} color={colors.border} />
      <Text style={s.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={[s.muted, { textAlign: 'center' }]}>{subtitle}</Text> : null}
      {action}
    </View>
  );
}

export function Stars({ rating, size = 14 }) {
  if (rating == null) return <Text style={s.muted}>No rating yet</Text>;
  return (
    <View style={s.row}>
      <Ionicons name="star" size={size} color={colors.star} />
      <Text style={{ marginLeft: 4, color: colors.text, fontWeight: '600', fontSize: size }}>{Number(rating).toFixed(1)}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  btn: { backgroundColor: colors.primary, paddingVertical: 14, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
  btnDanger: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.danger },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.text, marginBottom: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: colors.primarySoft, marginRight: 8, marginBottom: 8 },
  chipOn: { backgroundColor: colors.primary },
  chipText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  muted: { color: colors.muted, marginTop: 8, fontSize: 13 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 12 },
});
