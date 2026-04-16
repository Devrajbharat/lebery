import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, Button, Badge } from '../components/UI';
import { Alert, Loading, EmptyState } from '../components/Common';
import { fineAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useIsTeacher } from '../hooks/useRole';
import { AlertCircle } from 'lucide-react';

const Fines = () => {
  const { isDark } = useTheme();
  const isTeacher = useIsTeacher();
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalFine, setTotalFine] = useState(0);

  useEffect(() => {
    fetchFines();
  }, []);

  const fetchFines = async () => {
    try {
      let response;
      if (isTeacher) {
        response = await fineAPI.getAllFines();
        setFines(response.data);
      } else {
        response = await fineAPI.getStudentFines();
        setFines(response.data.fines);
        setTotalFine(response.data.totalFine);
      }
    } catch (err) {
      setError('Failed to load fines');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (fineId) => {
    try {
      await fineAPI.markFinePaid(fineId);
      alert('Fine marked as paid!');
      fetchFines();
    } catch (err) {
      setError('Failed to mark fine as paid');
    }
  };

  if (loading) return <Loading />;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">
          {isTeacher ? 'Fines Management' : 'My Fines'}
        </h1>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        {!isTeacher && (
          <Card className="mb-8 bg-red-50 border-red-200">
            <div className="flex items-center gap-4">
              <AlertCircle size={40} className="text-red-500" />
              <div>
                <h2 className="text-2xl font-bold text-red-900">Total Pending Fine</h2>
                <p className="text-3xl font-bold text-red-600">₹{totalFine}</p>
              </div>
            </div>
          </Card>
        )}

        {fines.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr
                  className={`border-b ${
                    isDark ? 'border-gray-700' : 'border-gray-200'
                  }`}
                >
                  <th className="px-4 py-3 text-left font-semibold">
                    {isTeacher ? 'Student' : 'Book'}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Amount</th>
                  <th className="px-4 py-3 text-left font-semibold">Reason</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                  {isTeacher && (
                    <th className="px-4 py-3 text-left font-semibold">Action</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {fines.map((fine) => (
                  <tr
                    key={fine._id}
                    className={`border-b ${
                      isDark ? 'border-gray-700' : 'border-gray-200'
                    } hover:${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}
                  >
                    <td className="px-4 py-3">
                      {isTeacher ? fine.student?.name : fine.issuedBook?.book?.title}
                    </td>
                    <td className="px-4 py-3 font-bold">₹{fine.amount}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          fine.reason === 'overdue' ? 'warning' : 'danger'
                        }
                      >
                        {fine.reason}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={fine.isPaid ? 'success' : 'danger'}>
                        {fine.isPaid ? 'Paid' : 'Unpaid'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {new Date(fine.createdAt).toLocaleDateString()}
                    </td>
                    {isTeacher && !fine.isPaid && (
                      <td className="px-4 py-3">
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleMarkPaid(fine._id)}
                        >
                          Mark Paid
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={AlertCircle}
            title="No fines"
            message={
              isTeacher
                ? 'All students are up to date'
                : 'You have no outstanding fines!'
            }
          />
        )}
      </div>
    </Layout>
  );
};

export default Fines;
