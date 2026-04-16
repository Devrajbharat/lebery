import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  Languages,
  Library,
  LogIn,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Users,
} from 'lucide-react';
import { bookAPI } from '../services/api';

const coverAccents = [
  'from-orange-400 via-rose-400 to-fuchsia-500',
  'from-cyan-400 via-sky-500 to-blue-600',
  'from-emerald-400 via-teal-500 to-cyan-600',
  'from-amber-300 via-orange-400 to-red-500',
];

const PublicBookCard = ({ book, accent }) => (
  <div className="group overflow-hidden rounded-[28px] border border-white/70 bg-white/80 shadow-lg shadow-slate-200/70 backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
    <div className={`relative h-72 overflow-hidden bg-gradient-to-br ${accent}`}>
      {book.coverImage ? (
        <img
          src={book.coverImage}
          alt={book.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-7xl text-white/90">
          <BookOpen size={72} />
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/70 to-transparent" />
    </div>
    <div className="space-y-3 p-5">
      <div className="inline-flex rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white">
        {book.category?.name || 'Featured'}
      </div>
      <h3 className="line-clamp-2 text-xl font-semibold text-slate-900">{book.title}</h3>
      <p className="text-sm text-slate-600">by {book.author}</p>
    </div>
  </div>
);

const categoryIllustrations = [
  {
    title: 'Student Learning',
    copy: 'Course books, exam prep, and readable discoveries for daily study.',
    icon: GraduationCap,
    color: 'from-sky-400 to-blue-600',
  },
  {
    title: 'Research & Reference',
    copy: 'Serious reading space for teachers, reports, and knowledge building.',
    icon: ShieldCheck,
    color: 'from-emerald-400 to-teal-600',
  },
  {
    title: 'Regional & Language Access',
    copy: 'A library experience that can grow across languages and audiences.',
    icon: Languages,
    color: 'from-amber-300 to-orange-500',
  },
  {
    title: 'Community Collection',
    copy: 'Teachers can keep adding fresh titles, covers, and featured shelves.',
    icon: Users,
    color: 'from-fuchsia-400 to-rose-500',
  },
];

const Home = () => {
  const [popularBooks, setPopularBooks] = useState([]);
  const [recentBooks, setRecentBooks] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadBooks = async () => {
      try {
        const [popularResponse, recentResponse] = await Promise.all([
          bookAPI.getPopularBooks(),
          bookAPI.getRecentBooks(),
        ]);
        setPopularBooks(popularResponse.data || []);
        setRecentBooks(recentResponse.data || []);
      } catch (error) {
        console.error('Failed to load home books', error);
      }
    };

    loadBooks();
  }, []);

  const showcaseBooks = useMemo(() => {
    const merged = [...popularBooks, ...recentBooks];
    const uniqueMap = new Map();

    merged.forEach((book) => {
      if (book?._id && !uniqueMap.has(book._id)) {
        uniqueMap.set(book._id, book);
      }
    });

    return [...uniqueMap.values()];
  }, [popularBooks, recentBooks]);

  const filteredBooks = useMemo(() => {
    if (!search.trim()) {
      return showcaseBooks.slice(0, 8);
    }

    const normalized = search.toLowerCase();
    return showcaseBooks
      .filter(
        (book) =>
          book.title?.toLowerCase().includes(normalized) ||
          book.author?.toLowerCase().includes(normalized) ||
          book.category?.name?.toLowerCase().includes(normalized)
      )
      .slice(0, 8);
  }, [search, showcaseBooks]);

  const stats = [
    { label: 'Featured Shelf', value: showcaseBooks.length || '0' },
    { label: 'Teacher Upload Ready', value: 'On' },
    { label: 'Library Experience', value: 'Visual' },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dff7f1,transparent_20%),radial-gradient(circle_at_bottom_left,#ffdca8,transparent_22%),linear-gradient(180deg,#eff8f1_0%,#f6fbff_44%,#ffffff_100%)] text-slate-900">
      <div className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/20 bg-white/10">
              <Library size={22} />
            </div>
            <div>
              <p className="text-2xl font-black tracking-tight">Lebery</p>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-300">
                Digital Library Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-100 md:inline-flex">
              <Sparkles size={14} />
              Books, features, and login entry
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5"
            >
              <LogIn size={16} />
              Log in
            </Link>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 pb-16 lg:px-10">
        <section className="grid gap-8 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm">
                <ShieldCheck size={16} />
                First page opens as a library portal
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                <UploadCloud size={16} />
                Teacher catalog ready
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="max-w-4xl font-serif text-5xl font-black leading-tight text-slate-950 md:text-6xl">
                One library homepage for students, teachers, and readers.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600">
                NDLI-inspired structure ke hisab se yeh first page ab direct login wall nahi hai. Pehle books, categories, library features, and reading experience dikhega, phir user login karega.
              </p>
            </div>

            <div className="overflow-hidden rounded-[30px] border border-white/80 bg-white/90 shadow-2xl shadow-slate-200/70">
              <div className="grid md:grid-cols-[220px_1fr_150px]">
                <div className="flex items-center justify-center gap-2 bg-emerald-700 px-5 py-4 text-white">
                  <Languages size={18} />
                  <span className="font-semibold">English</span>
                </div>
                <div className="flex items-center bg-white px-4">
                  <Search size={20} className="text-slate-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search visible books, covers, and categories..."
                    className="w-full border-0 bg-transparent px-3 py-4 text-slate-800 outline-none"
                  />
                </div>
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 bg-emerald-700 px-5 py-4 text-lg font-semibold text-white transition hover:bg-emerald-800"
                >
                  <Search size={18} />
                  Search
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {stats.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[24px] border border-white/80 bg-white/80 p-5 shadow-lg shadow-slate-200/70"
                >
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{item.label}</p>
                  <p className="mt-3 text-3xl font-black text-slate-950">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-2 top-16 h-48 w-48 rounded-full bg-orange-300/30 blur-3xl" />
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-emerald-300/30 blur-3xl" />
            <div className="absolute bottom-10 left-10 h-40 w-40 rounded-full bg-sky-300/25 blur-3xl" />

            <div className="relative rounded-[36px] border border-white/80 bg-white/70 p-6 shadow-2xl shadow-slate-200/70 backdrop-blur">
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredBooks.slice(0, 4).map((book, index) => (
                  <PublicBookCard
                    key={book._id}
                    book={book}
                    accent={coverAccents[index % coverAccents.length]}
                  />
                ))}
                {filteredBooks.length === 0 && (
                  <div className="col-span-full rounded-[28px] border border-dashed border-slate-300 bg-white/70 p-10 text-center text-slate-600">
                    Search results empty. Teacher sample books import karega to yahan aur covers dikhne lagenge.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.32em] text-slate-500">
              Library Features
            </p>
            <h2 className="mt-3 text-4xl font-black text-slate-950">
              A first page that feels like a real digital library
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {categoryIllustrations.map(({ title, copy, icon: Icon, color }) => (
              <div
                key={title}
                className="overflow-hidden rounded-[28px] border border-white/80 bg-white/85 shadow-lg shadow-slate-200/70"
              >
                <div className={`flex h-44 items-end bg-gradient-to-br ${color} p-6`}>
                  <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/20 text-white backdrop-blur">
                    <Icon size={30} />
                  </div>
                </div>
                <div className="space-y-3 p-6">
                  <h3 className="text-2xl font-bold text-slate-950">{title}</h3>
                  <p className="text-sm leading-7 text-slate-600">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-[34px] border border-white/80 bg-slate-950 px-6 py-10 text-white shadow-2xl shadow-slate-300/30 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.34em] text-orange-200">Explore the shelf</p>
              <h2 className="mt-3 text-4xl font-black">Visible covers before login, full access after login</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
                Bilkul screenshot wali spirit mein pehle browsing feel, then action. User ko pehle library ka scale aur style dikhna chahiye, login uske baad.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-4 text-base font-semibold text-white transition hover:-translate-y-0.5"
              >
                <LogIn size={18} />
                Open Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-4 text-base font-semibold text-white transition hover:bg-white/15"
              >
                <BookOpen size={18} />
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;
