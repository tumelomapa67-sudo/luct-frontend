import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const StudentDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    student: {
      name: '',
      student_id: '',
      program: '',
      faculty: '',
      stream: '',
      profile_set: false
    },
    stats: {
      totalClasses: 0,
      enrolledCourses: 0,
      attendanceRate: 0,
      pendingAssignments: 0,
    }
  });
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const statsResponse = await api.get('/student/dashboard/stats');
      setDashboardData(statsResponse.data);

      try {
        const classesResponse = await api.get('/student/upcoming-classes');
        setUpcomingClasses(classesResponse.data);
      } catch (classError) {
        console.warn('No upcoming classes found:', classError.response?.data);
        setUpcomingClasses([]);
      }

      setLoading(false);
    } catch (error) {
      console.error('Fetch dashboard data error:', error.response?.data);
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const { student, stats } = dashboardData;

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <div className="d-flex flex-column flex-shrink-0 p-4 bg-dark text-white shadow-lg" style={{ width: '280px' }}>
        <div className="text-center mb-4">
          <div
            className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: '60px', height: '60px' }}
          >
            <i className="bi bi-person-vcard fs-4"></i>
          </div>
          <h5 className="fw-bold mb-1">Student Portal</h5>
          <small className="text-muted">Learning Dashboard</small>
        </div>

        <hr className="my-3" />

        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-2">
            <Link to="/student" className="nav-link active d-flex align-items-center py-3">
              <i className="bi bi-house me-3 fs-5"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/timetable" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-calendar-week me-3 fs-5"></i>
              <span>Timetable</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/classes" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-book me-3 fs-5"></i>
              <span>My Classes</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/ratings" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-star me-3 fs-5"></i>
              <span>Rate Lecturers</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/monitoring" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-eye me-3 fs-5"></i>
              <span>Progress</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/profile" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-person me-3 fs-5"></i>
              <span>Profile</span>
            </Link>
          </li>
        </ul>

        <hr className="my-4" />

        <div className="mt-auto">
          <div className="d-flex align-items-center mb-3 p-2 bg-dark rounded">
            <div
              className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3"
              style={{ width: '40px', height: '40px' }}
            >
              <i className="bi bi-person-fill text-white"></i>
            </div>
            <div>
              <small className="d-block fw-bold">{student.name}</small>
              <small className="text-muted">Student ID: {student.student_id}</small>
            </div>
          </div>
          <button
            className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center py-2"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column">
        <header className="bg-white shadow-sm border-bottom">
          <div className="container-fluid py-4 px-5">
            <div className="row align-items-center">
              <div className="col">
                <h1 className="h3 fw-bold text-primary mb-1">Student Dashboard</h1>
                <p className="text-muted mb-0">Welcome back, {student.name}!</p>
                {student.program && (
                  <small className="text-muted">
                    {student.program} • {student.faculty}
                  </small>
                )}
              </div>
              <div className="col-auto">
                <div className="d-flex align-items-center">
                  <span className="badge bg-primary fs-6 me-3 px-3 py-2">
                    <i className="bi bi-book me-2"></i>
                    {stats.enrolledCourses} Courses
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow-1 py-4 px-5">
          {error && (
            <div className="alert alert-warning mb-4" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          {/* Statistics Cards */}
          <div className="row mb-5">
            <div className="col-md-3 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-building display-4 text-primary mb-3"></i>
                  <h3 className="fw-bold text-primary">{stats.totalClasses}</h3>
                  <p className="text-muted mb-0">Total Classes</p>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-book display-4 text-success mb-3"></i>
                  <h3 className="fw-bold text-success">{stats.enrolledCourses}</h3>
                  <p className="text-muted mb-0">Enrolled Courses</p>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-graph-up display-4 text-info mb-3"></i>
                  <h3 className="fw-bold text-info">{stats.attendanceRate}%</h3>
                  <p className="text-muted mb-0">Attendance Rate</p>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-clipboard-check display-4 text-warning mb-3"></i>
                  <h3 className="fw-bold text-warning">{stats.pendingAssignments}</h3>
                  <p className="text-muted mb-0">Pending Tasks</p>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            {/* Upcoming Classes */}
            <div className="col-lg-8 mb-4">
              <div className="card border-0 shadow-lg rounded-3 h-100">
                <div className="card-header bg-primary text-white py-4 px-5">
                  <h3 className="card-title mb-0 fw-bold">
                    <i className="bi bi-clock me-2"></i>Today's Classes
                  </h3>
                </div>
                <div className="card-body p-0">
                  {upcomingClasses.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-calendar-x display-1 text-muted mb-3"></i>
                      <h4 className="text-muted mb-3">No Classes Today</h4>
                      <p className="text-muted mb-4">You have no scheduled classes for today.</p>
                      <Link to="/student/classes" className="btn btn-primary">
                        <i className="bi bi-book me-2"></i>View All Classes
                      </Link>
                    </div>
                  ) : (
                    <div className="list-group list-group-flush">
                      {upcomingClasses.map((classItem, index) => (
                        <div key={index} className="list-group-item p-4">
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <h6 className="fw-bold text-dark mb-1">{classItem.course_name}</h6>
                              <p className="text-muted mb-1">{classItem.class_name}</p>
                              <small className="text-muted">
                                <i className="bi bi-geo-alt me-1"></i>
                                {classItem.venue} •
                                <i className="bi bi-clock me-1 ms-2"></i>
                                {classItem.time}
                              </small>
                            </div>
                            <div className="text-end">
                              <span className="badge bg-primary">{classItem.lecturer_name}</span>
                              <div>
                                <small className="text-muted">{classItem.status}</small>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="col-lg-4">
              <div className="card border-0 shadow-lg rounded-3 mb-4">
                <div className="card-header bg-success text-white py-4 px-5">
                  <h3 className="card-title mb-0 fw-bold">
                    <i className="bi bi-lightning me-2"></i>Quick Actions
                  </h3>
                </div>
                <div className="card-body p-4">
                  <div className="d-grid gap-3">
                    <Link
                      to="/student/ratings"
                      className="btn btn-outline-primary d-flex align-items-center justify-content-start p-3"
                    >
                      <i className="bi bi-star me-3 fs-5"></i>
                      <div className="text-start">
                        <div className="fw-bold">Rate Lecturers</div>
                        <small className="text-muted">Provide feedback</small>
                      </div>
                    </Link>
                    <Link
                      to="/student/timetable"
                      className="btn btn-outline-info d-flex align-items-center justify-content-start p-3"
                    >
                      <i className="bi bi-calendar-week me-3 fs-5"></i>
                      <div className="text-start">
                        <div className="fw-bold">View Timetable</div>
                        <small className="text-muted">Weekly schedule</small>
                      </div>
                    </Link>
                    <Link
                      to="/student/monitoring"
                      className="btn btn-outline-warning d-flex align-items-center justify-content-start p-3"
                    >
                      <i className="bi bi-graph-up me-3 fs-5"></i>
                      <div className="text-start">
                        <div className="fw-bold">Progress Report</div>
                        <small className="text-muted">Attendance & performance</small>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Student Info Card */}
              <div className="card border-0 shadow-lg rounded-3">
                <div className="card-header bg-info text-white py-4 px-5">
                  <h3 className="card-title mb-0 fw-bold">
                    <i className="bi bi-person me-2"></i>Student Info
                  </h3>
                </div>
                <div className="card-body p-4">
                  <div className="mb-3">
                    <small className="text-muted d-block">Student ID</small>
                    <strong>{student.student_id || 'Not assigned'}</strong>
                  </div>
                  {student.program && (
                    <div className="mb-3">
                      <small className="text-muted d-block">Program</small>
                      <strong>{student.program}</strong>
                    </div>
                  )}
                  {student.faculty && (
                    <div className="mb-3">
                      <small className="text-muted d-block">Faculty</small>
                      <strong>{student.faculty}</strong>
                    </div>
                  )}
                  <div className="mt-4">
                    <Link to="/student/profile" className="btn btn-outline-info w-100">
                      <i className="bi bi-pencil me-2"></i>View Profile
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="bg-dark text-white py-4 mt-auto">
          <div className="container-fluid text-center">
            <p className="mb-0">&copy; 2025 LUCT Reporting System. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default StudentDashboard;