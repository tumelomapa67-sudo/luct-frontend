import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageStreams() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [streams, setStreams] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [name, setName] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchFaculties();
    fetchStreams();
  }, []);

  const fetchFaculties = async () => {
    try {
      const response = await api.get('/faculties');
      setFaculties(response.data);
    } catch (error) {
      alert('Failed to fetch faculties');
    }
  };

  const fetchStreams = async () => {
    try {
      const response = await api.get('/streams');
      setStreams(response.data);
    } catch (error) {
      alert('Failed to fetch streams');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/streams/${editId}`, { name, facultyId });
        setEditId(null);
      } else {
        await api.post('/streams', { name, facultyId });
      }
      setName('');
      setFacultyId('');
      fetchStreams();
    } catch (error) {
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (stream) => {
    setName(stream.name);
    setFacultyId(stream.faculty_id);
    setEditId(stream.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this stream?')) {
      try {
        await api.delete(`/streams/${id}`);
        fetchStreams();
      } catch (error) {
        alert('Failed to delete stream');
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
    <Link to="/admin/manage-faculties" className="nav-link active">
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
          <h1 className="display-5">Manage Streams</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">{editId ? 'Edit Stream' : 'Add Stream'}</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-diagram-3 me-2"></i>Stream Name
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
                    <i className="bi bi-building me-2"></i>Faculty
                  </label>
                  <select
                    className="form-select"
                    value={facultyId}
                    onChange={(e) => setFacultyId(e.target.value)}
                    required
                  >
                    <option value="">Select Faculty</option>
                    {faculties.map((faculty) => (
                      <option key={faculty.id} value={faculty.id}>
                        {faculty.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-save me-2"></i>{editId ? 'Update' : 'Add'} Stream
                </button>
                {editId && (
                  <button
                    type="button"
                    className="btn btn-secondary ms-2"
                    onClick={() => {
                      setEditId(null);
                      setName('');
                      setFacultyId('');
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
              <h3 className="card-title mb-4">Stream List</h3>
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Faculty</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {streams.map((stream) => (
                    <tr key={stream.id}>
                      <td>{stream.id}</td>
                      <td>{stream.name}</td>
                      <td>{stream.faculty_name}</td>
                      <td>
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => handleEdit(stream)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(stream.id)}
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

export default ManageStreams;