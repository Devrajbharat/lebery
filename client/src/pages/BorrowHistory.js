import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, Button, Badge } from '../components/UI';
import { Alert, Loading, EmptyState } from '../components/Common';
import { dashboardAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Package } from 'lucide-react';

const BorrowHistory = () => {
  const { isDark } = useTheme();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchHistory();
  }, [page]);

  const fetchHistory = async () => {
    try {
      const response = await dashboardAPI.getBorrowHistory({ page, limit: 10 });
      setHistory(response.data.history);
      setTotalPages(response.data.pagination.pages);
    } catch (err) {
      setError('Failed to load borrow history');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Borrow History</h1>

        {error && <Alert type="error" message={error} />}

        {history.length > 0 ? (
          <>
            <div className="space-y-4 mb-8">
              {history.map((record) => (
                <Card key={record._id}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">
                        {record.book.title}
                      </h3>
                      <p
                        className={`text-sm ${
                          isDark ? 'text-gray-400' : 'text-gray-600'
                        } mb-4`}
                      >
                        by {record.book.author}
                      </p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                            Issued
                          </p>
                          <p className="font-semibold">
                            {new Date(record.issuedDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                            Due Date
                          </p>
                          <p className="font-semibold">
                            {new Date(record.dueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                            Returned
                          </p>
                          <p className="font-semibold">
                            {new Date(record.returnedDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                            Duration
                          </p>
                          <p className="font-semibold">
                            {Math.ceil(
                              (new Date(record.returnedDate) -
                                new Date(record.issuedDate)) /
                                (1000 * 60 * 60 * 24)
                            )}{' '}
                            days
                          </p>
                        </div>
                      </div>
                    </div>

                    <Badge variant="success">Returned</Badge>
                  </div>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  variant="secondary"
                >
                  Previous
                </Button>
                <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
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
            )}
          </>
        ) : (
          <EmptyState
            icon={Package}
            title="No borrow history"
            message="You haven't borrowed any books yet"
          />
        )}
      </div>
    </Layout>
  );
};

export default BorrowHistory;
