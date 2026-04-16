import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Sparkles } from 'lucide-react';
import Layout from '../components/Layout';
import BookCard from '../components/BookCard';
import { Alert, EmptyState, Loading } from '../components/Common';
import { Button, Card, Input, Select } from '../components/UI';
import { useTheme } from '../context/ThemeContext';
import { useIsTeacher } from '../hooks/useRole';
import { bookAPI, categoryAPI, requestAPI } from '../services/api';

const Books = () => {
  const { isDark } = useTheme();
  const isTeacher = useIsTeacher();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getCategories();
      setCategories(response.data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await bookAPI.getBooks({
        search,
        category: selectedCategory,
        page,
        limit: 12,
      });
      setBooks(response.data.books || []);
      setTotalPages(response.data.pagination?.pages || 1);
    } catch (err) {
      setError('Books load nahi ho paayi.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, page]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleIssueRequest = async (bookId) => {
    try {
      await requestAPI.createIssueRequest({ bookId });
      setSuccess('Issue request successfully submit ho gayi.');
      fetchBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Issue request submit nahi hui.');
    }
  };

  const handleReservation = async (bookId) => {
    try {
      await requestAPI.createReservation({ bookId });
      setSuccess('Reservation successfully create ho gayi.');
      fetchBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Reservation create nahi hui.');
    }
  };

  const handleReadBook = (bookId) => {
    navigate(`/books/${bookId}/read`);
  };

  const handleImportSamples = async () => {
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await bookAPI.importSampleBooks(100);
      setSuccess(`${response.data.message}. Total books: ${response.data.totalBooks}.`);
      await Promise.all([fetchCategories(), fetchBooks()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Sample collection import nahi ho saki.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && books.length === 0) return <Loading />;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="grid gap-6 rounded-[34px] border border-white/60 bg-white/80 p-6 shadow-2xl shadow-slate-200/70 backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-white">
              <Sparkles size={14} />
              Library Catalog
            </div>
            <h1 className="mt-4 text-4xl font-black text-slate-950 dark:text-white">
              {isTeacher ? 'Manage a richer book collection' : 'Discover your next read'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              Bright covers, smart search, and a cleaner browsing flow. Teachers can add books manually or import a 100-title sample collection to make the library feel alive instantly.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-3 lg:justify-end">
            {isTeacher && (
              <>
                <Button onClick={() => navigate('/books/new')} className="inline-flex items-center gap-2">
                  <Plus size={18} />
                  Add Book
                </Button>
                <Button variant="secondary" onClick={handleImportSamples} disabled={actionLoading}>
                  {actionLoading ? 'Importing...' : 'Import 100 Sample Books'}
                </Button>
              </>
            )}
          </div>
        </section>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        <Card className="border-white/60 bg-white/80 dark:border-slate-700 dark:bg-slate-900/70">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <Input
                type="text"
                placeholder="Search by title, author, description..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-11"
              />
            </div>

            <Select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Button onClick={fetchBooks} variant="secondary">
              Refresh Results
            </Button>
          </div>
        </Card>

        {books.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
              {books.map((book) => (
                <BookCard
                  key={book._id}
                  book={book}
                  onIssueClick={handleIssueRequest}
                  onReservationClick={handleReservation}
                  onReadClick={handleReadBook}
                  isTeacher={isTeacher}
                />
              ))}
            </div>

            <div className="flex items-center justify-center gap-3">
              <Button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                variant="secondary"
              >
                Previous
              </Button>
              <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                Page {page} of {totalPages}
              </span>
              <Button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                variant="secondary"
              >
                Next
              </Button>
            </div>
          </>
        ) : (
          <EmptyState
            icon={Search}
            title="No books found"
            message={
              isTeacher
                ? 'Search filter change karo ya sample import button use karke catalog bhar do.'
                : 'Abhi library shelf empty hai. Teacher sample books import karega to covers yahan dikhne lagenge.'
            }
            action={
              isTeacher ? (
                <Button onClick={handleImportSamples} disabled={actionLoading}>
                  {actionLoading ? 'Importing...' : 'Import Sample Collection'}
                </Button>
              ) : null
            }
          />
        )}
      </div>
    </Layout>
  );
};

export default Books;
