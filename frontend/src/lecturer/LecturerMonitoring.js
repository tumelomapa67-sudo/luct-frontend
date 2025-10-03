import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function LecturerMonitoring() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClasses();
    fetchMonitoringData();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/lecturer/classes'); // REMOVED /api prefix
      setClasses(response.data);
    } catch (error) {
      console.error('Fetch classes error:', error.response?.data);
      setError('Failed to fetch classes');
    }
  };

  const fetchMonitoringData = async () => {
    try {
      const response = await api.get('/lecturer/monitoring'); // REMOVED /api prefix
      setReports(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch monitoring data error:', error.response?.data);
      setError('Failed to fetch monitoring data');
      setLoading(false);
    }
  };

  const fetchClassAttendance = async (classId) => {
    try {
      const response = await api.get(`/lecturer/classes/${classId}/attendance`); // REMOVED /api prefix
      setAttendance(response.data);
      setSelectedClass(classId);
    } catch (error) {
      console.error('Fetch attendance error:', error.response?.data);
      setError('Failed to fetch attendance data');
    }
  };

  const handleMarkAttendance = async (classId, studentId, present) => {
    try {
      await api.post('/lecturer/attendance', { // REMOVED /api prefix
        class_id: classId,
        student_id: studentId,
        present: present,
        date: new Date().toISOString().split('T')[0]
      });
      setMessage('Attendance marked successfully');
      // Refresh attendance data
      if (selectedClass === classId) {
        fetchClassAttendance(classId);
      }
    } catch (error) {
      console.error('Mark attendance error:', error.response?.data);
      setError('Failed to mark attendance');
    }
  };

  const handleBulkAttendance = async (classId, presentStudents) => {
    try {
      await api.post('/lecturer/attendance/bulk', { // REMOVED /api prefix
        class_id: classId,
        present_students: presentStudents,
        date: new Date().toISOString().split('T')[0]
      });
      setMessage('Bulk attendance marked successfully');
      if (selectedClass === classId) {
        fetchClassAttendance(classId);
      }
    } catch (error) {
      console.error('Bulk attendance error:', error.response?.data);
      setError('Failed to mark bulk attendance');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Calculate attendance statistics
  const calculateStats = () => {
    const totalClasses = reports.length;
    const totalStudents = reports.reduce((sum, report) => sum + report.total_students, 0);
    const averageAttendance = totalClasses > 0 
      ? (reports.reduce((sum, report) => sum + report.actual_students, 0) / totalClasses).toFixed(1)
      : 0;
    
    return { totalClasses, totalStudents, averageAttendance };
  };

  const stats = calculateStats();

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <div className="d-flex flex-column flex-shrink-0 p-4 bg-dark text-white shadow-lg" style={{ width: '280px' }}>
        <div className="text-center mb-4">
          <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
            <i className="bi bi-person-check fs-4"></i>
          </div>
          <h5 className="fw-bold mb-1">Lecturer Panel</h5>
          <small className="text-muted">Teaching Dashboard</small>
        </div>
        
        <hr className="my-3" />
        
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-2">
            <Link to="/lecturer" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-house me-3 fs-5"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/lecturer/classes" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-grid me-3 fs-5"></i>
              <span>My Classes</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/lecturer/reports" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-file-earmark-text me-3 fs-5"></i>
              <span>My Reports</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/lecturer/monitoring" className="nav-link active d-flex align-items-center py-3">
              <i className="bi bi-eye me-3 fs-5"></i>
              <span>Monitoring</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/lecturer/ratings" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-star me-3 fs-5"></i>
              <span>My Ratings</span>
            </Link>
          </li>
        </ul>
        
        <hr className="my-4" />
        
        <div className="mt-auto">
          <div className="d-flex align-items-center mb-3 p-2 bg-dark rounded">
            <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
              <i className="bi bi-person-fill text-white"></i>
            </div>
            <div>
              <small className="d-block fw-bold">{user?.name}</small>
              <small className="text-muted">ID: {user?.id}</small>
            </div>
          </div>
          <button className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center py-2" onClick={handleLogout}>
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
                <h1 className="h3 fw-bold text-primary mb-1">Class Monitoring & Attendance</h1>
                <p className="text-muted mb-0">Track student attendance and class performance</p>
              </div>
              <div className="col-auto">
                <div className="d-flex align-items-center">
                  <span className="badge bg-primary fs-6 me-3 px-3 py-2">
                    <i className="bi bi-people me-2"></i>
                    {stats.totalClasses} Classes
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow-1 py-4 px-5">
          {error && (
            <div className="alert alert-danger d-flex align-items-center mb-4 shadow-sm" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-3 fs-5"></i>
              <div>{error}</div>
            </div>
          )}
          
          {message && (
            <div className="alert alert-success d-flex align-items-center mb-4 shadow-sm" role="alert">
              <i className="bi bi-check-circle-fill me-3 fs-5"></i>
              <div>{message}</div>
            </div>
          )}

          {/* Statistics Cards */}
          <div className="row mb-5">
            <div className="col-md-4 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-building display-4 text-primary mb-3"></i>
                  <h3 className="fw-bold text-primary">{stats.totalClasses}</h3>
                  <p className="text-muted mb-0">Total Classes</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-people display-4 text-success mb-3"></i>
                  <h3 className="fw-bold text-success">{stats.totalStudents}</h3>
                  <p className="text-muted mb-0">Total Students</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-graph-up display-4 text-info mb-3"></i>
                  <h3 className="fw-bold text-info">{stats.averageAttendance}</h3>
                  <p className="text-muted mb-0">Avg Attendance</p>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            {/* Classes List */}
            <div className="col-lg-6 mb-4">
              <div className="card border-0 shadow-lg rounded-3 h-100">
                <div className="card-header bg-primary text-white py-4 px-5">
                  <h3 className="card-title mb-0 fw-bold">
                    <i className="bi bi-grid me-2"></i>My Classes
                  </h3>
                </div>
                <div className="card-body p-0">
                  {classes.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-building display-1 text-muted mb-3"></i>
                      <h4 className="text-muted mb-3">No Classes Assigned</h4>
                      <p className="text-muted mb-4">You haven't been assigned to any classes yet.</p>
                    </div>
                  ) : (
                    <div className="list-group list-group-flush">
                      {classes.map((classItem) => (
                        <div
                          key={classItem.id}
                          className={`list-group-item list-group-item-action p-4 cursor-pointer ${
                            selectedClass === classItem.id ? 'bg-light' : ''
                          }`}
                          onClick={() => fetchClassAttendance(classItem.id)}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <h6 className="fw-bold text-dark mb-1">{classItem.name}</h6>
                              <p className="text-muted mb-1">{classItem.course_name} ({classItem.course_code})</p>
                              <small className="text-muted">
                                <i className="bi bi-geo-alt me-1"></i>{classItem.venue} • 
                                <i className="bi bi-clock me-1 ms-2"></i>{classItem.scheduled_time}
                              </small>
                            </div>
                            <div className="text-end">
                              <span className="badge bg-primary">{classItem.total_students} students</span>
                              <div>
                                <small className="text-muted">Click to view attendance</small>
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

            {/* Attendance and Reports */}
            <div className="col-lg-6">
              {/* Attendance Panel */}
              <div className="card border-0 shadow-lg rounded-3 mb-4">
                <div className="card-header bg-success text-white py-4 px-5">
                  <h3 className="card-title mb-0 fw-bold">
                    <i className="bi bi-clipboard-check me-2"></i>
                    {selectedClass ? 'Class Attendance' : 'Select a Class'}
                  </h3>
                </div>
                <div className="card-body p-0">
                  {!selectedClass ? (
                    <div className="text-center py-5">
                      <i className="bi bi-mouse display-1 text-muted mb-3"></i>
                      <p className="text-muted">Select a class from the left to view and mark attendance</p>
                    </div>
                  ) : attendance.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-people display-1 text-muted mb-3"></i>
                      <p className="text-muted">No attendance data available for this class</p>
                      <button className="btn btn-primary mt-2">
                        <i className="bi bi-plus-circle me-2"></i>Add Students
                      </button>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                          <tr>
                            <th className="px-4 py-3 fw-semibold text-dark border-0">Student ID</th>
                            <th className="px-4 py-3 fw-semibold text-dark border-0">Name</th>
                            <th className="px-4 py-3 fw-semibold text-dark border-0">Today's Attendance</th>
                            <th className="px-4 py-3 fw-semibold text-dark border-0">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendance.map((student) => (
                            <tr key={student.id} className="border-bottom">
                              <td className="px-4 py-3 fw-medium">{student.id}</td>
                              <td className="px-4 py-3">{student.name}</td>
                              <td className="px-4 py-3">
                                {student.today_attendance ? (
                                  <span className="badge bg-success">
                                    <i className="bi bi-check-circle me-1"></i>Present
                                  </span>
                                ) : (
                                  <span className="badge bg-danger">
                                    <i className="bi bi-x-circle me-1"></i>Absent
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="btn-group btn-group-sm">
                                  <button
                                    className="btn btn-outline-success"
                                    onClick={() => handleMarkAttendance(selectedClass, student.id, true)}
                                  >
                                    <i className="bi bi-check"></i> Present
                                  </button>
                                  <button
                                    className="btn btn-outline-danger"
                                    onClick={() => handleMarkAttendance(selectedClass, student.id, false)}
                                  >
                                    <i className="bi bi-x"></i> Absent
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Reports */}
              <div className="card border-0 shadow-lg rounded-3">
                <div className="card-header bg-info text-white py-4 px-5">
                  <h3 className="card-title mb-0 fw-bold">
                    <i className="bi bi-file-text me-2"></i>Recent Reports
                  </h3>
                </div>
                <div className="card-body p-0">
                  {reports.length === 0 ? (
                    <div className="text-center py-4">
                      <p className="text-muted mb-0">No reports submitted yet</p>
                    </div>
                  ) : (
                    <div className="list-group list-group-flush">
                      {reports.slice(0, 5).map((report) => (
                        <div key={report.id} className="list-group-item p-3">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h6 className="fw-bold mb-1">{report.class_name}</h6>
                              <p className="text-muted mb-1 small">Week {report.week} • {report.date}</p>
                              <span className="badge bg-primary">{report.actual_students}/{report.total_students} attended</span>
                            </div>
                            <span className={`badge ${report.feedback ? 'bg-success' : 'bg-warning'}`}>
                              {report.feedback ? 'Reviewed' : 'Pending'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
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
}

export default LecturerMonitoring;