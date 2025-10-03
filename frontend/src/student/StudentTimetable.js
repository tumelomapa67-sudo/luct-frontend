import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function StudentTimetable() {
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
      const response = await api.get('/student/timetable', {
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

  return (
    <div className="d-flex min-vh-100">
      <div className="d-flex flex-column flex-shrink-0 p-4 bg-dark text-white shadow-lg" style={{ width: '280px' }}>
        <div className="text-center mb-4">
          <div
            className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: '60px', height: '60px' }}
          >
            <i className="bi bi-person-vcard fs-4"></i>
          </div>
          <h5 className="fw-bold mb-1">Student Portal</h5>
          <small className="text-muted">Learning Dashboard</small>
        </div>
        <hr className="my-3" />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-2">
            <Link to="/student" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-house me-3 fs-5"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/timetable" className="nav-link active d-flex align-items-center py-3">
              <i className="bi bi-calendar-week me-3 fs-5"></i>
              <span>Timetable</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/classes" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-book me-3 fs-5"></i>
              <span>My Classes</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/ratings" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-star me-3 fs-5"></i>
              <span>Rate Lecturers</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/monitoring" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-eye me-3 fs-5"></i>
              <span>Progress</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/profile" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-person me-3 fs-5"></i>
              <span>Profile</span>
            </Link>
          </li>
        </ul>
        <hr className="my-3" />
        <button className="btn btn-danger w-100" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-2"></i>Logout
        </button>
      </div>
      <div className="flex-grow-1 bg-light">
        <header className="bg-primary text-white p-4">
          <h1 className="display-5">My Timetable</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">Your Class Schedule</h3>
              <div className="row mb-3">
                <div className="col-md-6">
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
                <div className="col-md-6">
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
              </div>
              <div className="table-responsive">
                <table className="table table-striped table-hover">
                  <thead className="table-dark">
                    <tr>
                      <th>Day</th>
                      <th>Time</th>
                      <th>Class</th>
                      <th>Course</th>
                      <th>Program</th>
                      <th>Lecturer</th>
                      <th>Venue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {timetable.length > 0 ? (
                      timetable.map((entry, index) => (
                        <tr key={`${entry.id}-${index}`}>
                          <td><i className="bi bi-calendar-day me-1"></i>{entry.day}</td>
                          <td><i className="bi bi-clock me-1"></i>{entry.time}</td>
                          <td>{entry.class_name}</td>
                          <td>
                            <strong>{entry.course_name}</strong><br />
                            <small className="text-muted">{entry.course_code}</small>
                          </td>
                          <td>{entry.program_name}</td>
                          <td>{entry.lecturer_name}</td>
                          <td>
                            <span className="badge bg-info">
                              {entry.venue}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="text-center py-4">
                          <i className="bi bi-calendar-x fs-1 text-muted mb-3"></i>
                          <p className="text-muted">No classes scheduled for this semester.</p>
                          <small className="text-muted">Check back later or contact your program leader.</small>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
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

export default StudentTimetable;