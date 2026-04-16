import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, Button, Badge } from '../components/UI';
import { Alert, Loading, EmptyState } from '../components/Common';
import { authAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Users } from 'lucide-react';

const StudentManagement = () => {
  const { isDark } = useTheme();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await authAPI.getAllStudents();
      setStudents(response.data);
    } catch (err) {
      setError('Failed to load students');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Student Management</h1>

        {error && <Alert type="error" message={error} />}

        {students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr
                  className={`border-b ${
                    isDark ? 'border-gray-700' : 'border-gray-200'
                  }`}
                >
                  <th className="px-4 py-3 text-left font-semibold">Name</th>
                  <th className="px-4 py-3 text-left font-semibold">Email</th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Enrollment Number
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Phone</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-left font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr
                    key={student._id}
                    className={`border-b ${
                      isDark ? 'border-gray-700' : 'border-gray-200'
                    } hover:${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}
                  >
                    <td className="px-4 py-3 font-semibold">{student.name}</td>
                    <td className="px-4 py-3">{student.email}</td>
                    <td className="px-4 py-3">
                      {student.enrollmentNumber || '-'}
                    </td>
                    <td className="px-4 py-3">{student.phone || '-'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={student.isActive ? 'success' : 'danger'}>
                        {student.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No students"
            message="No registered students yet"
          />
        )}
      </div>
    </Layout>
  );
};

export default StudentManagement;
