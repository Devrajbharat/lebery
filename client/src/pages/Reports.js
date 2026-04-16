import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, Button, Select } from '../components/UI';
import { Alert, Loading } from '../components/Common';
import { dashboardAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { BarChart3 } from 'lucide-react';

const Reports = () => {
  const { isDark } = useTheme();
  const [reportType, setReportType] = useState('overdue');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchReport();
  }, [reportType, page]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let response;
      if (reportType === 'overdue') {
        response = await dashboardAPI.getOverdueReport({ page, limit: 20 });
        setData(response.data.overdueBooks);
      } else if (reportType === 'issued') {
        response = await dashboardAPI.getIssuedBooksReport({ page, limit: 20 });
        setData(response.data.issuedBooks);
      }
      setTotalPages(response.data.pagination.pages);
    } catch (err) {
      setError('Failed to load report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getReportTitle = () => {
    switch (reportType) {
      case 'overdue':
        return 'Overdue Books Report';
      case 'issued':
        return 'Issued Books Report';
      default:
        return 'Report';
    }
  };

  const downloadReport = () => {
    const csv = [
      [
        reportType === 'overdue'
          ? 'Student,Book,Due Date,Fine'
          : 'Student,Book,Issue Date,Due Date',
      ],
      ...data.map((item) =>
        reportType === 'overdue'
          ? [
              item.student?.name,
              item.book?.title,
              new Date(item.dueDate).toLocaleDateString(),
              item.fine,
            ]
          : [
              item.student?.name,
              item.book?.title,
              new Date(item.issuedDate).toLocaleDateString(),
              new Date(item.dueDate).toLocaleDateString(),
            ]
      ),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const element = document.createElement('a');
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(csv)
    );
    element.setAttribute('download', `${reportType}_report.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold">Reports</h1>
          <Button
            onClick={downloadReport}
            variant="success"
            disabled={data.length === 0}
            className="flex items-center gap-2"
          >
            <BarChart3 size={20} />
            Download CSV
          </Button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        <Card className="mb-8">
          <div className="flex gap-4">
            <Select
              value={reportType}
              onChange={(e) => {
                setReportType(e.target.value);
                setPage(1);
              }}
            >
              <option value="overdue">Overdue Books</option>
              <option value="issued">Issued Books</option>
            </Select>
            <Button variant="secondary" onClick={() => fetchReport()}>
              Generate Report
            </Button>
          </div>
        </Card>

        {loading ? (
          <Loading />
        ) : data.length > 0 ? (
          <>
            <Card>
              <h2 className="text-2xl font-bold mb-6">{getReportTitle()}</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr
                      className={`border-b ${
                        isDark ? 'border-gray-700' : 'border-gray-200'
                      }`}
                    >
                      <th className="px-4 py-3 text-left font-semibold">
                        Student
                      </th>
                      <th className="px-4 py-3 text-left font-semibold">
                        Book
                      </th>
                      {reportType === 'overdue' ? (
                        <>
                          <th className="px-4 py-3 text-left font-semibold">
                            Due Date
                          </th>
                          <th className="px-4 py-3 text-left font-semibold">
                            Fine
                          </th>
                        </>
                      ) : (
                        <>
                          <th className="px-4 py-3 text-left font-semibold">
                            Issue Date
                          </th>
                          <th className="px-4 py-3 text-left font-semibold">
                            Due Date
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((item, index) => (
                      <tr
                        key={index}
                        className={`border-b ${
                          isDark ? 'border-gray-700' : 'border-gray-200'
                        }`}
                      >
                        <td className="px-4 py-3">{item.student?.name}</td>
                        <td className="px-4 py-3">{item.book?.title}</td>
                        {reportType === 'overdue' ? (
                          <>
                            <td className="px-4 py-3">
                              {new Date(item.dueDate).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 font-bold text-red-500">
                              ₹{item.fine}
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-4 py-3">
                              {new Date(item.issuedDate).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3">
                              {new Date(item.dueDate).toLocaleDateString()}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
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
            </Card>
          </>
        ) : (
          <Card className="text-center py-12">
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
              No data available
            </p>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
