import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, Button, Badge, Select } from '../components/UI';
import { Alert, Loading, EmptyState } from '../components/Common';
import { requestAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useIsTeacher } from '../hooks/useRole';
import { CheckCircle, XCircle } from 'lucide-react';

const Requests = () => {
  const { isDark } = useTheme();
  const isTeacher = useIsTeacher();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [filterType, filterStatus]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      let response;
      if (isTeacher) {
        response = await requestAPI.getAllRequests({
          type: filterType,
          status: filterStatus,
        });
      } else {
        response = await requestAPI.getStudentRequests();
      }
      setRequests(response.data);
    } catch (err) {
      setError('Failed to load requests');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    try {
      await requestAPI.approveIssueRequest(requestId);
      setError('');
      alert('Request approved successfully!');
      fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve request');
    }
  };

  const handleReject = async (requestId) => {
    try {
      await requestAPI.rejectIssueRequest(requestId, {
        rejectionReason: rejectReason,
      });
      setError('');
      alert('Request rejected successfully!');
      setShowRejectModal(null);
      setRejectReason('');
      fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject request');
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'danger';
      default:
        return 'warning';
    }
  };

  if (loading) return <Loading />;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">
          {isTeacher ? 'Manage Requests' : 'My Requests'}
        </h1>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        {isTeacher && (
          <Card className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="">All Types</option>
                <option value="issue">Issue</option>
                <option value="return">Return</option>
                <option value="reservation">Reservation</option>
              </Select>

              <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </Select>
            </div>
          </Card>
        )}

        {requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((request) => (
              <Card key={request._id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-lg">{request.book?.title}</h3>
                      <Badge variant={getStatusVariant(request.status)}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3 text-sm">
                      <div>
                        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Type</p>
                        <p className="font-semibold">
                          {request.type.charAt(0).toUpperCase() + request.type.slice(1)}
                        </p>
                      </div>
                      <div>
                        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                          {isTeacher ? 'Student' : 'Submitted'}
                        </p>
                        <p className="font-semibold">
                          {isTeacher
                            ? request.student?.name
                            : new Date(request.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {request.rejectionReason && (
                        <div className="col-span-2">
                          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                            Rejection Reason
                          </p>
                          <p className="font-semibold text-red-500">
                            {request.rejectionReason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {isTeacher && request.status === 'pending' && request.type === 'issue' && (
                    <div className="flex gap-2">
                      <Button
                        variant="success"
                        onClick={() => handleApprove(request._id)}
                        className="flex items-center gap-2"
                      >
                        <CheckCircle size={16} />
                        Approve
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setShowRejectModal(request._id)}
                        className="flex items-center gap-2"
                      >
                        <XCircle size={16} />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CheckCircle}
            title="No requests"
            message={isTeacher ? 'All requests are handled' : 'You have no requests yet'}
          />
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Reject Request</h2>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter rejection reason"
                className={`${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300'
                } border rounded-lg px-4 py-2 w-full h-24 resize-none outline-none focus:border-blue-500 mb-4`}
              />
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowRejectModal(null);
                    setRejectReason('');
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleReject(showRejectModal)}
                  className="flex-1"
                >
                  Reject
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Requests;
