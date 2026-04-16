import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Library,
  ScrollText,
} from 'lucide-react';
import Layout from '../components/Layout';
import { Alert, Loading } from '../components/Common';
import { Badge, Button, Card } from '../components/UI';
import { bookAPI } from '../services/api';

const splitChapters = (content = '') => {
  const cleaned = content.trim();
  if (!cleaned) {
    return [];
  }

  const matched = cleaned.split(/\n(?=chapter\s+\d+|part\s+\d+|section\s+\d+)/i).filter(Boolean);
  const chapters = matched.length > 1 ? matched : [cleaned];

  return chapters.map((chapter, index) => {
    const lines = chapter.split('\n').filter(Boolean);
    const heading = lines[0]?.length < 80 ? lines[0] : `Chapter ${index + 1}`;
    const body = lines.slice(1).join('\n') || chapter;
    return {
      id: index + 1,
      title: heading || `Chapter ${index + 1}`,
      body,
    };
  });
};

const splitPages = (text = '', wordsPerPage = 170) => {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return ['No reading content available yet.'];
  }

  const pages = [];
  for (let index = 0; index < words.length; index += wordsPerPage) {
    pages.push(words.slice(index, index + wordsPerPage).join(' '));
  }
  return pages;
};

const BookReader = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedChapter, setSelectedChapter] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await bookAPI.getBookById(id);
        setBook(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Book reader load nahi hua.');
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const chapters = useMemo(() => splitChapters(book?.content || ''), [book?.content]);
  const activeChapter = chapters[selectedChapter] || null;
  const pages = useMemo(
    () => splitPages(activeChapter?.body || book?.content || ''),
    [activeChapter?.body, book?.content]
  );

  useEffect(() => {
    setPageIndex(0);
  }, [selectedChapter, book?.content]);

  if (loading) return <Loading />;

  const hasEmbeddedReader = Boolean(book?.pdfFile || book?.readLink);
  const embeddedSource = book?.pdfFile || book?.readLink || null;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Reader View</p>
            <h1 className="mt-2 text-4xl font-black text-slate-950 dark:text-white">
              {book?.title || 'Book Reader'}
            </h1>
          </div>
          <Button variant="secondary" className="inline-flex items-center gap-2" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} />
            Back
          </Button>
        </div>

        {error && <Alert type="error" message={error} />}

        {book && (
          <section className="grid gap-8 xl:grid-cols-[320px_1fr]">
            <Card className="overflow-hidden border-white/60 bg-white/85 dark:border-slate-700 dark:bg-slate-900/70">
              <div className="overflow-hidden rounded-[26px] bg-gradient-to-br from-orange-300 via-rose-400 to-fuchsia-500">
                {book.coverImage ? (
                  <img src={book.coverImage} alt={book.title} className="aspect-[2/3] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[2/3] items-center justify-center text-white">
                    <Library size={72} />
                  </div>
                )}
              </div>
              <div className="mt-5 space-y-3">
                <Badge variant="default">{book.category?.name || 'Library'}</Badge>
                <p className="text-lg font-semibold text-slate-950 dark:text-white">{book.author}</p>
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {book.description || 'Book description available in reader mode.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {book.pdfFile && (
                    <Badge variant="success" className="gap-1">
                      <FileText size={12} />
                      PDF Ready
                    </Badge>
                  )}
                  {chapters.length > 0 && <Badge variant="warning">{chapters.length} Chapters</Badge>}
                </div>
              </div>
            </Card>

            <div className="space-y-8">
              {hasEmbeddedReader && (
                <Card className="border-white/60 bg-white/85 dark:border-slate-700 dark:bg-slate-900/70">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-slate-500">File Reader</p>
                      <h2 className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">Open the full document</h2>
                    </div>
                    <a
                      href={embeddedSource}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
                    >
                      <ExternalLink size={16} />
                      Open in new tab
                    </a>
                  </div>

                  <div className="mt-6 overflow-hidden rounded-[24px] border border-slate-200 dark:border-slate-700">
                    <iframe src={embeddedSource} title={book.title} className="h-[640px] w-full bg-white" />
                  </div>
                </Card>
              )}

              <Card className="border-white/60 bg-white/85 dark:border-slate-700 dark:bg-slate-900/70">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Chapter Reader</p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">Page-turn reading mode</h2>
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    Page {pageIndex + 1} of {pages.length}
                  </div>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-800/70">
                    <div className="mb-3 flex items-center gap-2">
                      <ScrollText size={18} className="text-orange-500" />
                      <p className="font-semibold text-slate-950 dark:text-white">Chapters</p>
                    </div>
                    <div className="space-y-2">
                      {(chapters.length > 0 ? chapters : [{ id: 1, title: 'Reading Content' }]).map((chapter, index) => (
                        <button
                          key={chapter.id || index}
                          onClick={() => setSelectedChapter(index)}
                          className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                            index === selectedChapter
                              ? 'bg-slate-950 text-white'
                              : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {chapter.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="min-h-[520px] rounded-[28px] border border-slate-200 bg-[linear-gradient(180deg,#fffef8,#fffdfa)] p-8 shadow-inner dark:border-slate-700 dark:bg-slate-950">
                      <div className="mb-5 flex items-center justify-between">
                        <div>
                          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                            {activeChapter?.title || 'Reading Content'}
                          </p>
                          <h3 className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">
                            {book.title}
                          </h3>
                        </div>
                        <BookOpen size={24} className="text-orange-500" />
                      </div>

                      <div className="prose prose-slate max-w-none whitespace-pre-wrap leading-8 dark:prose-invert">
                        {pages[pageIndex]}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Button
                        variant="secondary"
                        className="inline-flex items-center gap-2"
                        disabled={pageIndex === 0}
                        onClick={() => setPageIndex((current) => Math.max(0, current - 1))}
                      >
                        <ChevronLeft size={16} />
                        Previous Page
                      </Button>

                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {chapters.length > 0 ? `Chapter ${selectedChapter + 1}` : 'Single chapter mode'}
                      </div>

                      <Button
                        className="inline-flex items-center gap-2"
                        disabled={pageIndex === pages.length - 1}
                        onClick={() => setPageIndex((current) => Math.min(pages.length - 1, current + 1))}
                      >
                        Next Page
                        <ChevronRight size={16} />
                      </Button>
                    </div>
                  </div>
                </div>

                {!book.content && !hasEmbeddedReader && (
                  <div className="mt-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <BookOpen size={16} />
                    Add Book screen se chapter content, PDF, ya external reader link add kiya ja sakta hai.
                  </div>
                )}
              </Card>
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
};

export default BookReader;
