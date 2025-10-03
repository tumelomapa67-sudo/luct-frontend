import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function AssignPRL() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [streams, setStreams] = useState([]);
  const [users, setUsers] = useState([]);
  const [streamId, setStreamId] = useState('');
  const [prlId, setPrlId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    fetchStreamsWithPRL();
    fetchUsers();
  }, [user]);

  // Fetch streams with PRL information
  const fetchStreamsWithPRL = async () => {
    setLoading(true);
    try {
      const response = await api.get('/streams');
      console.log('Streams response:', response.data); // Debug log
      
      // For each stream, fetch PRL details if assigned
      const streamsWithPRL = await Promise.all(
        response.data.map(async (stream) => {
          if (stream.prl_id) {
            try {
              const prlResponse = await api.get(`/users/${stream.prl_id}`);
              return {
                ...stream,
                prl_name: prlResponse.data.name,
                prl_email: prlResponse.data.email
              };
            } catch (error) {
              console.error(`Error fetching PRL details for stream ${stream.id}:`, error);
              return {
                ...stream,
                prl_name: 'Unknown',
                prl_email: 'N/A'
              };
            }
          }
          return stream;
        })
      );
      
      setStreams(streamsWithPRL);
    } catch (error) {
      console.error('Failed to fetch streams:', error);
      setError('Failed to fetch streams');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users', { params: { role: 'prl' } });
      console.log('PRL Users response:', response.data); // Debug log
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch Principal Lecturers:', error);
      setError('Failed to fetch Principal Lecturers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!streamId || !prlId) {
      setError('Please select both a stream and a principal lecturer');
      return;
    }

    try {
      await api.post('/assign-prl', { streamId, prlId });
      setSuccess('Principal Lecturer assigned successfully');
      setStreamId('');
      setPrlId('');
      fetchStreamsWithPRL(); // Refresh streams list with updated PRL info
    } catch (error) {
      console.error('Assignment error:', error);
      setError(error.response?.data?.error || 'Assignment failed');
    }
  };

  const handleUnassign = async (streamIdToUnassign) => {
    if (window.confirm('Are you sure you want to unassign this Principal Lecturer?')) {
      try {
        await api.post('/unassign-prl', { streamId: streamIdToUnassign });
        setSuccess('Principal Lecturer unassigned successfully');
        fetchStreamsWithPRL(); // Refresh streams list
      } catch (error) {
        console.error('Unassign error:', error);
        setError('Failed to unassign Principal Lecturer');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get assigned streams (with PRL) and unassigned streams
  const assignedStreams = streams.filter(stream => stream.prl_id);
  const unassignedStreams = streams.filter(stream => !stream.prl_id);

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
          <h1 className="display-5">Assign Principal Lecturers</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          {error && <div className="alert alert-danger mb-4">{error}</div>}
          {success && <div className="alert alert-success mb-4">{success}</div>}
          
          {loading && (
            <div className="alert alert-info mb-4">
              <i className="bi bi-arrow-repeat me-2"></i>Loading data...
            </div>
          )}

          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">Assign Principal Lecturer</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-diagram-3 me-2"></i>Stream
                  </label>
                  <select
                    className="form-select"
                    value={streamId}
                    onChange={(e) => setStreamId(e.target.value)}
                    required
                  >
                    <option value="">Select Stream</option>
                    {unassignedStreams.map((stream) => (
                      <option key={stream.id} value={stream.id}>
                        {stream.name} ({stream.faculty_name})
                      </option>
                    ))}
                  </select>
                  <div className="form-text">
                    Only unassigned streams are shown. {unassignedStreams.length} available.
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-person-badge me-2"></i>Principal Lecturer
                  </label>
                  <select
                    className="form-select"
                    value={prlId}
                    onChange={(e) => setPrlId(e.target.value)}
                    required
                  >
                    <option value="">Select Principal Lecturer</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} (ID: {user.id}) - {user.email}
                      </option>
                    ))}
                  </select>
                  <div className="form-text">
                    {users.length} Principal Lecturers available for assignment.
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <i className="bi bi-person-plus me-2"></i>
                  {loading ? 'Assigning...' : 'Assign'}
                </button>
              </form>
            </div>
          </div>

          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Assigned Principal Lecturers</h3>
              
              {assignedStreams.length === 0 ? (
                <div className="alert alert-info">
                  <i className="bi bi-info-circle me-2"></i>
                  No Principal Lecturers are currently assigned to any streams.
                </div>
              ) : (
                <>
                  <div className="mb-3">
                    <span className="badge bg-success">
                      {assignedStreams.length} stream(s) with assigned PRL
                    </span>
                  </div>
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>Stream ID</th>
                        <th>Stream Name</th>
                        <th>Faculty</th>
                        <th>PRL Name</th>
                        <th>PRL Email</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignedStreams.map((stream) => (
                        <tr key={stream.id}>
                          <td>{stream.id}</td>
                          <td>
                            <strong>{stream.name}</strong>
                          </td>
                          <td>{stream.faculty_name}</td>
                          <td>
                            <i className="bi bi-person-fill me-1 text-primary"></i>
                            {stream.prl_name || 'Not assigned'}
                          </td>
                          <td>
                            {stream.prl_email ? (
                              <a href={`mailto:${stream.prl_email}`} className="text-decoration-none">
                                {stream.prl_email}
                              </a>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleUnassign(stream.id)}
                              title="Unassign PRL"
                            >
                              <i className="bi bi-person-dash"></i> Unassign
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          </div>

          {/* Additional debug information */}
          <div className="card shadow mt-4">
            <div className="card-body">
              <h5 className="card-title">Debug Information</h5>
              <div className="row">
                <div className="col-md-6">
                  <p><strong>Total Streams:</strong> {streams.length}</p>
                  <p><strong>Assigned Streams:</strong> {assignedStreams.length}</p>
                  <p><strong>Unassigned Streams:</strong> {unassignedStreams.length}</p>
                </div>
                <div className="col-md-6">
                  <p><strong>Available PRLs:</strong> {users.length}</p>
                  <p><strong>Selected Stream:</strong> {streamId || 'None'}</p>
                  <p><strong>Selected PRL:</strong> {prlId || 'None'}</p>
                </div>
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

export default AssignPRL;