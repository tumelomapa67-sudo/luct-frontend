import React from 'react';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function HomePage() {
  return (
    <div className="container-fluid bg-light min-vh-100">
      <header className="bg-primary text-white text-center py-5">
        <h1 className="display-4">Welcome to LUCT Reporting System</h1>
        <p className="lead">Streamline Faculty Reporting and Monitoring</p>
      </header>

      <main className="container my-5">
        <section className="row text-center">
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <i className="bi bi-person-circle display-1 text-primary"></i>
                <h3 className="card-title mt-3">For Students</h3>
                <p className="card-text">
                  Monitor your classes, view lecture reports, and rate your lecturers to contribute to academic excellence.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <i className="bi bi-book display-1 text-primary"></i>
                <h3 className="card-title mt-3">For Lecturers</h3>
                <p className="card-text">
                  Submit detailed lecture reports, track attendance, and receive feedback from Principal Lecturers.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <i className="bi bi-gear display-1 text-primary"></i>
                <h3 className="card-title mt-3">For Admins</h3>
                <p className="card-text">
                  Manage faculties, assign Program Leaders and Principal Lecturers, and oversee the entire system.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="text-center my-5">
          <h2 className="mb-4">Get Started Today</h2>
          <p className="lead mb-4">
            Join the LUCT Reporting System to enhance academic transparency and efficiency. Whether you're a student,
            lecturer, or administrator, our platform is designed to support your role.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/login" className="btn btn-primary btn-lg">
              <i className="bi bi-box-arrow-in-right me-2"></i>Login
            </Link>
            <Link to="/register" className="btn btn-outline-primary btn-lg">
              <i className="bi bi-person-plus me-2"></i>Register
            </Link>
          </div>
        </section>

        <section className="row my-5">
          <div className="col-md-6 mb-4">
            <h3>Why Choose LUCT Reporting?</h3>
            <ul className="list-group list-group-flush">
              <li className="list-group-item"><i className="bi bi-check-circle me-2"></i>Real-time lecture reporting</li>
              <li className="list-group-item"><i className="bi bi-check-circle me-2"></i>Stream-based monitoring for Principal Lecturers</li>
              <li className="list-group-item"><i className="bi bi-check-circle me-2"></i>Comprehensive course management for Program Leaders</li>
              <li className="list-group-item"><i className="bi bi-check-circle me-2"></i>Secure and user-friendly interface</li>
            </ul>
          </div>
          <div className="col-md-6 mb-4">
            <h3>Our Commitment</h3>
            <p>
              The LUCT Reporting System is built to foster collaboration and accountability within the faculty. Our platform
              ensures that every stakeholder—students, lecturers, and administrators—has the tools they need to succeed.
            </p>
            <p>
              From detailed lecture reports to insightful ratings, we empower users to drive academic excellence and continuous
              improvement.
            </p>
          </div>
        </section>
      </main>

      <footer className="bg-dark text-white text-center py-3">
        <p>&copy; 2025 LUCT Reporting System. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default HomePage;