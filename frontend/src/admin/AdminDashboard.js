import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function AdminDashboard() {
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
          <i className="bi bi-gear me-2"></i>Admin Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/admin/manage-faculties" className="nav-link text-white">
              <i className="bi bi-building me-2"></i>Manage Faculties
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-streams" className="nav-link text-white">
              <i className="bi bi-diagram-3 me-2"></i>Manage Streams
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-programs" className="nav-link text-white">
              <i className="bi bi-book me-2"></i>Manage Programs
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-classes" className="nav-link text-white">
              <i className="bi bi-calendar3 me-2"></i>Manage Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-venues" className="nav-link text-white">
              <i className="bi bi-building me-2"></i>Manage Venues
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/generate-timetable" className="nav-link text-white">
              <i className="bi bi-calendar-week me-2"></i>Generate Timetable
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-students" className="nav-link text-white">
              <i className="bi bi-person-vcard me-2"></i>Manage Students
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/assign-pl" className="nav-link text-white">
              <i className="bi bi-person-gear me-2"></i>Assign Program Leaders
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/assign-prl" className="nav-link text-white">
              <i className="bi bi-person-badge me-2"></i>Assign Principal Lecturers
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-users" className="nav-link text-white">
              <i className="bi bi-people me-2"></i>View All Users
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
          <h1 className="display-5">Admin Dashboard</h1>
          <p className="lead">
            Welcome, {user?.name} (ID: {user?.id})
          </p>
        </header>
        <main className="container my-5">
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Overview</h3>
              <p>
                Use the sidebar to manage faculties, streams, programs, classes, venues, generate timetables, assign Program Leaders and Principal Lecturers, manage students, and view all users in the LUCT Reporting System.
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

export default AdminDashboard;