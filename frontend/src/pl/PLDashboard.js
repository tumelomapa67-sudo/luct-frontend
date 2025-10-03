import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function PLDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [facultyName, setFacultyName] = useState('');
  const [programName, setProgramName] = useState('');

  useEffect(() => {
    if (user?.program_id) {
      api.get(`/programs/${user.program_id}`)
        .then((response) => {
          const program = response.data;
          setProgramName(program.name);
          if (program.stream_id) {
            api.get(`/streams/${program.stream_id}`)
              .then((streamRes) => {
                const stream = streamRes.data;
                if (stream.faculty_id) {
                  api.get(`/faculties/${stream.faculty_id}`)
                    .then((facultyRes) => setFacultyName(facultyRes.data.name));
                }
              });
          }
        })
        .catch(() => setFacultyName('Not assigned'));
    }
  }, [user]);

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
            <Link to="/pl/manage-classes" className="nav-link text-white">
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
          <h1 className="display-5">Program Leader Dashboard</h1>
          <p className="lead">
            Welcome, {user?.name} (ID: {user?.id}) | Program: {programName || 'Not assigned'} | Faculty: {facultyName || 'Not assigned'}
          </p>
        </header>
        <main className="container my-5">
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Overview</h3>
              <p>
                Use the sidebar to manage courses, assign lecturers, view reports from Principal Lecturers, monitor student and class activities, manage classes and lectures, and handle ratings.
              </p>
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

export default PLDashboard;