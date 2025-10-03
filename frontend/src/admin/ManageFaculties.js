import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageFaculties() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [faculties, setFaculties] = useState([]);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchFaculties();
  }, []);

  const fetchFaculties = async () => {
    try {
      const response = await api.get('/faculties');
      setFaculties(response.data);
    } catch (error) {
      alert('Failed to fetch faculties');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/faculties/${editId}`, { name });
        setEditId(null);
      } else {
        await api.post('/faculties', { name });
      }
      setName('');
      fetchFaculties();
    } catch (error) {
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (faculty) => {
    setName(faculty.name);
    setEditId(faculty.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this faculty?')) {
      try {
        await api.delete(`/faculties/${id}`);
        fetchFaculties();
      } catch (error) {
        alert('Failed to delete faculty');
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
  {/* ADD THESE MISSING LINKS */}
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
  {/* END OF MISSING LINKS */}
  <li className="nav-item">
    <Link to="/admin/assign-pl" className="nav-link active">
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
          <h1 className="display-5">Manage Faculties</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">{editId ? 'Edit Faculty' : 'Add Faculty'}</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-building me-2"></i>Faculty Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-save me-2"></i>{editId ? 'Update' : 'Add'} Faculty
                </button>
                {editId && (
                  <button
                    type="button"
                    className="btn btn-secondary ms-2"
                    onClick={() => {
                      setEditId(null);
                      setName('');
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
              <h3 className="card-title mb-4">Faculty List</h3>
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {faculties.map((faculty) => (
                    <tr key={faculty.id}>
                      <td>{faculty.id}</td>
                      <td>{faculty.name}</td>
                      <td>
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => handleEdit(faculty)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(faculty.id)}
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

export default ManageFaculties;