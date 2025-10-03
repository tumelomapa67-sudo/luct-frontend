import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function TimetableLecturer() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState([]);
  const [semester, setSemester] = useState('Spring 2024');
  const [academicYear, setAcademicYear] = useState('2024');

  useEffect(() => {
    fetchTimetable();
  }, [semester, academicYear]);

  const fetchTimetable = async () => {
    try {
      const response = await api.get('/lecturer/timetable', {
        params: { semester, academic_year: academicYear }
      });
      setTimetable(response.data);
    } catch (error) {
      alert('Failed to fetch timetable');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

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
            <Link to="/lecturer/timetable" className="nav-link active">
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
          <h1 className="display-5">Timetable</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">Your Timetable</h3>
              <div className="mb-3">
                <label className="form-label">Semester</label>
                <select
                  className="form-select"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                >
                  <option value="Spring 2024">Spring 2024</option>
                  <option value="Fall 2024">Fall 2024</option>
                  <option value="Spring 2025">Spring 2025</option>
                  <option value="Fall 2025">Fall 2025</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Academic Year</label>
                <select
                  className="form-select"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                >
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                </select>
              </div>
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Time</th>
                    <th>Class</th>
                    <th>Course</th>
                    <th>Program</th>
                    <th>Venue</th>
                    <th>Students</th>
                  </tr>
                </thead>
                <tbody>
                  {timetable.length > 0 ? (
                    timetable.map((entry, index) => (
                      <tr key={`${entry.id}-${index}`}>
                        <td>{entry.day}</td>
                        <td>{entry.time}</td>
                        <td>{entry.class_name}</td>
                        <td>{entry.course_name} ({entry.course_code})</td>
                        <td>{entry.program_name}</td>
                        <td>{entry.venue}</td>
                        <td>{entry.total_students}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center">
                        No classes scheduled for this semester.
                      </td>
                    </tr>
                  )}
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

export default TimetableLecturer;