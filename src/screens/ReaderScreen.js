import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

const cache = new Map();

const CSS = `
  html, body { margin:0; padding:0; background:#FBF6EC; color:#2D2A26; overflow-x:hidden; }
  body { padding:22px 20px 60px; font-family:Georgia,"Noto Serif",serif; font-size:19px; line-height:1.8; overflow-wrap:break-word; }
  p { margin:0 0 1.1em; text-align:left; }
  h1, h2, h3 { text-align:center; line-height:1.3; margin:1.6em 0 0.8em; color:#3D3A8C; }
  h1 { font-size:1.6em; } h2 { font-size:1.3em; } h3 { font-size:1.15em; }
  img, table { max-width:100%; height:auto; }
  pre { white-space:pre-wrap; }
  a { color:#3D3A8C; text-decoration:none; }
  #pg-header { display:none; }
`;

// Purani styling hata kar hamara design lagata hai
const makePage = (raw) => {
  const body = (raw.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] || raw)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\sstyle="[^"]*"/gi, '');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${CSS}</style></head><body>${body}</body></html>`;
};

async function loadBook(book) {
  const title = book.title.split(/[:(]/)[0].trim();
  const author = book.author.split(',')[0].trim().split(' ').pop();
  const search = await fetch(`https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(`${title} ${author}`)}`);
  const id = (await search.text()).match(/class="booklink"[\s\S]*?href="\/ebooks\/(\d+)"/)?.[1];
  if (!id) return null;
  const res = await fetch(`https://www.gutenberg.org/ebooks/${id}.html.images`);
  if (!res.ok) throw new Error('load failed');
  return { html: makePage(await res.text()), baseUrl: res.url };
}

const Loading = ({ message }) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#FBF6EC' }}>
    {!message && <ActivityIndicator size="large" />}
    <Text style={{ marginTop: 12, textAlign: 'center' }}>{message || 'Kitaab load ho rahi hai...'}</Text>
  </View>
);

export default function ReaderScreen({ route }) {
  const { book, mode } = route.params;
  const [source, setSource] = useState(
    mode === 'preview'
      ? { uri: `https://books.google.com/books?id=${book.id}&printsec=frontcover&output=embed` }
      : cache.get(book.id) || null
  );
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (source) return;
    loadBook(book)
      .then((page) => {
        if (!page) return setMessage('Is kitaab ka free full version available nahi hai.');
        cache.set(book.id, page);
        setSource(page);
      })
      .catch(() => setMessage('Load nahi hua. Internet check karke dobara try karein.'));
  }, []);

  if (!source) return <Loading message={message} />;

  return (
    <WebView
      source={source}
      originWhitelist={['*']}
      setSupportMultipleWindows={false}
      onShouldStartLoadWithRequest={(req) => !req.url.includes('play.google.com')}
    />
  );
}