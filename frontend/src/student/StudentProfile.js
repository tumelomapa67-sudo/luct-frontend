import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function StudentProfile() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [faculties, setFaculties] = useState([]);
  const [streams, setStreams] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [selectedStream, setSelectedStream] = useState('');
  const [selectedProgram, setSelectedProgram] = useState('');
  const [studentInfo, setStudentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFaculties();
    checkProfileStatus();
  }, []);

  const checkProfileStatus = async () => {
    try {
      const response = await api.get('/student/profile');
      if (response.data.profile_set) {
        // Profile already set, show view-only mode
        setStudentInfo(response.data);
        // Pre-fill the selected values for display
        if (response.data.program_id) {
          setSelectedProgram(response.data.program_id);
          // You could fetch the associated stream and faculty here if needed
        }
      } else if (response.data.student_id) {
        // Student record exists but profile not completed - setup mode
        setStudentInfo(response.data);
      } else {
        // No student ID assigned yet
        setStudentInfo(response.data);
        setError('Student ID not assigned yet. Please wait for administrator to assign your Student ID before completing profile setup.');
      }
      setLoading(false);
    } catch (error) {
      console.error('Check profile status error:', error.response?.data);
      setLoading(false);
    }
  };

  const fetchFaculties = async () => {
    try {
      const response = await api.get('/faculties');
      setFaculties(response.data);
    } catch (error) {
      console.error('Fetch faculties error:', error.response?.data);
      setError('Failed to fetch faculties');
    }
  };

  const fetchStreams = async (facultyId) => {
    try {
      const response = await api.get(`/streams?faculty_id=${facultyId}`);
      setStreams(response.data);
      setSelectedStream('');
      setPrograms([]);
    } catch (error) {
      console.error('Fetch streams error:', error.response?.data);
      setError('Failed to fetch streams');
    }
  };

  const fetchPrograms = async (streamId) => {
    try {
      const response = await api.get(`/programs?stream_id=${streamId}`);
      setPrograms(response.data);
      setSelectedProgram('');
    } catch (error) {
      console.error('Fetch programs error:', error.response?.data);
      setError('Failed to fetch programs');
    }
  };

  const handleFacultyChange = (e) => {
    const facultyId = e.target.value;
    setSelectedFaculty(facultyId);
    if (facultyId) {
      fetchStreams(facultyId);
    } else {
      setStreams([]);
      setPrograms([]);
    }
  };

  const handleStreamChange = (e) => {
    const streamId = e.target.value;
    setSelectedStream(streamId);
    if (streamId) {
      fetchPrograms(streamId);
    } else {
      setPrograms([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if profile is already set (view-only mode)
    if (studentInfo?.profile_set) {
      setError('Profile is already completed. Contact administrator for any changes.');
      return;
    }

    if (!selectedFaculty || !selectedStream || !selectedProgram) {
      setError('Please fill in all fields');
      return;
    }

    try {
      await api.post('/student/profile', {
        program_id: selectedProgram
      });
      setMessage('Profile setup successful! Redirecting to dashboard...');
      setTimeout(() => {
        navigate('/student');
      }, 2000);
    } catch (error) {
      console.error('Profile setup error:', error.response?.data);
      setError(error.response?.data?.error || 'Failed to setup profile');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const isProfileCompleted = studentInfo?.profile_set;
  const hasStudentId = !!studentInfo?.student_id;

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h4 className="card-title mb-0">
                <i className="bi bi-person-gear me-2"></i>
                {isProfileCompleted ? 'Student Profile' : 'Student Profile Setup'}
              </h4>
            </div>
            <div className="card-body">
              {studentInfo && (
                <div className={`alert ${isProfileCompleted ? 'alert-success' : 'alert-info'}`}>
                  <strong>
                    {isProfileCompleted ? 'Profile Complete - ' : 'Welcome, '} 
                    {studentInfo.name}!
                  </strong><br />
                  {hasStudentId && (
                    <>
                      Your Student ID: <strong>{studentInfo.student_id}</strong><br />
                    </>
                  )}
                  {isProfileCompleted ? (
                    'Your profile is complete and ready.'
                  ) : hasStudentId ? (
                    'Please complete your profile below.'
                  ) : (
                    'Waiting for administrator to assign your Student ID.'
                  )}
                </div>
              )}
              
              {error && (
                <div className="alert alert-danger" role="alert">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </div>
              )}
              
              {message && (
                <div className="alert alert-success" role="alert">
                  <i className="bi bi-check-circle me-2"></i>
                  {message}
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Faculty *</label>
                    <select
                      className="form-select"
                      value={selectedFaculty}
                      onChange={handleFacultyChange}
                      disabled={isProfileCompleted || !hasStudentId}
                      required={!isProfileCompleted}
                    >
                      <option value="">Select Faculty</option>
                      {faculties.map((faculty) => (
                        <option key={faculty.id} value={faculty.id}>
                          {faculty.name}
                        </option>
                      ))}
                    </select>
                    {isProfileCompleted && (
                      <small className="text-muted">
                        <i className="bi bi-lock me-1"></i>
                        Faculty selection locked - contact admin for changes
                      </small>
                    )}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Stream *</label>
                    <select
                      className="form-select"
                      value={selectedStream}
                      onChange={handleStreamChange}
                      disabled={!selectedFaculty || isProfileCompleted || !hasStudentId}
                      required={!isProfileCompleted}
                    >
                      <option value="">Select Stream</option>
                      {streams.map((stream) => (
                        <option key={stream.id} value={stream.id}>
                          {stream.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Program *</label>
                    <select
                      className="form-select"
                      value={selectedProgram}
                      onChange={(e) => setSelectedProgram(e.target.value)}
                      disabled={!selectedStream || isProfileCompleted || !hasStudentId}
                      required={!isProfileCompleted}
                    >
                      <option value="">Select Program</option>
                      {programs.map((program) => (
                        <option key={program.id} value={program.id}>
                          {program.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Student ID</label>
                    <input
                      type="text"
                      className="form-control"
                      value={studentInfo?.student_id || ''}
                      disabled
                      placeholder="Assigned by administrator"
                    />
                    <small className="text-muted">
                      <i className="bi bi-shield-lock me-1"></i>
                      Student ID is assigned by administrator and cannot be changed
                    </small>
                  </div>
                </div>

                {isProfileCompleted && studentInfo && (
                  <div className="row">
                    <div className="col-12">
                      <div className="alert alert-warning">
                        <h6 className="alert-heading">
                          <i className="bi bi-info-circle me-2"></i>
                          Profile Information
                        </h6>
                        <hr />
                        <div className="row">
                          <div className="col-md-6">
                            <strong>Program:</strong> {studentInfo.program_name || 'Not set'}<br />
                            <strong>Stream:</strong> {studentInfo.stream_name || 'Not set'}<br />
                          </div>
                          <div className="col-md-6">
                            <strong>Faculty:</strong> {studentInfo.faculty_name || 'Not set'}<br />
                            <strong>Email:</strong> {studentInfo.email}
                          </div>
                        </div>
                        <hr />
                        <small>
                          <i className="bi bi-telephone me-1"></i>
                          Contact administrator for any profile changes
                        </small>
                      </div>
                    </div>
                  </div>
                )}

                {!isProfileCompleted && (
                  <div className="mb-3">
                    <small className="text-muted">
                      <i className="bi bi-info-circle me-1"></i>
                      Please ensure all information is correct. This cannot be changed later.
                    </small>
                  </div>
                )}

                <div className="d-grid gap-2">
                  {!isProfileCompleted && hasStudentId ? (
                    <button type="submit" className="btn btn-primary btn-lg">
                      <i className="bi bi-check-circle me-2"></i>Complete Profile Setup
                    </button>
                  ) : isProfileCompleted ? (
                    <button 
                      type="button" 
                      className="btn btn-success btn-lg"
                      onClick={() => navigate('/student')}
                    >
                      <i className="bi bi-house me-2"></i>Go to Dashboard
                    </button>
                  ) : (
                    <button 
                      type="button" 
                      className="btn btn-secondary btn-lg"
                      disabled
                    >
                      <i className="bi bi-clock me-2"></i>Waiting for Student ID Assignment
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;