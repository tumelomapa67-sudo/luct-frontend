import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function PRLDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stream, setStream] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user.stream_id) {
      setError('No stream assigned to this user. Contact an admin.');
      return;
    }
    fetchStream();
    fetchPrograms();
    fetchCourses();
  }, [user.stream_id]);

  const fetchStream = async () => {
    if (!user.stream_id) {
      setError('No stream assigned to this user. Contact an admin.');
      return;
    }
    try {
      const response = await api.get(`/streams/${user.stream_id}`);
      setStream(response.data);
      setError(null);
    } catch (error) {
      console.error('Fetch stream error:', error.response?.data);
      setError('Failed to fetch stream information. Please try again later.');
    }
  };

  const fetchPrograms = async () => {
    try {
      const response = await api.get('/prl/programs');
      setPrograms(response.data);
    } catch (error) {
      console.error('Fetch programs error:', error.response?.data);
      setError('Failed to fetch programs.');
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await api.get('/prl/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Fetch courses error:', error.response?.data);
      setError('Failed to fetch courses.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="d-flex min-vh-100">
      <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
        <h4 className="text-center">
          <i className="bi bi-person-gear me-2"></i>Principal Lecturer Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/prl" className="nav-link active">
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
            <Link to="/prl/view-reports" className="nav-link text-white">
              <i className="bi bi-file-earmark-text me-2"></i>Lecturer Reports
            </Link>
          </li>
          {/* ADD THESE NEW LINKS FOR PRL-TO-PL REPORTING */}
          <li className="nav-item">
            <Link to="/prl/create-report" className="nav-link text-white">
              <i className="bi bi-plus-circle me-2"></i>Create Report to PL
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/my-reports" className="nav-link text-white">
              <i className="bi bi-clipboard-check me-2"></i>My Reports to PL
            </Link>
          </li>
          
          {/* END OF NEW LINKS */}
          <li className="nav-item">
            <Link to="/prl/monitoring" className="nav-link text-white">
              <i className="bi bi-graph-up me-2"></i>Monitoring
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/manage-classes" className="nav-link text-white">
              <i className="bi bi-calendar3 me-2"></i>Manage Classes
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
      <div className="flex-grow-1 bg-light">
        <header className="bg-primary text-white p-4">
          <h1 className="display-5">Principal Lecturer Dashboard</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          
          {/* Quick Actions Section */}
          <div className="row mb-4">
            <div className="col-md-3">
              <div className="card bg-primary text-white shadow">
                <div className="card-body text-center">
                  <i className="bi bi-plus-circle display-4"></i>
                  <h5>Create Report</h5>
                  <p>Submit report to Program Leader</p>
                  <Link to="/prl/create-report" className="btn btn-light btn-sm">
                    Go <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-success text-white shadow">
                <div className="card-body text-center">
                  <i className="bi bi-clipboard-check display-4"></i>
                  <h5>My Reports</h5>
                  <p>View submitted reports</p>
                  <Link to="/prl/my-reports" className="btn btn-light btn-sm">
                    Go <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-info text-white shadow">
                <div className="card-body text-center">
                  <i className="bi bi-file-earmark-text display-4"></i>
                  <h5>Lecturer Reports</h5>
                  <p>Review lecturer submissions</p>
                  <Link to="/prl/view-reports" className="btn btn-light btn-sm">
                    Go <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-warning text-white shadow">
                <div className="card-body text-center">
                  <i className="bi bi-graph-up display-4"></i>
                  <h5>Monitoring</h5>
                  <p>View stream analytics</p>
                  <Link to="/prl/monitoring" className="btn btn-light btn-sm">
                    Go <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">
                <i className="bi bi-diagram-3 me-2"></i>Stream Information
              </h3>
              {stream ? (
                <div className="row">
                  <div className="col-md-6">
                    <p><strong>Stream:</strong> {stream.name}</p>
                    <p><strong>Faculty:</strong> {stream.faculty_name}</p>
                  </div>
                  <div className="col-md-6">
                    <p><strong>Programs Count:</strong> {programs.length}</p>
                    <p><strong>Courses Count:</strong> {courses.length}</p>
                  </div>
                </div>
              ) : (
                <p>{error ? 'Stream information unavailable' : 'Loading stream information...'}</p>
              )}
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="card shadow mb-4">
                <div className="card-header bg-primary text-white">
                  <h5 className="card-title mb-0">
                    <i className="bi bi-book me-2"></i>Programs Overview
                  </h5>
                </div>
                <div className="card-body">
                  {programs.length > 0 ? (
                    <div className="list-group">
                      {programs.slice(0, 5).map((program) => (
                        <div key={program.id} className="list-group-item">
                          <div className="d-flex w-100 justify-content-between">
                            <h6 className="mb-1">{program.name}</h6>
                            <small>ID: {program.id}</small>
                          </div>
                          <p className="mb-1 small text-muted">{program.stream_name}</p>
                        </div>
                      ))}
                      {programs.length > 5 && (
                        <Link to="/prl/manage-courses" className="list-group-item list-group-item-action text-center">
                          View all {programs.length} programs...
                        </Link>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted">No programs available.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card shadow mb-4">
                <div className="card-header bg-success text-white">
                  <h5 className="card-title mb-0">
                    <i className="bi bi-journal-text me-2"></i>Recent Courses
                  </h5>
                </div>
                <div className="card-body">
                  {courses.length > 0 ? (
                    <div className="list-group">
                      {courses.slice(0, 5).map((course) => (
                        <div key={course.id} className="list-group-item">
                          <div className="d-flex w-100 justify-content-between">
                            <h6 className="mb-1">{course.name}</h6>
                            <small>{course.code}</small>
                          </div>
                          <p className="mb-1 small text-muted">{course.program_name}</p>
                        </div>
                      ))}
                      {courses.length > 5 && (
                        <Link to="/prl/manage-courses" className="list-group-item list-group-item-action text-center">
                          View all {courses.length} courses...
                        </Link>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted">No courses available.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card shadow">
            <div className="card-header bg-info text-white">
              <h5 className="card-title mb-0">
                <i className="bi bi-speedometer2 me-2"></i>Quick Statistics
              </h5>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="border rounded p-3">
                    <h3 className="text-primary">{programs.length}</h3>
                    <p className="mb-0">Programs</p>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="border rounded p-3">
                    <h3 className="text-success">{courses.length}</h3>
                    <p className="mb-0">Courses</p>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="border rounded p-3">
                    <h3 className="text-warning">0</h3>
                    <p className="mb-0">Pending Reports</p>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="border rounded p-3">
                    <h3 className="text-info">0</h3>
                    <p className="mb-0">Lecturers</p>
                  </div>
                </div>
              </div>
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

export default PRLDashboard;