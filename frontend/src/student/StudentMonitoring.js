import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const StudentMonitoring = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [attendanceData, setAttendanceData] = useState([]);
  const [classReports, setClassReports] = useState([]);
  const [progressStats, setProgressStats] = useState({
    overallAttendance: 0,
    classesAttended: 0,
    totalClasses: 0,
    averageRating: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('attendance');
  const [selectedClass, setSelectedClass] = useState('');

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      setLoading(true);

      // Fetch attendance data
      const attendanceResponse = await api.get('/student/monitoring/attendance');
      setAttendanceData(attendanceResponse.data);

      // Fetch class reports
      const reportsResponse = await api.get('/student/monitoring/reports');
      setClassReports(reportsResponse.data);

      // Fetch progress statistics
      const statsResponse = await api.get('/student/monitoring/stats');
      setProgressStats(statsResponse.data);

      setLoading(false);
    } catch (error) {
      console.error('Fetch monitoring data error:', error.response?.data);
      setLoading(false);
    }
  };

  const calculateAttendancePercentage = (actual, total) => {
    if (!total) return 0;
    return Math.round((actual / total) * 100);
  };

  const getAttendanceStatus = (percentage) => {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'danger';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (datetime) => {
    if (!datetime) return 'TBA';
    return new Date(datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredReports = selectedClass 
    ? classReports.filter(report => report.class_id == selectedClass)
    : classReports;

  const uniqueClasses = [...new Set(classReports.map(report => ({
    id: report.class_id,
    name: report.class_name
  })))];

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
            <Link to="/student/monitoring" className="nav-link active d-flex align-items-center py-3">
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
                <h1 className="h3 fw-bold text-primary mb-1">Progress Monitoring</h1>
                <p className="text-muted mb-0">Track your academic progress and attendance</p>
              </div>
              <div className="col-auto">
                <span className="badge bg-primary fs-6 px-3 py-2">
                  <i className="bi bi-graph-up me-2"></i>
                  {progressStats.overallAttendance}% Overall
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow-1 py-4 px-5">
          {/* Progress Overview Cards */}
          <div className="row mb-5">
            <div className="col-md-3 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-check-circle display-4 text-success mb-3"></i>
                  <h3 className="fw-bold text-success">{progressStats.overallAttendance}%</h3>
                  <p className="text-muted mb-0">Overall Attendance</p>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-people display-4 text-primary mb-3"></i>
                  <h3 className="fw-bold text-primary">{progressStats.classesAttended}</h3>
                  <p className="text-muted mb-0">Classes Attended</p>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-calendar-check display-4 text-info mb-3"></i>
                  <h3 className="fw-bold text-info">{progressStats.totalClasses}</h3>
                  <p className="text-muted mb-0">Total Classes</p>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <i className="bi bi-star display-4 text-warning mb-3"></i>
                  <h3 className="fw-bold text-warning">{progressStats.averageRating}/5</h3>
                  <p className="text-muted mb-0">Avg. Lecturer Rating</p>
                </div>
              </div>
            </div>
          </div>

          {/* Monitoring Tabs */}
          <div className="card border-0 shadow-lg rounded-3">
            <div className="card-header bg-white border-0 py-4 px-5">
              <ul className="nav nav-tabs card-header-tabs">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'attendance' ? 'active' : ''}`}
                    onClick={() => setActiveTab('attendance')}
                  >
                    <i className="bi bi-calendar-check me-2"></i>
                    Attendance History
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'reports' ? 'active' : ''}`}
                    onClick={() => setActiveTab('reports')}
                  >
                    <i className="bi bi-clipboard-data me-2"></i>
                    Class Reports
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'progress' ? 'active' : ''}`}
                    onClick={() => setActiveTab('progress')}
                  >
                    <i className="bi bi-graph-up me-2"></i>
                    Progress Analytics
                  </button>
                </li>
              </ul>
            </div>

            <div className="card-body p-0">
              {/* Attendance History Tab */}
              {activeTab === 'attendance' && (
                <div className="p-4">
                  <h5 className="card-title mb-4">
                    <i className="bi bi-calendar-check me-2 text-primary"></i>
                    Your Attendance History
                  </h5>
                  
                  {attendanceData.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-calendar-x display-1 text-muted mb-3"></i>
                      <h4 className="text-muted mb-3">No Attendance Records</h4>
                      <p className="text-muted mb-4">Your attendance records will appear here once classes start.</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead className="table-light">
                          <tr>
                            <th>Date</th>
                            <th>Class</th>
                            <th>Course</th>
                            <th>Lecturer</th>
                            <th>Present</th>
                            <th>Total</th>
                            <th>Percentage</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendanceData.map((record, index) => {
                            const percentage = calculateAttendancePercentage(record.actual_students, record.total_students);
                            const status = getAttendanceStatus(percentage);
                            return (
                              <tr key={index}>
                                <td>{formatDate(record.date)}</td>
                                <td>
                                  <strong>{record.class_name}</strong>
                                </td>
                                <td>{record.course_name}</td>
                                <td>{record.lecturer_name}</td>
                                <td>{record.actual_students}</td>
                                <td>{record.total_students}</td>
                                <td>
                                  <span className={`badge bg-${status}`}>
                                    {percentage}%
                                  </span>
                                </td>
                                <td>
                                  {percentage >= 75 ? (
                                    <span className="badge bg-success">Good</span>
                                  ) : percentage >= 50 ? (
                                    <span className="badge bg-warning">Fair</span>
                                  ) : (
                                    <span className="badge bg-danger">Poor</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Class Reports Tab */}
              {activeTab === 'reports' && (
                <div className="p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="card-title mb-0">
                      <i className="bi bi-clipboard-data me-2 text-primary"></i>
                      Class Lecture Reports
                    </h5>
                    <div className="d-flex gap-3 align-items-center">
                      <select
                        className="form-select form-select-sm"
                        style={{ width: '200px' }}
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                      >
                        <option value="">All Classes</option>
                        {uniqueClasses.map((classItem) => (
                          <option key={classItem.id} value={classItem.id}>
                            {classItem.name}
                          </option>
                        ))}
                      </select>
                      <span className="text-muted">
                        {filteredReports.length} report(s)
                      </span>
                    </div>
                  </div>

                  {filteredReports.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-clipboard-x display-1 text-muted mb-3"></i>
                      <h4 className="text-muted mb-3">No Reports Available</h4>
                      <p className="text-muted mb-4">
                        {selectedClass ? 'No reports found for the selected class.' : 'No class reports available yet.'}
                      </p>
                    </div>
                  ) : (
                    <div className="row">
                      {filteredReports.map((report, index) => (
                        <div key={index} className="col-lg-6 mb-4">
                          <div className="card border-0 shadow-sm h-100">
                            <div className="card-header bg-light">
                              <div className="d-flex justify-content-between align-items-center">
                                <h6 className="card-title mb-0">{report.course_name}</h6>
                                <span className="badge bg-primary">Week {report.week}</span>
                              </div>
                              <small className="text-muted">{report.class_name}</small>
                            </div>
                            <div className="card-body">
                              <div className="mb-3">
                                <strong>Topic:</strong>
                                <p className="mb-1">{report.topic}</p>
                              </div>
                              
                              <div className="mb-3">
                                <strong>Learning Outcomes:</strong>
                                <p className="mb-1 text-muted">{report.outcomes}</p>
                              </div>

                              <div className="mb-3">
                                <strong>Recommendations:</strong>
                                <p className="mb-1 text-muted">{report.recommendations}</p>
                              </div>

                              {report.feedback && (
                                <div className="mb-3">
                                  <strong className="text-info">PRL Feedback:</strong>
                                  <p className="mb-1 text-info">{report.feedback}</p>
                                </div>
                              )}

                              <div className="row text-center">
                                <div className="col-4">
                                  <small className="text-muted d-block">Date</small>
                                  <strong>{formatDate(report.date)}</strong>
                                </div>
                                <div className="col-4">
                                  <small className="text-muted d-block">Attendance</small>
                                  <strong>{report.actual_students}/{report.total_students}</strong>
                                </div>
                                <div className="col-4">
                                  <small className="text-muted d-block">Percentage</small>
                                  <strong className={`text-${getAttendanceStatus(calculateAttendancePercentage(report.actual_students, report.total_students))}`}>
                                    {calculateAttendancePercentage(report.actual_students, report.total_students)}%
                                  </strong>
                                </div>
                              </div>
                            </div>
                            <div className="card-footer bg-transparent">
                              <small className="text-muted">
                                Reported by: {report.lecturer_name}
                              </small>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Progress Analytics Tab */}
              {activeTab === 'progress' && (
                <div className="p-4">
                  <h5 className="card-title mb-4">
                    <i className="bi bi-graph-up me-2 text-primary"></i>
                    Progress Analytics
                  </h5>

                  <div className="row">
                    <div className="col-lg-8 mb-4">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header bg-light">
                          <h6 className="card-title mb-0">Attendance Trend</h6>
                        </div>
                        <div className="card-body">
                          <div className="text-center py-5">
                            <i className="bi bi-bar-chart display-1 text-muted mb-3"></i>
                            <h5 className="text-muted">Attendance Analytics</h5>
                            <p className="text-muted">
                              Your attendance trend visualization will appear here once more data is available.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-lg-4 mb-4">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header bg-light">
                          <h6 className="card-title mb-0">Performance Summary</h6>
                        </div>
                        <div className="card-body">
                          <div className="mb-4">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span>Attendance Rate</span>
                              <strong className="text-success">{progressStats.overallAttendance}%</strong>
                            </div>
                            <div className="progress" style={{ height: '8px' }}>
                              <div 
                                className="progress-bar bg-success" 
                                style={{ width: `${progressStats.overallAttendance}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="mb-4">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span>Class Participation</span>
                              <strong className="text-primary">{progressStats.classesAttended}/{progressStats.totalClasses}</strong>
                            </div>
                            <div className="progress" style={{ height: '8px' }}>
                              <div 
                                className="progress-bar bg-primary" 
                                style={{ width: `${(progressStats.classesAttended / progressStats.totalClasses) * 100}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="mb-4">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span>Lecturer Rating</span>
                              <strong className="text-warning">{progressStats.averageRating}/5</strong>
                            </div>
                            <div className="progress" style={{ height: '8px' }}>
                              <div 
                                className="progress-bar bg-warning" 
                                style={{ width: `${(progressStats.averageRating / 5) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-12">
                      <div className="card border-0 shadow-sm">
                        <div className="card-header bg-light">
                          <h6 className="card-title mb-0">Recommendations</h6>
                        </div>
                        <div className="card-body">
                          {progressStats.overallAttendance >= 80 ? (
                            <div className="alert alert-success">
                              <i className="bi bi-check-circle me-2"></i>
                              <strong>Excellent!</strong> Your attendance is outstanding. Keep up the good work!
                            </div>
                          ) : progressStats.overallAttendance >= 60 ? (
                            <div className="alert alert-warning">
                              <i className="bi bi-exclamation-triangle me-2"></i>
                              <strong>Good effort!</strong> Your attendance is satisfactory. Consider improving to reach 80% or higher.
                            </div>
                          ) : (
                            <div className="alert alert-danger">
                              <i className="bi bi-exclamation-circle me-2"></i>
                              <strong>Attention needed!</strong> Your attendance is below expected levels. Please prioritize class attendance.
                            </div>
                          )}

                          <div className="row">
                            <div className="col-md-6">
                              <h6>Tips for Success:</h6>
                              <ul className="text-muted">
                                <li>Attend all scheduled classes regularly</li>
                                <li>Review class materials before each session</li>
                                <li>Participate actively in class discussions</li>
                                <li>Seek help from lecturers when needed</li>
                              </ul>
                            </div>
                            <div className="col-md-6">
                              <h6>Resources:</h6>
                              <ul className="text-muted">
                                <li>Access course materials online</li>
                                <li>Join study groups with classmates</li>
                                <li>Utilize library resources</li>
                                <li>Schedule consultations with lecturers</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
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

export default StudentMonitoring;