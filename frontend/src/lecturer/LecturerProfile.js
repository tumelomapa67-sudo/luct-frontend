import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function LecturerProfile() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [faculties, setFaculties] = useState([]);
  const [prls, setPrls] = useState([]);
  const [facultyId, setFacultyId] = useState('');
  const [streamId, setStreamId] = useState('');
  const [profileSet, setProfileSet] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'lecturer') {
      navigate('/unauthorized');
      return;
    }
    fetchProfile();
    fetchFaculties();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      console.log('Fetching profile from: http://localhost:5000/api/lecturer/profile');
      const response = await api.get('/lecturer/profile');
      console.log('Profile response:', response.data);
      if (response.data.profile_set) {
        setProfileSet(true);
        setFacultyId(response.data.faculty_id || '');
        setStreamId(response.data.stream_id || '');
        // If faculty is already set, fetch PRLs for that faculty
        if (response.data.faculty_id) {
          fetchPrls(response.data.faculty_id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error.response?.data || error.message);
      setError('Failed to fetch profile');
    }
  };

  const fetchFaculties = async () => {
    try {
      console.log('Fetching faculties from: http://localhost:5000/api/faculties');
      const response = await api.get('/faculties');
      console.log('Faculties response:', response.data);
      setFaculties(response.data);
    } catch (error) {
      console.error('Failed to fetch faculties:', error.response?.data || error.message);
      setError('Failed to fetch faculties');
    }
  };

  const fetchPrls = async (facultyId) => {
    try {
      console.log('Fetching PRLs from: http://localhost:5000/api/prls-by-faculty/' + facultyId);
      const response = await api.get('/prls-by-faculty/' + facultyId);
      console.log('PRLs response:', response.data);
      setPrls(response.data);
      setStreamId('');
    } catch (error) {
      console.error('Failed to fetch PRLs:', error.response?.data || error.message);
      setError('Failed to fetch PRLs: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (profileSet) {
      setError('Profile already set and cannot be modified.');
      return;
    }
    if (!facultyId || !streamId) {
      setError('Please select both faculty and principal lecturer.');
      return;
    }
    try {
      console.log('Submitting profile:', { faculty_id: facultyId, stream_id: streamId });
      await api.post('/lecturer/profile', { faculty_id: facultyId, stream_id: streamId });
      setMessage('Profile set successfully');
      setProfileSet(true);
    } catch (error) {
      console.error('Failed to set profile:', error.response?.data || error.message);
      setError(error.response?.data?.error || 'Failed to set profile');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleFacultyChange = (e) => {
    const selectedFacultyId = e.target.value;
    setFacultyId(selectedFacultyId);
    setStreamId(''); // Reset stream selection when faculty changes
    
    if (selectedFacultyId) {
      fetchPrls(selectedFacultyId);
    } else {
      setPrls([]); // Clear PRLs if no faculty selected
    }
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
            <Link to="/lecturer" className="nav-link text-white">
              <i className="bi bi-house me-2"></i>Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/lecturer/profile" className="nav-link active">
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
          <h1 className="display-5">Lecturer Profile</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="alert alert-success" role="alert">
              {message}
            </div>
          )}
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Set Your Profile</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-building me-2"></i>Faculty
                  </label>
                  <select
                    className="form-select"
                    value={facultyId}
                    onChange={handleFacultyChange}
                    disabled={profileSet}
                    required
                    aria-required="true"
                  >
                    <option value="">Select Faculty</option>
                    {faculties.map((faculty) => (
                      <option key={faculty.id} value={faculty.id}>
                        {faculty.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-person-check me-2"></i>Principal Lecturer (Stream)
                  </label>
                  <select
                    className="form-select"
                    value={streamId}
                    onChange={(e) => setStreamId(e.target.value)}
                    disabled={profileSet || !facultyId}
                    required
                    aria-required="true"
                  >
                    <option value="">Select Principal Lecturer</option>
                    {prls.length > 0 ? (
                      prls.map((prl) => (
                        <option key={prl.id} value={prl.stream_id}>
                          {prl.name} ({prl.stream_name})
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        {facultyId ? 'No PRLs found for this faculty' : 'Select a faculty first'}
                      </option>
                    )}
                  </select>
                  {facultyId && prls.length === 0 && (
                    <div className="form-text text-warning">
                      No Principal Lecturers found for this faculty. Please contact an administrator.
                    </div>
                  )}
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={profileSet || !facultyId || !streamId}
                >
                  <i className="bi bi-save me-2"></i>
                  {profileSet ? 'Profile Set' : 'Save Profile'}
                </button>
              </form>
              {profileSet && (
                <div className="alert alert-info mt-3">
                  <i className="bi bi-info-circle me-2"></i>
                  Your profile is set and cannot be modified. Contact an admin to make changes.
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

export default LecturerProfile;