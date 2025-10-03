import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function LecturerReports() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [classDetails, setClassDetails] = useState(null);
  const [attendanceData, setAttendanceData] = useState(null);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [formData, setFormData] = useState({
    class_id: '',
    week: '',
    date: '',
    topic: '',
    outcomes: '',
    recommendations: '',
    actual_students: ''
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'lecturer') {
      navigate('/unauthorized');
      return;
    }
    fetchClasses();
    fetchReports();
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

  const fetchReports = async () => {
    try {
      const response = await api.get('/lecturer/reports');
      setReports(response.data);
    } catch (error) {
      console.error('Fetch reports error:', error.response?.data);
      setError('Failed to fetch reports');
    }
  };

  const fetchAttendanceForDate = async (classId, date) => {
    if (!classId || !date) return;
    
    try {
      setLoadingAttendance(true);
      
      // Use the new attendance-count endpoint
      const response = await api.get(`/lecturer/classes/${classId}/attendance-count?date=${date}`);
      const attendanceData = response.data;
      
      console.log('Attendance data for report:', attendanceData);
      
      setAttendanceData(attendanceData);
      
      // Auto-populate the actual_students field with the present count
      setFormData(prev => ({
        ...prev,
        actual_students: attendanceData.present_count.toString()
      }));
      
      setLoadingAttendance(false);
    } catch (error) {
      console.error('Fetch attendance error:', error.response?.data);
      setLoadingAttendance(false);
      // If no attendance found, set to 0 and show empty data
      setAttendanceData({
        present_count: 0,
        total_enrolled: classDetails?.total_students || 0,
        class_total_students: classDetails?.total_students || 0,
        date: date
      });
      setFormData(prev => ({
        ...prev,
        actual_students: '0'
      }));
    }
  };

  const handleClassChange = (e) => {
    const classId = e.target.value;
    setSelectedClass(classId);
    setFormData(prev => ({ ...prev, class_id: classId }));
    
    const selected = classes.find(cls => cls.id == classId);
    setClassDetails(selected);
    
    // Reset attendance data when class changes
    setAttendanceData(null);
    setFormData(prev => ({ ...prev, actual_students: '', date: '' }));
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setFormData(prev => ({
      ...prev,
      date: date,
      actual_students: '' // Clear while loading
    }));

    // Reset attendance data while loading
    setAttendanceData(null);

    // Fetch attendance data when date is selected
    if (selectedClass && date) {
      fetchAttendanceForDate(selectedClass, date);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // Validate form
    if (!formData.class_id || !formData.week || !formData.date || !formData.topic || 
        !formData.outcomes || !formData.actual_students) {
      setError('Please fill in all required fields');
      return;
    }

    if (parseInt(formData.actual_students) > parseInt(classDetails.total_students)) {
      setError('Actual students present cannot exceed total registered students');
      return;
    }

    try {
      await api.post('/lecturer/reports', {
        ...formData,
        total_students: classDetails.total_students
      });
      setMessage('Report submitted successfully!');
      setFormData({
        class_id: '',
        week: '',
        date: '',
        topic: '',
        outcomes: '',
        recommendations: '',
        actual_students: ''
      });
      setSelectedClass('');
      setClassDetails(null);
      setAttendanceData(null);
      fetchReports(); // Refresh reports list
    } catch (error) {
      console.error('Submit report error:', error.response?.data);
      setError(error.response?.data?.error || 'Failed to submit report');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getWeekOptions = () => {
    const weeks = [];
    for (let i = 1; i <= 52; i++) {
      weeks.push(i);
    }
    return weeks;
  };

  // Calculate attendance percentage
  const calculateAttendancePercentage = () => {
    if (!classDetails || !formData.actual_students) return 0;
    return Math.round((parseInt(formData.actual_students) / parseInt(classDetails.total_students)) * 100);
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
            <Link to="/lecturer/classes" className="nav-link text-white">
              <i className="bi bi-grid me-2"></i>Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/lecturer/reports" className="nav-link active">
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
          <h1 className="display-5">Submit Class Report</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>

        <main className="container my-5">
          {error && (
            <div className="alert alert-danger" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}
          {message && (
            <div className="alert alert-success" role="alert">
              <i className="bi bi-check-circle me-2"></i>
              {message}
            </div>
          )}

          {/* Report Submission Form */}
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">
                <i className="bi bi-file-earmark-plus me-2"></i>New Class Report
              </h3>
              
              <form onSubmit={handleSubmit}>
                {/* Class Selection */}
                <div className="row mb-4">
                  <div className="col-md-6">
                    <label className="form-label fw-bold">
                      <i className="bi bi-grid me-2"></i>Select Class *
                    </label>
                    <select
                      className="form-select"
                      value={selectedClass}
                      onChange={handleClassChange}
                      required
                    >
                      <option value="">Choose a class...</option>
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name} - {cls.course_name} ({cls.course_code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Class Details Display */}
                {classDetails && (
                  <div className="card bg-light mb-4">
                    <div className="card-body">
                      <h5 className="card-title">
                        <i className="bi bi-info-circle me-2"></i>Class Information
                      </h5>
                      <div className="row">
                        <div className="col-md-3">
                          <strong>Faculty:</strong><br />
                          {classDetails.faculty_name}
                        </div>
                        <div className="col-md-3">
                          <strong>Stream:</strong><br />
                          {classDetails.stream_name}
                        </div>
                        <div className="col-md-3">
                          <strong>Program:</strong><br />
                          {classDetails.program_name}
                        </div>
                        <div className="col-md-3">
                          <strong>Course:</strong><br />
                          {classDetails.course_name} ({classDetails.course_code})
                        </div>
                      </div>
                      <div className="row mt-2">
                        <div className="col-md-3">
                          <strong>Venue:</strong><br />
                          {classDetails.venue}
                        </div>
                        <div className="col-md-3">
                          <strong>Scheduled Time:</strong><br />
                          {classDetails.scheduled_time}
                        </div>
                        <div className="col-md-3">
                          <strong>Total Students:</strong><br />
                          {classDetails.total_students}
                        </div>
                        <div className="col-md-3">
                          <strong>Lecturer:</strong><br />
                          {user?.name}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Report Details */}
                {classDetails && (
                  <>
                    <div className="row mb-3">
                      <div className="col-md-3">
                        <label className="form-label fw-bold">Week of Reporting *</label>
                        <select
                          className="form-select"
                          name="week"
                          value={formData.week}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select week...</option>
                          {getWeekOptions().map(week => (
                            <option key={week} value={week}>Week {week}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3">
                        <label className="form-label fw-bold">Date of Lecture *</label>
                        <input
                          type="date"
                          className="form-control"
                          name="date"
                          value={formData.date}
                          onChange={handleDateChange}
                          required
                        />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label fw-bold">
                          Students Present *
                          {loadingAttendance && (
                            <span className="spinner-border spinner-border-sm ms-2" role="status"></span>
                          )}
                        </label>
                        <input
                          type="number"
                          className="form-control"
                          name="actual_students"
                          value={formData.actual_students}
                          onChange={handleInputChange}
                          min="0"
                          max={classDetails.total_students}
                          required
                          placeholder="Auto-filled from attendance"
                        />
                        <div className="form-text">
                          {formData.actual_students !== '' ? (
                            <>
                              <span className={`badge bg-${calculateAttendancePercentage() >= 70 ? 'success' : calculateAttendancePercentage() >= 50 ? 'warning' : 'danger'}`}>
                                {calculateAttendancePercentage()}% attendance
                              </span>
                              {' '} • {formData.actual_students} of {classDetails.total_students} students
                            </>
                          ) : (
                            'Will auto-populate from marked attendance'
                          )}
                        </div>
                      </div>
                      <div className="col-md-3">
                        <label className="form-label fw-bold">Total Registered Students</label>
                        <input
                          type="number"
                          className="form-control"
                          value={classDetails.total_students}
                          disabled
                          style={{backgroundColor: '#e9ecef'}}
                        />
                        <div className="form-text">Automatically populated</div>
                      </div>
                    </div>

                    {/* Attendance Summary */}
                    {formData.date && attendanceData && (
                      <div className="card mb-3 border-primary">
                        <div className="card-header bg-primary text-white">
                          <i className="bi bi-clipboard-check me-2"></i>
                          Attendance Summary for {formData.date}
                          {loadingAttendance && (
                            <span className="spinner-border spinner-border-sm ms-2" role="status"></span>
                          )}
                        </div>
                        <div className="card-body">
                          <div className="row">
                            <div className="col-md-4">
                              <strong>Present Students:</strong> 
                              <span className="badge bg-success ms-2 fs-6">
                                {attendanceData.present_count}
                              </span>
                            </div>
                            <div className="col-md-4">
                              <strong>Total Enrolled:</strong>
                              <span className="badge bg-info ms-2 fs-6">
                                {attendanceData.total_enrolled}
                              </span>
                            </div>
                            <div className="col-md-4">
                              <strong>Attendance Rate:</strong>
                              <span className={`badge ${
                                calculateAttendancePercentage() >= 70 ? 'bg-success' : 
                                calculateAttendancePercentage() >= 50 ? 'bg-warning' : 'bg-danger'
                              } ms-2 fs-6`}>
                                {calculateAttendancePercentage()}%
                              </span>
                            </div>
                          </div>
                          {attendanceData.present_count === 0 && (
                            <div className="alert alert-warning mt-2 mb-0">
                              <i className="bi bi-exclamation-triangle me-2"></i>
                              No attendance marked for this date. Please mark attendance in the Monitoring section first.
                            </div>
                          )}
                          {attendanceData.present_count > 0 && attendanceData.total_enrolled < classDetails.total_students && (
                            <div className="alert alert-info mt-2 mb-0">
                              <i className="bi bi-info-circle me-2"></i>
                              {classDetails.total_students - attendanceData.total_enrolled} students not enrolled in this class.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mb-3">
                      <label className="form-label fw-bold">Topic Taught *</label>
                      <textarea
                        className="form-control"
                        name="topic"
                        value={formData.topic}
                        onChange={handleInputChange}
                        rows="3"
                        placeholder="Enter the main topic covered in this lecture..."
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Learning Outcomes *</label>
                      <textarea
                        className="form-control"
                        name="outcomes"
                        value={formData.outcomes}
                        onChange={handleInputChange}
                        rows="4"
                        placeholder="Describe what students should be able to do after this lecture..."
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold">Lecturer's Recommendations</label>
                      <textarea
                        className="form-control"
                        name="recommendations"
                        value={formData.recommendations}
                        onChange={handleInputChange}
                        rows="3"
                        placeholder="Any recommendations for improvement, follow-up actions, or notes for next class..."
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-primary btn-lg"
                      disabled={loadingAttendance}
                    >
                      {loadingAttendance ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Loading Attendance...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send me-2"></i>Submit Report
                        </>
                      )}
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>

          {/* Reports History */}
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">
                <i className="bi bi-clock-history me-2"></i>Report History
              </h3>
              {reports.length === 0 ? (
                <div className="alert alert-info">
                  <i className="bi bi-info-circle me-2"></i>
                  No reports submitted yet.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>Week</th>
                        <th>Date</th>
                        <th>Class</th>
                        <th>Topic</th>
                        <th>Students</th>
                        <th>Status</th>
                        <th>Submitted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map((report) => (
                        <tr key={report.id}>
                          <td>Week {report.week}</td>
                          <td>{report.date}</td>
                          <td>{report.class_name}</td>
                          <td>
                            <span 
                              className="d-inline-block text-truncate" 
                              style={{maxWidth: '200px'}}
                              title={report.topic}
                            >
                              {report.topic}
                            </span>
                          </td>
                          <td>{report.actual_students}/{report.total_students}</td>
                          <td>
                            <span className={`badge ${report.feedback ? 'bg-success' : 'bg-warning'}`}>
                              {report.feedback ? (
                                <>
                                  <i className="bi bi-check-circle me-1"></i>
                                  Reviewed
                                </>
                              ) : (
                                <>
                                  <i className="bi bi-clock me-1"></i>
                                  Pending
                                </>
                              )}
                            </span>
                          </td>
                          <td>{new Date(report.created_at).toLocaleDateString()}</td>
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

export default LecturerReports;