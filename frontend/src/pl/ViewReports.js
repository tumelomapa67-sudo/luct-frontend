import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ViewReports() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');   // ✅ added success state
  const [selectedReport, setSelectedReport] = useState(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetchPRLReports();
  }, []);

  const fetchPRLReports = async () => {
    setLoading(true);
    try {
      const response = await api.get('/pl/prl-reports');
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching PRL reports:', error);
      setError('Failed to load reports from Principal Lecturers');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setFeedback(report.pl_feedback || '');
  };

  const handleCloseDetails = () => {
    setSelectedReport(null);
    setFeedback('');
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!selectedReport) return;

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post(`/pl/reports/${selectedReport.id}/feedback`, { feedback });
      setSuccess('✅ Feedback submitted successfully');
      fetchPRLReports(); // Refresh list
      setSelectedReport(null);
      setFeedback('');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setError('Failed to submit feedback: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: 'bg-secondary',
      medium: 'bg-info',
      high: 'bg-warning',
      urgent: 'bg-danger'
    };
    return badges[priority] || 'bg-secondary';
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-warning',
      reviewed: 'bg-info',
      action_required: 'bg-danger',
      resolved: 'bg-success'
    };
    return badges[status] || 'bg-secondary';
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="d-flex min-vh-100">
      {/* Sidebar */}
      <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
        <h4 className="text-center">
          <i className="bi bi-person-gear me-2"></i>Program Leader Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/pl" className="nav-link text-white">
              <i className="bi bi-speedometer2 me-2"></i>Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/manage-courses" className="nav-link text-white">
              <i className="bi bi-book me-2"></i>Manage Courses
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/view-reports" className="nav-link active">
              <i className="bi bi-clipboard-data me-2"></i>PRL Reports
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/monitoring" className="nav-link text-white">
              <i className="bi bi-graph-up me-2"></i>Monitoring
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/manage-classes" className="nav-link text-white">
              <i className="bi bi-calendar3 me-2"></i>Manage Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/manage-lectures" className="nav-link text-white">
              <i className="bi bi-easel me-2"></i>Manage Lectures
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/ratings" className="nav-link text-white">
              <i className="bi bi-star me-2"></i>Ratings
            </Link>
          </li>
        </ul>
        <hr />
        <button className="btn btn-danger" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-2"></i>Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 bg-light">
        <header className="bg-primary text-white p-4">
          <h1 className="display-5">PRL Reports</h1>
          <p className="lead">Welcome, {user?.name} - View reports from Principal Lecturers</p>
        </header>

        <main className="container my-5">
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h5 className="card-title mb-0">
                <i className="bi bi-clipboard-data me-2"></i>
                Reports from Principal Lecturers
              </h5>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : reports.length === 0 ? (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-clipboard-x display-1"></i>
                  <p className="mt-3">No reports received from Principal Lecturers yet.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-dark">
                      <tr>
                        <th>Title</th>
                        <th>PRL</th>
                        <th>Program</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Submitted</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map(report => (
                        <tr key={report.id}>
                          <td>
                            <strong>{report.title}</strong>
                            {report.pl_feedback && (
                              <i className="bi bi-chat-dots text-success ms-2" title="Feedback Provided"></i>
                            )}
                          </td>
                          <td>{report.prl_name}</td>
                          <td>{report.program_name}</td>
                          <td>
                            <span className={`badge ${getPriorityBadge(report.priority)}`}>
                              {report.priority}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadge(report.status)}`}>
                              {report.status?.replace('_', ' ') || 'pending'}
                            </span>
                          </td>
                          <td>{new Date(report.created_at).toLocaleDateString()}</td>
                          <td>
                            <button 
                              className="btn btn-primary btn-sm"
                              onClick={() => handleViewDetails(report)}
                            >
                              <i className="bi bi-eye me-1"></i>View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Report Details Modal */}
        {selectedReport && (
          <div className="modal fade show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header bg-primary text-white">
                  <h5 className="modal-title">
                    <i className="bi bi-file-earmark-text me-2"></i>
                    Report Details
                  </h5>
                  <button type="button" className="btn-close btn-close-white" onClick={handleCloseDetails}></button>
                </div>
                <div className="modal-body">
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <p><strong>PRL:</strong> {selectedReport.prl_name}</p>
                      <p><strong>Program:</strong> {selectedReport.program_name}</p>
                      <p><strong>Priority:</strong> 
                        <span className={`badge ${getPriorityBadge(selectedReport.priority)} ms-2`}>
                          {selectedReport.priority}
                        </span>
                      </p>
                    </div>
                    <div className="col-md-6">
                      <p><strong>Status:</strong> 
                        <span className={`badge ${getStatusBadge(selectedReport.status)} ms-2`}>
                          {selectedReport.status?.replace('_', ' ') || 'pending'}
                        </span>
                      </p>
                      <p><strong>Submitted:</strong> {new Date(selectedReport.created_at).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Report Title</label>
                    <div className="border p-3 bg-light rounded">
                      {selectedReport.title}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Report Content</label>
                    <div className="border p-3 bg-light rounded">
                      {selectedReport.content}
                    </div>
                  </div>

                  {selectedReport.recommendations && (
                    <div className="mb-3">
                      <label className="form-label fw-bold">PRL Recommendations</label>
                      <div className="border p-3 bg-light rounded">
                        {selectedReport.recommendations}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmitFeedback}>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Your Feedback to PRL</label>
                      <textarea
                        className="form-control"
                        rows="4"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Provide your feedback, response, or action plan for this report..."
                        required
                      />
                    </div>

                    <div className="d-flex justify-content-between">
                      <button 
                        type="button" 
                        className="btn btn-secondary"
                        onClick={handleCloseDetails}
                      >
                        Close
                      </button>
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        <i className="bi bi-send me-2"></i>
                        {loading ? 'Submitting...' : 'Submit Feedback'}
                      </button>
                    </div>
                  </form>

                  {selectedReport.pl_feedback && (
                    <div className="mt-4 p-3 bg-info bg-opacity-10 border border-info rounded">
                      <h6 className="text-info">
                        <i className="bi bi-info-circle me-2"></i>
                        Previous Feedback
                      </h6>
                      <p className="mb-0">{selectedReport.pl_feedback}</p>
                      <small className="text-muted">
                        Provided on: {new Date(selectedReport.feedback_date).toLocaleString()}
                      </small>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="bg-dark text-white text-center py-3">
          <p>&copy; 2025 LUCT Reporting System. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}

export default ViewReports;
