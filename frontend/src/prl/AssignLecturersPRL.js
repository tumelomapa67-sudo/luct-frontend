import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function AssignLecturersPRL() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedLecturer, setSelectedLecturer] = useState('');

  useEffect(() => {
    fetchClasses();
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
      // FIXED: Use the new PRL-specific endpoint for assigning lecturers
      await api.put(`/prl/classes/${selectedClass}/assign-lecturer`, { 
        lecturer_id: selectedLecturer 
      });
      alert('Lecturer assigned successfully');
      fetchClasses(); // Refresh the class list
      setSelectedClass('');
      setSelectedLecturer('');
    } catch (error) {
      console.error('Assign lecturer error:', error.response?.data);
      alert(error.response?.data?.error || 'Operation failed');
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
            <Link to="/prl/assign-lecturers" className="nav-link active">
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
            <Link to="/prl/manage-classes" className="nav-link text-white">
              <i className="bi bi-grid me-2"></i>Manage Classes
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
          <h1 className="display-5">Assign Lecturers</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">Assign Lecturer to Class</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-grid me-2"></i>Class
                  </label>
                  <select
                    className="form-control"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    required
                  >
                    <option value="">Select a class</option>
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.course_name}) {!cls.lecturer_name && '(Unassigned)'}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-person me-2"></i>Lecturer
                  </label>
                  <select
                    className="form-control"
                    value={selectedLecturer}
                    onChange={(e) => setSelectedLecturer(e.target.value)}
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
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-save me-2"></i>Assign Lecturer
                </button>
              </form>
            </div>
          </div>
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Class List</h3>
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Course</th>
                    <th>Lecturer</th>
                    <th>Venue</th>
                    <th>Time</th>
                    <th>Students</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((cls) => (
                    <tr key={cls.id}>
                      <td>{cls.id}</td>
                      <td>{cls.name}</td>
                      <td>{cls.course_name}</td>
                      <td>
                        {cls.lecturer_name || (
                          <span className="text-warning fw-bold">Unassigned</span>
                        )}
                      </td>
                      <td>{cls.venue}</td>
                      <td>{cls.scheduled_time}</td>
                      <td>{cls.total_students}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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

export default AssignLecturersPRL;