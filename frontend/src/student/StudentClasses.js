import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const StudentClasses = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [enrolledClasses, setEnrolledClasses] = useState([]);
  const [availableClasses, setAvailableClasses] = useState([]);
  const [activeTab, setActiveTab] = useState('enrolled');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      console.log('Fetching classes data...');
      
      // Fetch enrolled classes
      const enrolledResponse = await api.get('/student/classes');
      console.log('Enrolled classes:', enrolledResponse.data);
      setEnrolledClasses(enrolledResponse.data);

      // Fetch available classes
      const availableResponse = await api.get('/student/available-classes');
      console.log('Available classes:', availableResponse.data);
      
      // Debug: Check the is_enrolled field for each class
      availableResponse.data.forEach((classItem, index) => {
        console.log(`Class ${index + 1}:`, {
          id: classItem.id,
          name: classItem.class_name,
          is_enrolled: classItem.is_enrolled,
          enrolled_students: classItem.enrolled_students,
          total_students: classItem.total_students
        });
      });
      
      setAvailableClasses(availableResponse.data);

      setLoading(false);
    } catch (error) {
      console.error('Fetch classes error:', error.response?.data || error.message);
      setError('Failed to load classes');
      setLoading(false);
    }
  };

  const handleEnroll = async (classId) => {
    try {
      console.log('Attempting to enroll in class:', classId);
      const response = await api.post(`/student/classes/${classId}/enroll`);
      console.log('Enroll response:', response.data);
      setMessage('Successfully enrolled in class!');
      fetchClasses(); // Refresh the list
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Enroll error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      setError(error.response?.data?.error || 'Failed to enroll in class');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleUnenroll = async (classId) => {
    if (!window.confirm('Are you sure you want to unenroll from this class?')) {
      return;
    }

    try {
      console.log('Attempting to unenroll from class:', classId);
      const response = await api.post(`/student/classes/${classId}/unenroll`);
      console.log('Unenroll response:', response.data);
      setMessage('Successfully unenrolled from class!');
      fetchClasses(); // Refresh the list
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Unenroll error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      setError(error.response?.data?.error || 'Failed to unenroll from class');
      setTimeout(() => setError(''), 5000);
    }
  };

  const formatTime = (datetime) => {
    if (!datetime) return 'TBA';
    try {
      const date = new Date(datetime);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      console.error('Error formatting time:', error);
      return 'TBA';
    }
  };

  const formatDate = (datetime) => {
    if (!datetime) return 'TBA';
    try {
      const date = new Date(datetime);
      return date.toLocaleDateString();
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'TBA';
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
            <Link to="/student" className="nav-link text-white d-flex align-items-center py-3">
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
            <Link to="/student/classes" className="nav-link active d-flex align-items-center py-3">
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
              <small className="d-block fw-bold">{user?.name}</small>
              <small className="text-muted">Student ID: {user?.id}</small>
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
                <h1 className="h3 fw-bold text-primary mb-1">My Classes</h1>
                <p className="text-muted mb-0">Manage your class enrollments</p>
              </div>
              <div className="col-auto">
                <span className="badge bg-primary fs-6 px-3 py-2">
                  <i className="bi bi-book me-2"></i>
                  {enrolledClasses.length} Enrolled
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow-1 py-4 px-5">
          {message && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              <i className="bi bi-check-circle me-2"></i>
              {message}
              <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
            </div>
          )}

          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="card border-0 shadow-lg rounded-3 mb-4">
            <div className="card-header bg-white border-0 py-4 px-5">
              <ul className="nav nav-tabs card-header-tabs">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'enrolled' ? 'active' : ''}`}
                    onClick={() => setActiveTab('enrolled')}
                  >
                    <i className="bi bi-bookmark-check me-2"></i>
                    Enrolled Classes ({enrolledClasses.length})
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'available' ? 'active' : ''}`}
                    onClick={() => setActiveTab('available')}
                  >
                    <i className="bi bi-plus-circle me-2"></i>
                    Available Classes ({availableClasses.length})
                  </button>
                </li>
              </ul>
            </div>

            <div className="card-body p-0">
              {/* Enrolled Classes Tab */}
              {activeTab === 'enrolled' && (
                <div className="p-4">
                  {enrolledClasses.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-book display-1 text-muted mb-3"></i>
                      <h4 className="text-muted mb-3">No Enrolled Classes</h4>
                      <p className="text-muted mb-4">You haven't enrolled in any classes yet.</p>
                      <button
                        className="btn btn-primary"
                        onClick={() => setActiveTab('available')}
                      >
                        <i className="bi bi-plus-circle me-2"></i>Browse Available Classes
                      </button>
                    </div>
                  ) : (
                    <div className="row">
                      {enrolledClasses.map((classItem) => (
                        <div key={classItem.id} className="col-lg-6 mb-4">
                          <div className="card border-0 shadow-sm h-100">
                            <div className="card-header bg-success text-white py-3">
                              <h5 className="card-title mb-0">
                                <i className="bi bi-book me-2"></i>
                                {classItem.course_name || 'Unnamed Course'}
                              </h5>
                            </div>
                            <div className="card-body">
                              <h6 className="card-subtitle mb-2 text-muted">{classItem.class_name || 'Unnamed Class'}</h6>
                              <div className="mb-3">
                                <small className="text-muted d-block">
                                  <i className="bi bi-person me-2"></i>
                                  Lecturer: {classItem.lecturer_name || 'Not assigned'}
                                </small>
                                <small className="text-muted d-block">
                                  <i className="bi bi-geo-alt me-2"></i>
                                  Venue: {classItem.venue || 'TBA'}
                                </small>
                                <small className="text-muted d-block">
                                  <i className="bi bi-clock me-2"></i>
                                  Time: {formatTime(classItem.scheduled_time)}
                                </small>
                                <small className="text-muted d-block">
                                  <i className="bi bi-calendar me-2"></i>
                                  Date: {formatDate(classItem.scheduled_time)}
                                </small>
                              </div>
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="badge bg-primary">
                                  {classItem.total_students || 0} Students
                                </span>
                                <button
                                  className="btn btn-outline-danger btn-sm"
                                  onClick={() => handleUnenroll(classItem.id)}
                                >
                                  <i className="bi bi-x-circle me-1"></i>Unenroll
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Available Classes Tab */}
              {activeTab === 'available' && (
                <div className="p-4">
                  {availableClasses.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-search display-1 text-muted mb-3"></i>
                      <h4 className="text-muted mb-3">No Available Classes</h4>
                      <p className="text-muted mb-4">There are no classes available for enrollment at the moment.</p>
                    </div>
                  ) : (
                    <div className="row">
                      {availableClasses.map((classItem) => (
                        <div key={classItem.id} className="col-lg-6 mb-4">
                          <div className="card border-0 shadow-sm h-100">
                            <div className="card-header bg-info text-white py-3">
                              <h5 className="card-title mb-0">
                                <i className="bi bi-book me-2"></i>
                                {classItem.course_name || 'Unnamed Course'}
                              </h5>
                              <small className="opacity-75">{classItem.course_code || 'No Code'}</small>
                            </div>
                            <div className="card-body">
                              <h6 className="card-subtitle mb-2 text-muted">{classItem.class_name || 'Unnamed Class'}</h6>
                              <div className="mb-3">
                                <small className="text-muted d-block">
                                  <i className="bi bi-person me-2"></i>
                                  Lecturer: {classItem.lecturer_name || 'Not assigned'}
                                </small>
                                <small className="text-muted d-block">
                                  <i className="bi bi-geo-alt me-2"></i>
                                  Venue: {classItem.venue || 'TBA'}
                                </small>
                                <small className="text-muted d-block">
                                  <i className="bi bi-clock me-2"></i>
                                  Time: {formatTime(classItem.scheduled_time)}
                                </small>
                                <small className="text-muted d-block">
                                  <i className="bi bi-people me-2"></i>
                                  Enrollment: {classItem.enrolled_students || 0}/{classItem.total_students || 0}
                                </small>
                              </div>
                              <div className="d-flex justify-content-between align-items-center">
                                {classItem.enrolled_students >= classItem.total_students ? (
                                  <span className="badge bg-warning">Class Full</span>
                                ) : classItem.is_enrolled ? (
                                  <span className="badge bg-success">Already Enrolled</span>
                                ) : (
                                  <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => handleEnroll(classItem.id)}
                                  >
                                    <i className="bi bi-plus-circle me-1"></i>Enroll
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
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

export default StudentClasses;