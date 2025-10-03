import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageLecturesPRL() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [lectures, setLectures] = useState([]);

  useEffect(() => {
    fetchLectures();
  }, []);

  const fetchLectures = async () => {
    try {
      const response = await api.get('/prl/lectures');
      setLectures(response.data);
    } catch (error) {
      console.error('Fetch lectures error:', error.response?.data);
      alert('Failed to fetch lectures');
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
            <Link to="/prl/manage-classes" className="nav-link text-white">
              <i className="bi bi-grid me-2"></i>Manage Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/manage-lectures" className="nav-link active">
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
          <h1 className="display-5">Manage Lectures</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Lectures</h3>
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Class</th>
                    <th>Course</th>
                    <th>Topic</th>
                    <th>Outcomes</th>
                    <th>Recommendations</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {lectures.map((lecture) => (
                    <tr key={lecture.id}>
                      <td>{lecture.id}</td>
                      <td>{lecture.class_name}</td>
                      <td>{lecture.course_name}</td>
                      <td>{lecture.topic}</td>
                      <td>{lecture.outcomes}</td>
                      <td>{lecture.recommendations || 'None'}</td>
                      <td>{lecture.date}</td>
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

export default ManageLecturesPRL;