import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ViewReportsPRL() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await api.get('/prl/reports');
      setReports(response.data);
    } catch (error) {
      console.error('Fetch reports error:', error.response?.data);
      setError('Failed to fetch reports');
    }
  };

  const handleAddFeedback = (report) => {
    setSelectedReport(report);
    setFeedback(report.feedback || '');
    setMessage('');
    setError('');
  };

  const handleSubmitFeedback = async () => {
    if (!feedback.trim()) {
      setError('Feedback cannot be empty');
      return;
    }

    try {
      await api.post(`/prl/reports/${selectedReport.id}/feedback`, { feedback });
      setMessage('Feedback submitted successfully');
      setSelectedReport(null);
      setFeedback('');
      fetchReports(); // Refresh the reports list
    } catch (error) {
      console.error('Submit feedback error:', error.response?.data);
      setError(error.response?.data?.error || 'Failed to submit feedback');
    }
  };

  // Download ALL reports as CSV
  const handleDownloadAllCSV = async () => {
    try {
      const response = await api.get('/prl/reports/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'all_reports.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download all CSV error:', error.response?.data);
      setError('Failed to download CSV');
    }
  };

  // Download SINGLE report as CSV
  const handleDownloadSingleCSV = async (reportId) => {
    try {
      const response = await api.get(`/prl/reports/${reportId}/csv`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report_${reportId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download single CSV error:', error.response?.data);
      setError('Failed to download report CSV');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="d-flex min-vh-100">
      {/* Sidebar */}
      <div
        className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white"
        style={{ width: '250px' }}
      >
        <h4 className="text-center">
          <i className="bi bi-person-gear me-2"></i>Principal Lecturer Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/prl" className="nav-link text-white">
              <i className="bi bi-house me-2"></i>Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/manage-courses" className="nav-link text-white">
              <i className="bi bi-book me-2"></i>Manage Courses
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/assign-lecturers" className="nav-link text-white">
              <i className="bi bi-person-plus me-2"></i>Assign Lecturers
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/view-reports" className="nav-link active">
              <i className="bi bi-file-earmark-text me-2"></i>View Reports
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/monitoring" className="nav-link text-white">
              <i className="bi bi-eye me-2"></i>Monitoring
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/manage-classes" className="nav-link text-white">
              <i className="bi bi-grid me-2"></i>Manage Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/manage-lectures" className="nav-link text-white">
              <i className="bi bi-easel me-2"></i>Manage Lectures
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/ratings" className="nav-link text-white">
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
          <h1 className="display-5">View Reports</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="alert alert-success" role="alert">
              {message}
            </div>
          )}

          <div className="card shadow">
            <div className="card-body">
              <div className="d-flex justify-content-between mb-3">
                <h3 className="card-title">
                  <i className="bi bi-file-earmark-text me-2"></i>Class Reports
                </h3>
                {reports.length > 0 && (
                  <button className="btn btn-success" onClick={handleDownloadAllCSV}>
                    <i className="bi bi-download me-2"></i>Download All as CSV
                  </button>
                )}
              </div>

              {reports.length === 0 ? (
                <div className="alert alert-info">
                  <i className="bi bi-info-circle me-2"></i>
                  No reports available in your stream.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>Week</th>
                        <th>Date</th>
                        <th>Class</th>
                        <th>Course</th>
                        <th>Lecturer</th>
                        <th>Topic</th>
                        <th>Students</th>
                        <th>Feedback</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map((report) => (
                        <tr key={report.id}>
                          <td>Week {report.week}</td>
                          <td>{report.date}</td>
                          <td>{report.class_name}</td>
                          <td>{report.course_name}</td>
                          <td>{report.lecturer_name}</td>
                          <td>
                            <span
                              className="d-inline-block text-truncate"
                              style={{ maxWidth: '150px' }}
                              title={report.topic}
                            >
                              {report.topic}
                            </span>
                          </td>
                          <td>{report.actual_students}/{report.total_students}</td>
                          <td>
                            {report.feedback ? (
                              <span className="badge bg-success">
                                <i className="bi bi-check-circle me-1"></i>
                                Reviewed
                              </span>
                            ) : (
                              <span className="badge bg-warning">
                                <i className="bi bi-clock me-1"></i>
                                Pending
                              </span>
                            )}
                          </td>
                          <td>
                            <button
                              className="btn btn-primary btn-sm me-2"
                              onClick={() => handleAddFeedback(report)}
                            >
                              <i className="bi bi-chat-left-text me-1"></i>
                              {report.feedback ? 'Edit' : 'Add'} Feedback
                            </button>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => handleDownloadSingleCSV(report.id)}
                            >
                              <i className="bi bi-download me-1"></i>CSV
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

          {/* Feedback Modal */}
          {selectedReport && (
            <div
              className="modal show d-block"
              style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            >
              <div className="modal-dialog modal-lg">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Add Feedback for Report</h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setSelectedReport(null)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-3">
                      <strong>Class:</strong> {selectedReport.class_name}<br />
                      <strong>Course:</strong> {selectedReport.course_name}<br />
                      <strong>Lecturer:</strong> {selectedReport.lecturer_name}<br />
                      <strong>Week:</strong> {selectedReport.week}<br />
                      <strong>Topic:</strong> {selectedReport.topic}
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Your Feedback</label>
                      <textarea
                        className="form-control"
                        rows="5"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Provide constructive feedback for the lecturer..."
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSelectedReport(null)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleSubmitFeedback}
                    >
                      <i className="bi bi-send me-2"></i>Submit Feedback
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
        <footer className="bg-dark text-white text-center py-3">
          <p>&copy; 2025 LUCT Reporting System. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}

export default ViewReportsPRL;
