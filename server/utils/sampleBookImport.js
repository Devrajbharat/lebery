const https = require('https');

const SUBJECTS = [
  { subject: 'love', category: 'Romance' },
  { subject: 'fantasy', category: 'Fantasy' },
  { subject: 'mystery', category: 'Mystery' },
  { subject: 'history', category: 'History' },
  { subject: 'science', category: 'Science' },
  { subject: 'technology', category: 'Technology' },
  { subject: 'biography', category: 'Biography' },
  { subject: 'business', category: 'Business' },
  { subject: 'poetry', category: 'Poetry' },
  { subject: 'adventure', category: 'Adventure' },
];

const COLOR_PALETTE = ['#ff7a59', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#8338ec'];

const fallbackSeeds = [
  ['The Midnight Library', 'Matt Haig', 'Fiction'],
  ['Atomic Habits', 'James Clear', 'Business'],
  ['The Alchemist', 'Paulo Coelho', 'Adventure'],
  ['Sapiens', 'Yuval Noah Harari', 'History'],
  ['Dune', 'Frank Herbert', 'Science'],
  ['Pride and Prejudice', 'Jane Austen', 'Romance'],
  ['The Hobbit', 'J.R.R. Tolkien', 'Fantasy'],
  ['The Silent Patient', 'Alex Michaelides', 'Mystery'],
  ['Ikigai', 'Hector Garcia', 'Self Growth'],
  ['Steve Jobs', 'Walter Isaacson', 'Biography'],
  ['The Odyssey', 'Homer', 'Classics'],
  ['Rich Dad Poor Dad', 'Robert Kiyosaki', 'Business'],
  ['A Brief History of Time', 'Stephen Hawking', 'Science'],
  ['To Kill a Mockingbird', 'Harper Lee', 'Fiction'],
  ['The Great Gatsby', 'F. Scott Fitzgerald', 'Classics'],
  ['Think and Grow Rich', 'Napoleon Hill', 'Business'],
  ['Wings of Fire', 'A.P.J. Abdul Kalam', 'Biography'],
  ['Sherlock Holmes', 'Arthur Conan Doyle', 'Mystery'],
  ['The Book Thief', 'Markus Zusak', 'History'],
  ['Malgudi Days', 'R.K. Narayan', 'Fiction'],
];

const fetchJson = (url) =>
  new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'Library-App-Sample-Importer/1.0' } }, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`Open Library request failed with status ${res.statusCode}`));
          res.resume();
          return;
        }

        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          try {
            resolve(JSON.parse(raw));
          } catch (error) {
            reject(error);
          }
        });
      })
      .on('error', reject);
  });

const titleCase = (value) =>
  value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const buildCoverPlaceholder = (title, author, color) => {
  const initials = title
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${color}" />
          <stop offset="100%" stop-color="#101828" />
        </linearGradient>
      </defs>
      <rect width="600" height="900" rx="42" fill="url(#g)" />
      <circle cx="470" cy="150" r="95" fill="rgba(255,255,255,0.12)" />
      <circle cx="120" cy="780" r="120" fill="rgba(255,255,255,0.08)" />
      <text x="60" y="130" fill="white" font-size="44" font-family="Georgia, serif" opacity="0.8">Library Edition</text>
      <text x="60" y="370" fill="white" font-size="78" font-weight="700" font-family="Arial, sans-serif">${initials}</text>
      <foreignObject x="60" y="420" width="480" height="220">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family: Arial, sans-serif; color: white; font-size: 42px; font-weight: 700; line-height: 1.2;">
          ${title}
        </div>
      </foreignObject>
      <text x="60" y="760" fill="white" font-size="34" font-family="Arial, sans-serif" opacity="0.85">${author}</text>
    </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const buildFallbackBooks = (limit = 100) => {
  const books = [];

  for (let index = 0; index < limit; index += 1) {
    const [title, author, category] = fallbackSeeds[index % fallbackSeeds.length];
    const editionNumber = Math.floor(index / fallbackSeeds.length) + 1;
    const color = COLOR_PALETTE[index % COLOR_PALETTE.length];

    books.push({
      title: editionNumber === 1 ? title : `${title} Edition ${editionNumber}`,
      author,
      isbn: `SAMPLE-${String(index + 1).padStart(4, '0')}`,
      categoryName: category,
      description: `${title} by ${author}. Added as a colorful sample catalog entry for browsing, testing, and dashboard previews.`,
      content: `${title} is available here as a sample reading experience for your digital library. This reader text is intentionally lightweight so students can open a book, scroll content, and test the return and reading workflow. Chapter 1 introduces the main ideas around ${category.toLowerCase()}, while the following sections would normally continue into full book content in a production setup.`,
      readLink: null,
      pdfFile: null,
      quantity: 2 + (index % 5),
      coverImage: buildCoverPlaceholder(title, author, color),
      sourceLabel: 'Sample Library Collection',
    });
  }

  return books;
};

const normalizeOpenLibraryWork = (work, categoryName, index) => {
  const title = work.title || 'Untitled Book';
  const author = work.authors?.map((item) => item.name).filter(Boolean).join(', ') || 'Open Library Author';
  const coverImage = work.cover_id
    ? `https://covers.openlibrary.org/b/id/${work.cover_id}-L.jpg`
    : buildCoverPlaceholder(title, author, COLOR_PALETTE[index % COLOR_PALETTE.length]);
  const workKey = String(work.key || `${categoryName}-${index}`).replace(/[^a-z0-9]/gi, '').toUpperCase();
  const publishYear = work.first_publish_year ? ` First published in ${work.first_publish_year}.` : '';

  return {
    title,
    author,
    isbn: `OL-${workKey}-${index}`,
    categoryName,
    description: `${title} by ${author}. Imported from Open Library subject collections for sample browsing.${publishYear}`,
    content: `${title} is shown in this library reader as a preview-friendly sample entry inspired by open collections. Use this page to test reading flow, scrolling content, and student actions before plugging in complete digital assets.${publishYear}`,
    readLink: null,
    pdfFile: null,
    quantity: 3 + (index % 4),
    coverImage,
    sourceLabel: 'Open Library',
  };
};

const fetchOpenLibrarySamples = async (limit = 100) => {
  const results = [];
  const seen = new Set();

  for (let index = 0; index < SUBJECTS.length; index += 1) {
    const { subject, category } = SUBJECTS[index];
    const data = await fetchJson(`https://openlibrary.org/subjects/${encodeURIComponent(subject)}.json?limit=16`);
    const works = Array.isArray(data.works) ? data.works : [];

    for (const work of works) {
      const key = `${(work.title || '').toLowerCase()}::${(work.authors?.[0]?.name || '').toLowerCase()}`;
      if (!work.title || seen.has(key)) {
        continue;
      }

      seen.add(key);
      results.push(normalizeOpenLibraryWork(work, category || titleCase(subject), results.length + 1));
      if (results.length >= limit) {
        return results;
      }
    }
  }

  return results;
};

const getSampleBooks = async (limit = 100) => {
  try {
    const imported = await fetchOpenLibrarySamples(limit);
    if (imported.length >= Math.min(limit, 40)) {
      return imported.slice(0, limit);
    }
  } catch (error) {
    console.error('Open Library sample import fallback:', error.message);
  }

  return buildFallbackBooks(limit);
};

module.exports = { getSampleBooks, buildFallbackBooks, SUBJECTS };
