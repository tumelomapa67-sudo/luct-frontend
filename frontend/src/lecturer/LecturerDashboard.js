import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function LecturerDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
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
            <Link to="/lecturer" className="nav-link active">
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
            <Link to="/lecturer/reports" className="nav-link text-white">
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
          <h1 className="display-5">Lecturer Dashboard</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Overview</h3>
              <p>
                Welcome to your dashboard. Use the menu on the left to manage your profile, view classes, submit reports, monitor attendance, view ratings, or check your timetable.
              </p>
              {/* Placeholder for future content like upcoming classes or recent reports */}
              <div className="alert alert-info">
                Your upcoming classes and recent reports will appear here soon.
              </div>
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

export default LecturerDashboard;