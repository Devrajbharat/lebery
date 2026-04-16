import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, Button, Badge } from '../components/UI';
import { Alert, Loading, EmptyState, Toast } from '../components/Common';
import { notificationAPI, requestAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Bell, BookOpen, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Notifications = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationAPI.getNotifications({ limit: 50 });
      setNotifications(response.data.notifications);
    } catch (err) {
      setError('Failed to load notifications');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationAPI.markAsRead(notificationId);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleReturnBook = async (issuedBookId) => {
    try {
      await requestAPI.studentReturnBook(issuedBookId);
      setSuccess('Book successfully return ho gayi.');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2600);
      fetchNotifications();
    } catch (err) {
      setError(err.response?.data?.message || 'Book return nahi ho saki.');
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'approval':
        return 'success';
      case 'rejection':
        return 'danger';
      case 'due-reminder':
        return 'warning';
      case 'fine':
        return 'danger';
      default:
        return 'default';
    }
  };

  if (loading) return <Loading />;

  return (
    <Layout>
      <Toast
        show={showToast}
        type="success"
        title="Return Confirmed"
        message="Book return process complete ho gaya."
      />
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold">Notifications</h1>
          {notifications.length > 0 && (
            <Button variant="secondary" onClick={handleMarkAllAsRead}>
              Mark all as read
            </Button>
          )}
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        {notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <Card
                key={notification._id}
                className={`${
                  !notification.isRead
                    ? isDark
                      ? 'bg-blue-900 border-blue-700'
                      : 'bg-blue-50 border-blue-200'
                    : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{notification.title}</h3>
                      <Badge variant={getTypeColor(notification.type)}>
                        {notification.type.replace('-', ' ')}
                      </Badge>
                      {!notification.isRead && (
                        <span className="w-3 h-3 bg-blue-600 rounded-full"></span>
                      )}
                    </div>
                    <p className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                      {notification.message}
                    </p>
                    <p
                      className={`text-xs mt-2 ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}
                    >
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {notification.relatedBook && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/books/${notification.relatedBook}/read`)}
                      >
                        <BookOpen size={16} className="inline mr-2" />
                        Read Book
                      </Button>
                    )}
                    {notification.relatedIssue && notification.type === 'approval' && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleReturnBook(notification.relatedIssue)}
                      >
                        <RotateCcw size={16} className="inline mr-2" />
                        Return Book
                      </Button>
                    )}
                    {!notification.isRead && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleMarkAsRead(notification._id)}
                      >
                        Mark as read
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="No notifications"
            message="You're all caught up!"
          />
        )}
      </div>
    </Layout>
  );
};

export default Notifications;
