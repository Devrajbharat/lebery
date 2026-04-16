import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock3, Flame, RotateCcw, Sparkles, Wallet } from 'lucide-react';
import Layout from '../components/Layout';
import { Alert, Loading, Toast } from '../components/Common';
import { Badge, Button, Card } from '../components/UI';
import { dashboardAPI, requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showToast, setShowToast] = useState(false);

  const fetchDashboard = async () => {
    try {
      const response = await dashboardAPI.getStudentDashboard();
      setData(response.data);
    } catch (err) {
      setError('Student dashboard load nahi hua.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleReturnBook = async (issuedBookId) => {
    try {
      await requestAPI.studentReturnBook(issuedBookId);
      setSuccess('Book successfully return ho gayi.');
      setShowToast(true);
      setError('');
      fetchDashboard();
      setTimeout(() => setShowToast(false), 2600);
    } catch (err) {
      setError(err.response?.data?.message || 'Book return nahi ho saki.');
    }
  };

  if (loading) return <Loading />;

  const stats = [
    {
      label: 'Issued Books',
      value: data?.issuedBooks?.length || 0,
      icon: BookOpen,
      style: 'from-orange-400 via-rose-500 to-fuchsia-600',
    },
    {
      label: 'Pending Fine',
      value: `₹${data?.totalFine || 0}`,
      icon: Wallet,
      style: 'from-amber-300 via-orange-400 to-red-500',
    },
    {
      label: 'Pending Requests',
      value: data?.pendingRequests || 0,
      icon: Clock3,
      style: 'from-cyan-400 via-sky-500 to-blue-600',
    },
    {
      label: 'Borrow History',
      value: data?.borrowHistory?.length || 0,
      icon: Flame,
      style: 'from-emerald-400 via-teal-500 to-cyan-600',
    },
  ];

  return (
    <Layout>
      <Toast
        show={showToast}
        type="success"
        title="Book Returned"
        message="Return successful. Library stock and student history update ho gaye."
      />
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="grid gap-6 rounded-[34px] border border-white/60 bg-white/80 p-6 shadow-2xl shadow-slate-200/70 backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-white">
              <Sparkles size={14} />
              Student Dashboard
            </div>
            <h1 className="mt-4 text-4xl font-black text-slate-950 dark:text-white">
              Welcome back, {user?.name?.split(' ')[0] || 'Reader'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              A cleaner overview of your reading activity, pending requests, current issues, and recent history.
            </p>
          </div>
          <Card className="border-white/60 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white shadow-slate-900/30">
            <p className="text-xs uppercase tracking-[0.28em] text-orange-200">Quick Insight</p>
            <h2 className="mt-4 text-2xl font-bold">Your library pace</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {data?.issuedBooks?.length
                ? `You currently have ${data.issuedBooks.length} active book(s). Now you can open them for reading or return them directly from your dashboard.`
                : 'No books issued right now. Explore the colorful catalog and request your next book.'}
            </p>
          </Card>
        </section>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, style }) => (
            <div key={label} className={`rounded-[28px] bg-gradient-to-br ${style} p-[1px] shadow-xl`}>
              <div className="rounded-[27px] bg-white/90 p-6 dark:bg-slate-900/90">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="mt-3 text-3xl font-black text-slate-950 dark:text-white">{value}</p>
                  </div>
                  <div className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${style} text-white shadow-lg`}>
                    <Icon size={26} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Card className="border-white/60 bg-white/80 dark:border-slate-700 dark:bg-slate-900/70">
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Currently Issued Books</h2>
          {data?.issuedBooks?.length > 0 ? (
            <div className="mt-6 space-y-4">
              {data.issuedBooks.map((issue) => {
                const overdue = new Date() > new Date(issue.dueDate);
                return (
                  <div
                    key={issue._id}
                    className="flex flex-col gap-4 rounded-[24px] border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-700 dark:bg-slate-800/80"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-950 dark:text-white">{issue.book.title}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">by {issue.book.author}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm text-slate-600 dark:text-slate-300">
                          Due: {new Date(issue.dueDate).toLocaleDateString()}
                        </span>
                        {issue.fine > 0 && <Badge variant="danger">₹{issue.fine} Fine</Badge>}
                        <Badge variant={overdue ? 'danger' : 'success'}>
                          {overdue ? 'Overdue' : 'Active'}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="secondary"
                        className="inline-flex items-center gap-2"
                        onClick={() => navigate(`/books/${issue.book._id}/read`)}
                      >
                        <BookOpen size={16} />
                        Read Book
                      </Button>
                      <Button
                        variant="danger"
                        className="inline-flex items-center gap-2"
                        onClick={() => handleReturnBook(issue._id)}
                      >
                        <RotateCcw size={16} />
                        Return Book
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 text-slate-600 dark:text-slate-300">No books currently issued.</p>
          )}
        </Card>

        <Card className="border-white/60 bg-white/80 dark:border-slate-700 dark:bg-slate-900/70">
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Recent Borrow History</h2>
          {data?.borrowHistory?.length > 0 ? (
            <div className="mt-6 grid gap-3">
              {data.borrowHistory.slice(0, 6).map((history) => (
                <div
                  key={history._id}
                  className="rounded-[22px] border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-800/80"
                >
                  <p className="font-semibold text-slate-950 dark:text-white">{history.book.title}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Returned on {new Date(history.returnedDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-slate-600 dark:text-slate-300">No borrow history yet.</p>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default StudentDashboard;
