// label = jo user ko dikhta hai, subject = Google Books ka category name
export const GENRES = [
  { label: 'Fantasy', subject: 'fantasy', icon: 'sparkles-outline' },
  { label: 'Science Fiction', subject: 'science fiction', icon: 'planet-outline' },
  { label: 'Romance', subject: 'romance', icon: 'heart-outline' },
  { label: 'Mystery', subject: 'mystery', icon: 'search-outline' },
  { label: 'Thriller', subject: 'thriller', icon: 'flash-outline' },
  { label: 'Horror', subject: 'horror', icon: 'skull-outline' },
  { label: 'Historical Fiction', subject: 'historical fiction', icon: 'hourglass-outline' },
  { label: 'Classics', subject: 'classics', icon: 'library-outline' },
  { label: 'Young Adult', subject: 'young adult fiction', icon: 'happy-outline' },
  { label: 'Biography', subject: 'biography', icon: 'person-outline' },
  { label: 'Self-Help', subject: 'self-help', icon: 'bulb-outline' },
  { label: 'Business', subject: 'business', icon: 'briefcase-outline' },
  { label: 'Psychology', subject: 'psychology', icon: 'body-outline' },
  { label: 'Philosophy', subject: 'philosophy', icon: 'infinite-outline' },
  { label: 'Technology', subject: 'technology', icon: 'hardware-chip-outline' },
  { label: 'Poetry', subject: 'poetry', icon: 'pencil-outline' },
  { label: 'Comics', subject: 'comics & graphic novels', icon: 'images-outline' },
  { label: 'Religion', subject: 'religion', icon: 'moon-outline' },
  { label: 'Cooking', subject: 'cooking', icon: 'restaurant-outline' },
  { label: 'Travel', subject: 'travel', icon: 'airplane-outline' },
];

export const INTEREST_SUGGESTIONS = [
  'artificial intelligence', 'space', 'friendship', 'war', 'entrepreneurship',
  'mythology', 'detective', 'coming of age', 'productivity', 'islamic history',
  'time travel', 'leadership',
];

export const LIST_KEYS = [
  { key: 'want', label: 'Want to Read', icon: 'bookmark-outline' },
  { key: 'reading', label: 'Reading', icon: 'book-outline' },
  { key: 'finished', label: 'Finished', icon: 'checkmark-done-outline' },
];

export const subjectFor = (label) =>
  (GENRES.find((g) => g.label === label) || { subject: label.toLowerCase() }).subject;
