import { GOOGLE_BOOKS_API_KEY } from '../config';
import { subjectFor } from '../constants';

const BASE = 'https://www.googleapis.com/books/v1/volumes';

const withKey = (url) =>
  GOOGLE_BOOKS_API_KEY ? `${url}${url.includes('?') ? '&' : '?'}key=${GOOGLE_BOOKS_API_KEY}` : url;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Chhota memory cache: same request dobara na bhejni pade
const cache = new Map();
const CACHE_MS = 10 * 60 * 1000;

async function request(url) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.time < CACHE_MS) return hit.data;

  let lastStatus = 0;
  // 429 ya 503 aaye to ruk-ruk kar dobara try karta hai
  for (let attempt = 0; attempt < 4; attempt++) {
    let res;
    try {
      res = await fetch(withKey(url));
    } catch (e) {
      throw new Error('Internet connection check karo aur dobara try karo.');
    }
    if (res.ok) {
      const data = await res.json();
      cache.set(url, { time: Date.now(), data });
      return data;
    }
    lastStatus = res.status;
    if (res.status === 429 || res.status === 503) {
      await sleep(900 * Math.pow(2, attempt));
      continue;
    }
    break;
  }
  if (lastStatus === 429) {
    throw new Error('Google Books ne temporarily rok diya (too many requests). Thodi der baad try karo.');
  }
  throw new Error(`Google Books error (${lastStatus}). Dobara try karo.`);
}

export function cleanHtml(text = '') {
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

const secure = (url) => (url ? url.replace('http://', 'https://').replace('&edge=curl', '') : null);

export function normalize(item, tag) {
  const v = item.volumeInfo || {};
  const links = v.imageLinks || {};
  const access = item.accessInfo || {};
  const sale = item.saleInfo || {};
  return {
    id: item.id,
    title: v.title || 'Untitled',
    author: (v.authors && v.authors.length ? v.authors.join(', ') : 'Unknown author'),
    cover: secure(links.thumbnail || links.smallThumbnail),
    rating: typeof v.averageRating === 'number' ? v.averageRating : null,
    ratingsCount: v.ratingsCount || 0,
    categories: v.categories || [],
    description: cleanHtml(v.description || ''),
    pageCount: v.pageCount || null,
    publishedDate: v.publishedDate || null,
    publisher: v.publisher || null,
    infoLink: v.infoLink || v.previewLink || null,
    viewability: access.viewability || 'NO_PAGES',
    pdfLink: secure(access.pdf?.downloadLink),
    epubLink: secure(access.epub?.downloadLink),
    buyLink: secure(sale.buyLink),
    tag: tag || null,
  };
}

async function fetchList(q, { max = 15, startIndex = 0, tag } = {}) {
  const url =
    `${BASE}?q=${encodeURIComponent(q)}&maxResults=${max}&startIndex=${startIndex}` +
    `&printType=books&langRestrict=en&orderBy=relevance`;
  const data = await request(url);
  return (data.items || []).map((i) => normalize(i, tag));
}

export async function searchBooks(query, mode = 'all') {
  const q = query.trim();
  if (!q) return [];
  const prefix = mode === 'title' ? 'intitle:' : mode === 'author' ? 'inauthor:' : '';
  const term = prefix && q.includes(' ') ? `${prefix}"${q}"` : `${prefix}${q}`;
  return fetchList(term, { max: 25 });
}

export async function getBook(id) {
  const data = await request(`${BASE}/${id}`);
  return normalize(data);
}

export async function getRecommendations({
  genres = [],
  interests = [],
  favourites = [],
  exclude = new Set(),
  fresh = false,
}) {
  const jobs = [];
  genres.slice(0, 4).forEach((g) => {
    const s = subjectFor(g);
    jobs.push({ tag: g, q: s.includes(' ') ? `subject:"${s}"` : `subject:${s}` });
  });
  interests.slice(0, 2).forEach((i) => jobs.push({ tag: i, q: i }));

  const lastFav = favourites[0];
  if (lastFav && lastFav.author && lastFav.author !== 'Unknown author') {
    const first = lastFav.author.split(',')[0].trim();
    jobs.push({ tag: `More by ${first}`, q: `inauthor:"${first}"` });
  }
  if (!jobs.length) return [];

  const startIndex = fresh ? Math.floor(Math.random() * 25) : 0;
  const settled = [];
  for (let i = 0; i < jobs.length; i += 2) {
    const batch = jobs.slice(i, i + 2);
    const res = await Promise.allSettled(
      batch.map((j) => fetchList(j.q, { max: 12, startIndex, tag: j.tag }))
    );
    settled.push(...res);
    if (i + 2 < jobs.length) await sleep(250);
  }

  const lists = settled.filter((s) => s.status === 'fulfilled').map((s) => s.value);
  if (!lists.length) {
    const firstErr = settled.find((s) => s.status === 'rejected');
    throw firstErr ? firstErr.reason : new Error('Recommendations load nahi ho saki.');
  }

  const seen = new Set();
  const out = [];
  const maxLen = Math.max(...lists.map((l) => l.length));
  for (let i = 0; i < maxLen; i++) {
    for (const list of lists) {
      const b = list[i];
      if (!b || seen.has(b.id) || exclude.has(b.id)) continue;
      seen.add(b.id);
      out.push(b);
    }
  }
  return out;
}