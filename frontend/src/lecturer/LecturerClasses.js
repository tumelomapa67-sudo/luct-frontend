import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function LecturerClasses() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'lecturer') {
      navigate('/unauthorized');
      return;
    }
    fetchClasses();
  }, [user, navigate]);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/lecturer/classes');
      setClasses(response.data);
    } catch (error) {
      console.error('Fetch classes error:', error.response?.data);
      setError('Failed to fetch classes');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigateToReports = (classId) => {
    navigate('/lecturer/reports', { state: { preselectedClass: classId } });
  };

  return (
    <div className="d-flex min-vh-100">
      <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
        <h4 className="text-center">
          <i className="bi bi-gear me-2"></i>Lecturer Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/lecturer" className="nav-link text-white">
              <i className="bi bi-house me-2"></i>Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/lecturer/profile" className="nav-link text-white">
              <i className="bi bi-person me-2"></i>Profile
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/lecturer/classes" className="nav-link active">
              <i className="bi bi-grid me-2"></i>Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/lecturer/reports" className="nav-link text-white">
              <i className="bi bi-file-text me-2"></i>Reports
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/lecturer/monitoring" className="nav-link text-white">
              <i className="bi bi-eye me-2"></i>Monitoring
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/lecturer/ratings" className="nav-link text-white">
              <i className="bi bi-star me-2"></i>Ratings
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/lecturer/timetable" className="nav-link text-white">
              <i className="bi bi-calendar me-2"></i>Timetable
            </Link>
          </li>
        </ul>
        <hr />
        <button className="btn btn-danger" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-2"></i>Logout
        </button>
      </div>

      <div className="flex-grow-1 bg-light">
        <header className="bg-primary text-white p-4">
          <h1 className="display-5">My Classes</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>

        <main className="container my-5">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {/* Classes Section */}
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">
                <i className="bi bi-grid me-2"></i>Assigned Classes
              </h3>
              {classes.length === 0 ? (
                <div className="alert alert-info">
                  <i className="bi bi-info-circle me-2"></i>
                  No classes assigned to you yet. Please contact your Principal Lecturer.
                </div>
              ) : (
                <div className="row">
                  {classes.map((cls) => (
                    <div key={cls.id} className="col-md-6 col-lg-4 mb-4">
                      <div className="card h-100">
                        <div className="card-header bg-primary text-white">
                          <h5 className="card-title mb-0">
                            <i className="bi bi-journal-text me-2"></i>
                            {cls.name}
                          </h5>
                        </div>
                        <div className="card-body">
                          <div className="mb-2">
                            <strong>Course:</strong> {cls.course_name}
                          </div>
                          <div className="mb-2">
                            <strong>Code:</strong> {cls.course_code}
                          </div>
                          <div className="mb-2">
                            <strong>Faculty:</strong> {cls.faculty_name}
                          </div>
                          <div className="mb-2">
                            <strong>Stream:</strong> {cls.stream_name}
                          </div>
                          <div className="mb-2">
                            <strong>Program:</strong> {cls.program_name}
                          </div>
                          <div className="mb-2">
                            <strong>Venue:</strong> {cls.venue}
                          </div>
                          <div className="mb-2">
                            <strong>Time:</strong> {cls.scheduled_time}
                          </div>
                          <div className="mb-3">
                            <strong>Total Students:</strong> {cls.total_students}
                          </div>
                        </div>
                        <div className="card-footer">
                          <button
                            className="btn btn-primary w-100"
                            onClick={() => navigateToReports(cls.id)}
                          >
                            <i className="bi bi-file-earmark-plus me-2"></i>
                            Submit Report
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats Section */}
          {classes.length > 0 && (
            <div className="card shadow mt-4">
              <div className="card-body">
                <h5 className="card-title mb-3">
                  <i className="bi bi-bar-chart me-2"></i>Quick Overview
                </h5>
                <div className="row text-center">
                  <div className="col-md-3">
                    <div className="card bg-light">
                      <div className="card-body">
                        <h3 className="text-primary">{classes.length}</h3>
                        <p className="mb-0">Total Classes</p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="card bg-light">
                      <div className="card-body">
                        <h3 className="text-success">
                          {classes.reduce((total, cls) => total + (cls.total_students || 0), 0)}
                        </h3>
                        <p className="mb-0">Total Students</p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="card bg-light">
                      <div className="card-body">
                        <h3 className="text-info">
                          {new Set(classes.map(cls => cls.course_name)).size}
                        </h3>
                        <p className="mb-0">Different Courses</p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="card bg-light">
                      <div className="card-body">
                        <h3 className="text-warning">
                          {new Set(classes.map(cls => cls.venue)).size}
                        </h3>
                        <p className="mb-0">Different Venues</p>
                      </div>
                    </div>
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

export default LecturerClasses;