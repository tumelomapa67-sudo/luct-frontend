import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageClassesPRL() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState('');
  const [lecturerId, setLecturerId] = useState('');
  const [totalStudents, setTotalStudents] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchClasses();
    fetchCourses();
    fetchLecturers();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/prl/classes');
      setClasses(response.data);
    } catch (error) {
      console.error('Fetch classes error:', error.response?.data);
      alert('Failed to fetch classes');
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await api.get('/prl/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Fetch courses error:', error.response?.data);
      alert('Failed to fetch courses');
    }
  };

  const fetchLecturers = async () => {
    try {
      const response = await api.get('/prl/lecturers');
      setLecturers(response.data);
    } catch (error) {
      console.error('Fetch lecturers error:', error.response?.data);
      alert('Failed to fetch lecturers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const classData = { 
        name, 
        course_id: courseId, 
        lecturer_id: lecturerId, 
        total_students: parseInt(totalStudents) 
      };
      
      if (editingId) {
        await api.put(`/classes/${editingId}`, classData);
        alert('Class updated successfully');
      } else {
        await api.post('/classes', classData);
        alert('Class created successfully');
      }
      
      // Reset form
      setName('');
      setCourseId('');
      setLecturerId('');
      setTotalStudents('');
      setEditingId(null);
      fetchClasses();
    } catch (error) {
      console.error('Error submitting class:', error.response?.data);
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (cls) => {
    setName(cls.name);
    setCourseId(cls.course_id);
    setLecturerId(cls.lecturer_id);
    setTotalStudents(cls.total_students);
    setEditingId(cls.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      try {
        await api.delete(`/classes/${id}`);
        fetchClasses();
      } catch (error) {
        console.error('Delete class error:', error.response?.data);
        alert('Failed to delete class');
      }
    }
  };

  const handleGenerateTimetable = async () => {
    if (window.confirm('Generate timetable for all classes? This will automatically assign venues and times.')) {
      try {
        const response = await api.post('/prl/generate-timetable');
        alert('Timetable generated successfully!');
        fetchClasses(); // Refresh to show updated venue and time
      } catch (error) {
        console.error('Generate timetable error:', error.response?.data);
        alert(error.response?.data?.error || 'Failed to generate timetable');
      }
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
            <Link to="/prl/view-reports" className="nav-link text-white">
              <i className="bi bi-file-earmark-text me-2"></i>View Reports
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/monitoring" className="nav-link text-white">
              <i className="bi bi-eye me-2"></i>Monitoring
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/manage-classes" className="nav-link active">
              <i className="bi bi-grid me-2"></i>Manage Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/timetable" className="nav-link text-white">
              <i className="bi bi-calendar-week me-2"></i>Timetable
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
          <div className="container">
            <div className="row align-items-center">
              <div className="col">
                <h1 className="display-5">Manage Classes</h1>
                <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
              </div>
              <div className="col-auto">
                <button 
                  className="btn btn-success"
                  onClick={handleGenerateTimetable}
                >
                  <i className="bi bi-calendar-plus me-2"></i>Generate Timetable
                </button>
              </div>
            </div>
          </div>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">
                <i className="bi bi-plus-circle me-2"></i>
                {editingId ? 'Edit Class' : 'Create New Class'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-grid me-2"></i>Class Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., BSCBIT2025-A"
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-book me-2"></i>Course
                    </label>
                    <select
                      className="form-control"
                      value={courseId}
                      onChange={(e) => setCourseId(e.target.value)}
                      required
                    >
                      <option value="">Select a course</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.name} ({course.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-person me-2"></i>Lecturer
                    </label>
                    <select
                      className="form-control"
                      value={lecturerId}
                      onChange={(e) => setLecturerId(e.target.value)}
                      required
                    >
                      <option value="">Select a lecturer</option>
                      {lecturers.map((lecturer) => (
                        <option key={lecturer.id} value={lecturer.id}>
                          {lecturer.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-people me-2"></i>Class Capacity
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      value={totalStudents}
                      onChange={(e) => setTotalStudents(e.target.value)}
                      placeholder="Maximum number of students"
                      min="1"
                      required
                    />
                    <div className="form-text">
                      This determines how many students can enroll in this class
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <div className="alert alert-info">
                    <i className="bi bi-info-circle me-2"></i>
                    <strong>Note:</strong> Venue and schedule will be automatically assigned when you generate the timetable.
                  </div>
                </div>
                <button type="submit" className="btn btn-primary me-2">
                  <i className="bi bi-save me-2"></i>
                  {editingId ? 'Update Class' : 'Create Class'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setName('');
                      setCourseId('');
                      setLecturerId('');
                      setTotalStudents('');
                      setEditingId(null);
                    }}
                  >
                    <i className="bi bi-x-circle me-2"></i>Cancel
                  </button>
                )}
              </form>
            </div>
          </div>

          <div className="card shadow">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className="card-title mb-0">
                  <i className="bi bi-list-ul me-2"></i>Class List
                </h3>
                <span className="badge bg-primary fs-6">
                  {classes.length} Classes
                </span>
              </div>
              
              {classes.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-grid display-1 text-muted mb-3"></i>
                  <h4 className="text-muted">No Classes Created</h4>
                  <p className="text-muted">Create your first class to get started.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-dark">
                      <tr>
                        <th>Class Name</th>
                        <th>Course</th>
                        <th>Lecturer</th>
                        <th>Capacity</th>
                        <th>Venue</th>
                        <th>Schedule</th>
                        <th>Enrolled</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classes.map((cls) => (
                        <tr key={cls.id}>
                          <td>
                            <strong>{cls.name}</strong>
                          </td>
                          <td>
                            <div>
                              <strong>{cls.course_name}</strong>
                              <br />
                              <small className="text-muted">{cls.course_code}</small>
                            </div>
                          </td>
                          <td>
                            {cls.lecturer_name || (
                              <span className="text-warning">
                                <i className="bi bi-exclamation-triangle me-1"></i>
                                Not Assigned
                              </span>
                            )}
                          </td>
                          <td>
                            <span className="badge bg-info">{cls.total_students}</span>
                          </td>
                          <td>
                            {cls.venue ? (
                              <span className="badge bg-success">{cls.venue}</span>
                            ) : (
                              <span className="text-muted">Not Scheduled</span>
                            )}
                          </td>
                          <td>
                            {cls.scheduled_time ? (
                              <span>{new Date(cls.scheduled_time).toLocaleString()}</span>
                            ) : (
                              <span className="text-muted">Not Scheduled</span>
                            )}
                          </td>
                          <td>
                            <span className="badge bg-secondary">
                              {cls.enrolled_students || 0} enrolled
                            </span>
                          </td>
                          <td>
                            <div className="btn-group">
                              <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => handleEdit(cls)}
                                title="Edit Class"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => handleDelete(cls.id)}
                                title="Delete Class"
                              >
                                <i className="bi bi-trash"></i>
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
        </main>
        <footer className="bg-dark text-white text-center py-3">
          <p>&copy; 2025 LUCT Reporting System. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}

export default ManageClassesPRL;