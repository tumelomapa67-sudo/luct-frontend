import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function PRLMyReports() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    setLoading(true);
    try {
      const response = await api.get('/prl/my-reports-to-pl');
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setError('Failed to load your reports');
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
          <i className="bi bi-person-badge me-2"></i>PRL Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/prl" className="nav-link text-white">
              <i className="bi bi-speedometer2 me-2"></i>Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/create-report" className="nav-link text-white">
              <i className="bi bi-plus-circle me-2"></i>Create Report to PL
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/my-reports" className="nav-link active">
              <i className="bi bi-clipboard-check me-2"></i>My Reports to PL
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
          <h1 className="display-5">My Reports to Program Leaders</h1>
          <p className="lead">Welcome, {user?.name}</p>
        </header>

        <main className="container my-5">
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="card shadow">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">
                <i className="bi bi-clipboard-check me-2"></i>
                Reports Submitted to Program Leaders
              </h5>
              <Link to="/prl/create-report" className="btn btn-light btn-sm">
                <i className="bi bi-plus-circle me-2"></i>New Report
              </Link>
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
                  <p className="mt-3">No reports submitted yet.</p>
                  <Link to="/prl/create-report" className="btn btn-primary">
                    Create Your First Report
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-dark">
                      <tr>
                        <th>Title</th>
                        <th>Program</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Submitted</th>
                        <th>PL Feedback</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map(report => (
                        <tr key={report.id}>
                          <td>
                            <strong>{report.title}</strong>
                          </td>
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
                            {report.pl_feedback ? (
                              <span className="text-success">
                                <i className="bi bi-check-circle me-1"></i>
                                Received
                              </span>
                            ) : (
                              <span className="text-muted">
                                <i className="bi bi-clock me-1"></i>
                                Waiting
                              </span>
                            )}
                          </td>
                          <td>
                            <button className="btn btn-primary btn-sm">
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

        <footer className="bg-dark text-white text-center py-3">
          <p>&copy; 2025 LUCT Reporting System. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}

export default PRLMyReports;
