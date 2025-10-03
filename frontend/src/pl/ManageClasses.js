import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageClasses() {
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
      const response = await api.get('/classes');
      setClasses(response.data);
    } catch (error) {
      alert('Failed to fetch classes');
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses');
      setCourses(response.data);
    } catch (error) {
      alert('Failed to fetch courses');
    }
  };

  const fetchLecturers = async () => {
    try {
      const response = await api.get('/pl/lecturers');
      setLecturers(response.data);
    } catch (error) {
      alert('Failed to fetch lecturers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { 
        lecturer_id: lecturerId, 
        total_students: parseInt(totalStudents) 
        // Only allow updating lecturer and capacity
      };
      
      await api.put(`/classes/${editingId}`, data);
      alert('Class updated successfully');
      
      // Reset form
      setName('');
      setCourseId('');
      setLecturerId('');
      setTotalStudents('');
      setEditingId(null);
      fetchClasses();
    } catch (error) {
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (cls) => {
    setName(cls.name);
    setCourseId(cls.course_id);
    setLecturerId(cls.lecturer_id);
    setTotalStudents(cls.total_students || '');
    setEditingId(cls.id);
  };

  const handleCancelEdit = () => {
    setName('');
    setCourseId('');
    setLecturerId('');
    setTotalStudents('');
    setEditingId(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="d-flex min-vh-100">
      <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
        <h4 className="text-center">
          <i className="bi bi-person-gear me-2"></i>Program Leader Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/pl/manage-courses" className="nav-link text-white">
              <i className="bi bi-book me-2"></i>Manage Courses
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/assign-lecturers" className="nav-link text-white">
              <i className="bi bi-person-plus me-2"></i>Assign Lecturers
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/view-reports" className="nav-link text-white">
              <i className="bi bi-file-earmark-text me-2"></i>View Reports
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/monitoring" className="nav-link text-white">
              <i className="bi bi-eye me-2"></i>Monitoring
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/manage-classes" className="nav-link active">
              <i className="bi bi-grid me-2"></i>Manage Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/manage-lectures" className="nav-link text-white">
              <i className="bi bi-easel me-2"></i>Manage Lectures
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/ratings" className="nav-link text-white">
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
          <h1 className="display-5">Manage Classes</h1>
          <p className="lead">Welcome, {user?.name} (Program ID: {user?.program_id})</p>
        </header>
        <main className="container my-5">
          {/* Edit Class Form - Only show when editing */}
          {editingId && (
            <div className="card shadow mb-4">
              <div className="card-body">
                <h3 className="card-title mb-4">
                  <i className="bi bi-pencil me-2"></i>Edit Class: {name}
                </h3>
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="bi bi-person me-2"></i>Lecturer
                      </label>
                      <select
                        className="form-select"
                        value={lecturerId}
                        onChange={(e) => setLecturerId(e.target.value)}
                        required
                      >
                        <option value="">Select Lecturer</option>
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
                    </div>
                  </div>
                  <div className="alert alert-info">
                    <i className="bi bi-info-circle me-2"></i>
                    <strong>Note:</strong> Class name and course cannot be changed. Contact administrator for major changes.
                  </div>
                  <button type="submit" className="btn btn-primary me-2">
                    <i className="bi bi-save me-2"></i>Update Class
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCancelEdit}
                  >
                    <i className="bi bi-x-circle me-2"></i>Cancel
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Class List */}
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
                  <h4 className="text-muted">No Classes Available</h4>
                  <p className="text-muted">Classes are created by administrators. Contact admin to create classes for your program.</p>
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
                            {cls.lecturer_name ? (
                              <span className="text-success">
                                <i className="bi bi-person-check me-1"></i>
                                {cls.lecturer_name}
                              </span>
                            ) : (
                              <span className="text-warning">
                                <i className="bi bi-exclamation-triangle me-1"></i>
                                Not Assigned
                              </span>
                            )}
                          </td>
                          <td>
                            {cls.total_students ? (
                              <span className="badge bg-info">{cls.total_students}</span>
                            ) : (
                              <span className="text-muted">Not Set</span>
                            )}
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
                            <button
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => handleEdit(cls)}
                              title="Edit Class"
                            >
                              <i className="bi bi-pencil"></i>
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

export default ManageClasses;