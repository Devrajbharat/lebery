import React, { useEffect, useState } from 'react';
import { AlertCircle, BookOpen, Library, Sparkles, TrendingUp, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Alert, Loading } from '../components/Common';
import { Badge, Button, Card } from '../components/UI';
import { dashboardAPI } from '../services/api';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await dashboardAPI.getTeacherDashboard();
        setData(response.data);
      } catch (err) {
        setError('Teacher dashboard load nahi hua.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <Loading />;

  const stats = [
    { label: 'Total Books', value: data?.totalBooks || 0, icon: Library, style: 'from-orange-400 via-rose-500 to-fuchsia-600' },
    { label: 'Issued', value: data?.issuedBooksCount || 0, icon: TrendingUp, style: 'from-emerald-400 via-teal-500 to-cyan-600' },
    { label: 'Students', value: data?.totalStudents || 0, icon: Users, style: 'from-cyan-400 via-sky-500 to-blue-600' },
    { label: 'Pending Requests', value: data?.pendingIssueRequests || 0, icon: AlertCircle, style: 'from-amber-300 via-orange-400 to-red-500' },
    { label: 'Unpaid Fines', value: `₹${data?.totalUnpaidFines || 0}`, icon: BookOpen, style: 'from-violet-400 via-purple-500 to-indigo-600' },
  ];

  return (
    <Layout>
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="grid gap-6 rounded-[34px] border border-white/60 bg-white/80 p-6 shadow-2xl shadow-slate-200/70 backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-white">
              <Sparkles size={14} />
              Teacher Dashboard
            </div>
            <h1 className="mt-4 text-4xl font-black text-slate-950 dark:text-white">Control the library with more energy</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              Inventory, requests, students, and fines are surfaced in a clearer and more colorful control panel. You can also jump straight into building the catalog.
            </p>
          </div>
          <Card className="border-white/60 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white shadow-slate-900/30">
            <p className="text-xs uppercase tracking-[0.28em] text-orange-200">Quick Actions</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button onClick={() => navigate('/books/new')}>Add Book</Button>
              <Button variant="secondary" onClick={() => navigate('/books')}>
                Manage Catalog
              </Button>
            </div>
          </Card>
        </section>

        {error && <Alert type="error" message={error} />}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-5">
          {stats.map(({ label, value, icon: Icon, style }) => (
            <div key={label} className={`rounded-[28px] bg-gradient-to-br ${style} p-[1px] shadow-xl`}>
              <div className="rounded-[27px] bg-white/90 p-6 dark:bg-slate-900/90">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="mt-3 text-3xl font-black text-slate-950 dark:text-white">{value}</p>
                  </div>
                  <div className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${style} text-white shadow-lg`}>
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Card className="border-white/60 bg-white/80 dark:border-slate-700 dark:bg-slate-900/70">
          <div className="mb-5 flex items-center gap-3">
            <AlertCircle className="text-rose-500" size={24} />
            <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Overdue Books</h2>
          </div>
          {data?.overdueBooks?.length > 0 ? (
            <div className="space-y-4">
              {data.overdueBooks.map((book) => (
                <div
                  key={book._id}
                  className="flex flex-col gap-4 rounded-[24px] border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-700 dark:bg-slate-800/80 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-950 dark:text-white">{book.book.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{book.student.name}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      Due: {new Date(book.dueDate).toLocaleDateString()}
                    </span>
                    <Badge variant="danger">₹{book.fine}</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 dark:text-slate-300">No overdue books right now.</p>
          )}
        </Card>

        <Card className="border-white/60 bg-white/80 dark:border-slate-700 dark:bg-slate-900/70">
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Recent Requests</h2>
          {data?.recentRequests?.length > 0 ? (
            <div className="mt-6 space-y-4">
              {data.recentRequests.map((request) => (
                <div
                  key={request._id}
                  className="flex flex-col gap-4 rounded-[24px] border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-700 dark:bg-slate-800/80 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-950 dark:text-white">{request.book.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">Requested by {request.student.name}</p>
                  </div>
                  <Badge
                    variant={
                      request.status === 'pending'
                        ? 'warning'
                        : request.status === 'approved'
                        ? 'success'
                        : 'danger'
                    }
                  >
                    {request.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-slate-600 dark:text-slate-300">No recent requests yet.</p>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default TeacherDashboard;
