import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageVenues() {
  const navigate = useNavigate();
  const [venues, setVenues] = useState([]);
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [type, setType] = useState('classroom');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    try {
      const response = await api.get('/venues'); // FIXED: removed extra /api
      setVenues(response.data);
    } catch (error) {
      console.error('Fetch venues error:', error.response?.data);
      alert('Failed to fetch venues');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const venueData = { name, capacity: parseInt(capacity), type };
      
      if (editingId) {
        await api.put(`/venues/${editingId}`, venueData); // FIXED: removed extra /api
        alert('Venue updated successfully');
      } else {
        await api.post('/venues', venueData); // FIXED: removed extra /api
        alert('Venue created successfully');
      }
      
      // Reset form
      setName('');
      setCapacity('');
      setType('classroom');
      setEditingId(null);
      fetchVenues();
    } catch (error) {
      console.error('Error submitting venue:', error.response?.data);
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (venue) => {
    setName(venue.name);
    setCapacity(venue.capacity);
    setType(venue.type);
    setEditingId(venue.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this venue?')) {
      try {
        await api.delete(`/venues/${id}`); // FIXED: removed extra /api
        fetchVenues();
      } catch (error) {
        console.error('Delete venue error:', error.response?.data);
        alert('Failed to delete venue');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="d-flex min-vh-100">
      <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
        <h4 className="text-center">
          <i className="bi bi-person-gear me-2"></i>Admin Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/admin" className="nav-link text-white">
              <i className="bi bi-house me-2"></i>Dashboard
            </Link>
          </li>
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
              <i className="bi bi-grid me-2"></i>Manage Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-venues" className="nav-link active">
              <i className="bi bi-building me-2"></i>Manage Venues
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/generate-timetable" className="nav-link text-white">
              <i className="bi bi-calendar-week me-2"></i>Generate Timetable
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/assign-prl" className="nav-link text-white">
              <i className="bi bi-person-plus me-2"></i>Assign PRL
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/assign-pl" className="nav-link text-white">
              <i className="bi bi-person-plus me-2"></i>Assign PL
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-users" className="nav-link text-white">
              <i className="bi bi-people me-2"></i>Manage Users
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-students" className="nav-link text-white">
              <i className="bi bi-person-vcard me-2"></i>Manage Students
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
          <div className="container">
            <h1 className="display-5">Manage Venues</h1>
            <p className="lead">Create and manage available classrooms and labs</p>
          </div>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">
                <i className="bi bi-plus-circle me-2"></i>
                {editingId ? 'Edit Venue' : 'Create New Venue'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label">
                      <i className="bi bi-building me-2"></i>Venue Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Lecture Hall A, Lab B"
                      required
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">
                      <i className="bi bi-people me-2"></i>Capacity
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      placeholder="Maximum students"
                      min="1"
                      required
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">
                      <i className="bi bi-tag me-2"></i>Type
                    </label>
                    <select
                      className="form-control"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      required
                    >
                      <option value="classroom">Classroom</option>
                      <option value="lab">Laboratory</option>
                      <option value="auditorium">Auditorium</option>
                      <option value="seminar_room">Seminar Room</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary me-2">
                  <i className="bi bi-save me-2"></i>
                  {editingId ? 'Update Venue' : 'Create Venue'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setName('');
                      setCapacity('');
                      setType('classroom');
                      setEditingId(null);
                    }}
                  >
                    <i className="bi bi-x-circle me-2"></i>Cancel
                  </button>
                )}
              </form>
            </div>
          </div>

          <div className="card shadow">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className="card-title mb-0">
                  <i className="bi bi-list-ul me-2"></i>Available Venues
                </h3>
                <span className="badge bg-primary fs-6">
                  {venues.length} Venues
                </span>
              </div>
              
              {venues.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-building display-1 text-muted mb-3"></i>
                  <h4 className="text-muted">No Venues Created</h4>
                  <p className="text-muted">Create your first venue to get started.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-dark">
                      <tr>
                        <th>Venue Name</th>
                        <th>Type</th>
                        <th>Capacity</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {venues.map((venue) => (
                        <tr key={venue.id}>
                          <td>
                            <strong>{venue.name}</strong>
                          </td>
                          <td>
                            <span className={`badge ${
                              venue.type === 'lab' ? 'bg-warning' :
                              venue.type === 'auditorium' ? 'bg-success' :
                              venue.type === 'seminar_room' ? 'bg-info' : 'bg-primary'
                            }`}>
                              {venue.type.replace('_', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td>
                            <span className="badge bg-secondary">{venue.capacity} students</span>
                          </td>
                          <td>
                            <div className="btn-group">
                              <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => handleEdit(venue)}
                                title="Edit Venue"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => handleDelete(venue.id)}
                                title="Delete Venue"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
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

export default ManageVenues;