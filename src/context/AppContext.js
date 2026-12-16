import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const DEFAULT_PROFILE = {
  name: '',
  genres: [],
  interests: [],
  favourites: [], // newest pehle
  lists: { want: [], reading: [], finished: [] },
};

// Firestore mein sirf zaroori fields save karte hain (description nahi) taake doc chhota rahe
const slim = (b) => ({
  id: b.id,
  title: b.title,
  author: b.author,
  cover: b.cover || null,
  rating: b.rating ?? null,
  categories: (b.categories || []).slice(0, 2),
});

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function friendlyAuthError(e) {
  const code = e && e.code ? e.code : '';
  switch (code) {
    case 'auth/invalid-email': return 'Email sahi format mein likho.';
    case 'auth/missing-password': return 'Password likho.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential': return 'Email ya password galat hai.';
    case 'auth/email-already-in-use': return 'Is email se account pehle se bana hua hai. Login karo.';
    case 'auth/weak-password': return 'Password kam az kam 6 characters ka rakho.';
    case 'auth/network-request-failed': return 'Internet connection check karo.';
    case 'auth/too-many-requests': return 'Bahut zyada koshishen. Thodi der baad try karo.';
    case 'auth/operation-not-allowed': return 'Firebase console mein Email/Password sign-in enable karo.';
    default: return (e && e.message) || 'Kuch masla aa gaya. Dobara try karo.';
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState(null); // null = abhi load ho raha hai
  const profileRef = useRef(DEFAULT_PROFILE);
  const pendingName = useRef('');

  // 1) Login state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (!u) setProfile(null);
    });
    return unsub;
  }, []);

  // 2) User ka Firestore document (realtime)
  useEffect(() => {
    if (!user) return undefined;
    const ref = doc(db, 'users', user.uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          const merged = {
            ...DEFAULT_PROFILE,
            ...d,
            lists: { ...DEFAULT_PROFILE.lists, ...(d.lists || {}) },
          };
          profileRef.current = merged;
          setProfile(merged);
        } else {
          const fresh = { ...DEFAULT_PROFILE, name: pendingName.current || user.displayName || '' };
          profileRef.current = fresh;
          setProfile(fresh);
          setDoc(ref, { ...fresh, email: user.email, createdAt: Date.now() }, { merge: true }).catch(() => {});
        }
      },
      (err) => {
        console.warn('Firestore error:', err);
        setProfile({ ...DEFAULT_PROFILE });
      }
    );
    return unsub;
  }, [user]);

  const save = useCallback(
    async (patch) => {
      if (!auth.currentUser) return;
      await setDoc(doc(db, 'users', auth.currentUser.uid), patch, { merge: true });
    },
    []
  );

  // ---------- Auth actions ----------
  const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);

  const signup = async (name, email, password) => {
    pendingName.current = name.trim();
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    try { await updateProfile(cred.user, { displayName: name.trim() }); } catch (e) {}
    await setDoc(
      doc(db, 'users', cred.user.uid),
      { ...DEFAULT_PROFILE, name: name.trim(), email: email.trim(), createdAt: Date.now() },
      { merge: true }
    );
  };

  const logout = () => signOut(auth);

  // ---------- Preferences ----------
  const savePreferences = (genres, interests) => save({ genres, interests });

  // ---------- Favourites ----------
  const isFavourite = useCallback(
    (id) => !!(profile && profile.favourites.some((b) => b.id === id)),
    [profile]
  );

  const toggleFavourite = async (book) => {
    const cur = profileRef.current.favourites;
    const exists = cur.some((b) => b.id === book.id);
    const next = exists ? cur.filter((b) => b.id !== book.id) : [slim(book), ...cur];
    profileRef.current = { ...profileRef.current, favourites: next };
    setProfile(profileRef.current);
    await save({ favourites: next });
  };

  // ---------- Reading lists (want / reading / finished) ----------
  const listOf = useCallback(
    (id) => {
      if (!profile) return null;
      return Object.keys(profile.lists).find((k) => profile.lists[k].some((b) => b.id === id)) || null;
    },
    [profile]
  );

  // listKey = null => kisi bhi list se hata do
  const setBookList = async (book, listKey) => {
    const lists = { want: [], reading: [], finished: [], ...profileRef.current.lists };
    const next = {};
    Object.keys(lists).forEach((k) => {
      next[k] = lists[k].filter((b) => b.id !== book.id);
    });
    if (listKey) next[listKey] = [slim(book), ...next[listKey]];
    profileRef.current = { ...profileRef.current, lists: next };
    setProfile(profileRef.current);
    await save({ lists: next });
  };

  const value = useMemo(
    () => ({
      user, authLoading, profile, profileRef,
      login, signup, logout,
      savePreferences, isFavourite, toggleFavourite, listOf, setBookList,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, authLoading, profile, isFavourite, listOf]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
