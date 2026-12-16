# BookMatch - Setup (Hinglish)

React Native + Expo (SDK 58) + Firebase + Google Books API

## 1. Project kholo aur install karo
```powershell
cd E:\Projects
# zip ko yahan extract karo, phir:
cd BookMatch
npm install
```

## 2. Firebase setup (sirf ek baar)
1. https://console.firebase.google.com -> **Add project** -> naam `BookMatch`
2. **Build > Authentication > Get started > Sign-in method > Email/Password > Enable > Save**
3. **Build > Firestore Database > Create database** -> location chuno -> **Start in test mode**
   (ya Rules tab mein `firestore.rules` ka content paste karke Publish karo, ye zyada secure hai)
4. **Project settings (gear icon) > General > Your apps > Web (</>)** -> app register karo
5. Jo `firebaseConfig` dikhe usko `src/config.js` ke `FIREBASE_CONFIG` mein paste karo

## 3. Run
```powershell
npx expo start
```
Phone par Expo Go se QR scan karo (laptop aur phone same WiFi par).
Connect na ho to: `npx expo start --tunnel`

## Features (proposal ke mutabiq)
| Proposal feature | App mein kahan |
|---|---|
| User Authentication | Login / Signup screens, Profile > Log out |
| Genre & Interest Selection | Pehli dafa login par automatic, baad mein Profile > Edit preferences |
| Book Recommendations | Home tab (genres + interests + last favourite ke author se) |
| Book Search | Search tab (Keyword / Title / Author) |
| Book Details | Kisi bhi book par tap: cover, title, author, description, rating |
| Favourite Books | Heart icon (add/remove), Library > Favourites |
| Personal Reading Lists | Book detail > Want to Read / Reading / Finished, Library tab |
| Simple & Clean UI | Bottom tabs: Home, Search, Library, Profile |

## Folder structure
```
App.js                  Navigation + app entry
src/config.js           Firebase config + optional Books API key
src/firebase.js         Firebase init
src/context/AppContext  Auth + Firestore data (favourites, lists, genres)
src/services/booksApi   Google Books API calls + recommendation logic
src/screens/            Login, Signup, Genre, Home, Search, BookDetail, Library, Profile
src/components/         BookCard, Button, Chip, etc.
```

## Common errors
| Error | Solution |
|---|---|
| "Firebase setup baaki hai" screen | src/config.js mein config paste karo, phir terminal mein `r` |
| `auth/operation-not-allowed` | Firebase mein Email/Password enable karo |
| `Missing or insufficient permissions` / preferences save nahi hote | Firestore database banao aur rules check karo |
| "Too many requests" (429) | Thodi der ruko, ya Google Cloud se free Books API key lo aur `GOOGLE_BOOKS_API_KEY` mein daalo |
| Phone connect nahi ho raha | Same WiFi ya `npx expo start --tunnel` |
| Kuch ajeeb cache issue | `npx expo start -c` |
