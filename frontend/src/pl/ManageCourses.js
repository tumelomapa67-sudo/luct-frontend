import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageCourses() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Fetch courses error:', error.response?.data);
      alert('Failed to fetch courses');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Submitting course:', { name, code, user });
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, { name, code });
        alert('Course updated');
      } else {
        await api.post('/courses', { name, code });
        alert('Course created');
      }
      setName('');
      setCode('');
      setEditingId(null);
      fetchCourses();
    } catch (error) {
      console.error('Error submitting course:', error.response?.data);
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (course) => {
    setName(course.name);
    setCode(course.code);
    setEditingId(course.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await api.delete(`/courses/${id}`);
        fetchCourses();
      } catch (error) {
        console.error('Delete course error:', error.response?.data);
        alert('Failed to delete course');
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
          <i className="bi bi-person-gear me-2"></i>Program Leader Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/pl/manage-courses" className="nav-link active">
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
          <h1 className="display-5">Manage Courses</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">{editingId ? 'Edit Course' : 'Add Course'}</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-book me-2"></i>Course Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-code me-2"></i>Course Code
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-save me-2"></i>{editingId ? 'Update' : 'Add'} Course
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary ms-2"
                    onClick={() => {
                      setName('');
                      setCode('');
                      setEditingId(null);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </form>
            </div>
          </div>
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Course List</h3>
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Code</th>
                    <th>Program</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id}>
                      <td>{course.id}</td>
                      <td>{course.name}</td>
                      <td>{course.code}</td>
                      <td>{course.program_name}</td>
                      <td>
                        <button
                          className="btn btn-primary btn-sm me-2"
                          onClick={() => handleEdit(course)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(course.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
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

export default ManageCourses;