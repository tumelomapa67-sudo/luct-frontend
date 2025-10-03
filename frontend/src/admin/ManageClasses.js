import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageClasses() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [streams, setStreams] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [courses, setCourses] = useState([]);
  const [name, setName] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [streamId, setStreamId] = useState('');
  const [programId, setProgramId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/unauthorized');
      return;
    }
    fetchFaculties();
    fetchClasses();
  }, [user, navigate]);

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

  const fetchStreams = async (facultyId) => {
    try {
      console.log('Fetching streams from: http://localhost:5000/api/streams', { faculty_id: facultyId });
      const response = await api.get('/streams', {
        params: { faculty_id: facultyId },
      });
      console.log('Streams response:', response.data);
      setStreams(response.data);
      setStreamId('');
      setProgramId('');
      setCourseId('');
      setPrograms([]);
      setCourses([]);
    } catch (error) {
      console.error('Failed to fetch streams:', error.response?.data || error.message);
      setError('Failed to fetch streams');
    }
  };

  const fetchPrograms = async (streamId) => {
    try {
      console.log('Fetching programs from: http://localhost:5000/api/programs', { stream_id: streamId });
      const response = await api.get('/programs', {
        params: { stream_id: streamId },
      });
      console.log('Programs response:', response.data);
      setPrograms(response.data);
      setProgramId('');
      setCourseId('');
      setCourses([]);
    } catch (error) {
      console.error('Failed to fetch programs:', error.response?.data || error.message);
      setError('Failed to fetch programs');
    }
  };

  const fetchCourses = async (programId) => {
    try {
      console.log('Fetching courses from: http://localhost:5000/api/courses', { program_id: programId });
      const response = await api.get('/courses', {
        params: { program_id: programId },
      });
      console.log('Courses response:', response.data);
      setCourses(response.data);
      setCourseId('');
    } catch (error) {
      console.error('Failed to fetch courses:', error.response?.data || error.message);
      setError('Failed to fetch courses');
    }
  };

  const fetchClasses = async () => {
    try {
      console.log('Fetching classes from: http://localhost:5000/api/admin/classes');
      const response = await api.get('/admin/classes');
      console.log('Classes response:', response.data);
      setClasses(response.data);
    } catch (error) {
      console.error('Failed to fetch classes:', error.response?.data || error.message);
      setError('Failed to fetch classes');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const data = { name };
      if (courseId) {
        data.course_id = courseId;
      }
      console.log('Submitting class:', data, editingId ? 'PUT' : 'POST');
      if (editingId) {
        await api.put(`/admin/classes/${editingId}`, data);
        setMessage('Class updated successfully');
      } else {
        await api.post('/admin/classes', data);
        setMessage('Class created successfully');
      }
      setName('');
      setFacultyId('');
      setStreamId('');
      setProgramId('');
      setCourseId('');
      setEditingId(null);
      fetchClasses();
    } catch (error) {
      console.error('Operation failed:', error.response?.data || error.message);
      setError(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (cls) => {
    setName(cls.name);
    setCourseId(cls.course_id);
    setProgramId(cls.program_id);
    setStreamId(cls.stream_id);
    setFacultyId(cls.faculty_id);
    setEditingId(cls.id);
    fetchStreams(cls.faculty_id);
    fetchPrograms(cls.stream_id);
    fetchCourses(cls.program_id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      try {
        console.log('Deleting class:', id);
        await api.delete(`/admin/classes/${id}`);
        setMessage('Class deleted successfully');
        fetchClasses();
      } catch (error) {
        console.error('Failed to delete class:', error.response?.data || error.message);
        setError('Failed to delete class');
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
          <h1 className="display-5">Manage Classes</h1>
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
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">{editingId ? 'Edit Class' : 'Add Class'}</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-grid me-2"></i>Class Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    aria-required="true"
                    placeholder="Enter class name"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-building me-2"></i>Faculty
                  </label>
                  <select
                    className="form-select"
                    value={facultyId}
                    onChange={(e) => {
                      setFacultyId(e.target.value);
                      fetchStreams(e.target.value);
                    }}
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
                    <i className="bi bi-diagram-3 me-2"></i>Stream
                  </label>
                  <select
                    className="form-select"
                    value={streamId}
                    onChange={(e) => {
                      setStreamId(e.target.value);
                      fetchPrograms(e.target.value);
                    }}
                    required
                    aria-required="true"
                    disabled={!facultyId}
                  >
                    <option value="">Select Stream</option>
                    {streams.map((stream) => (
                      <option key={stream.id} value={stream.id}>
                        {stream.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-book me-2"></i>Program
                  </label>
                  <select
                    className="form-select"
                    value={programId}
                    onChange={(e) => {
                      setProgramId(e.target.value);
                      fetchCourses(e.target.value);
                    }}
                    required
                    aria-required="true"
                    disabled={!streamId}
                  >
                    <option value="">Select Program</option>
                    {programs.map((program) => (
                      <option key={program.id} value={program.id}>
                        {program.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-journal-text me-2"></i>Course (Optional)
                  </label>
                  <select
                    className="form-select"
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    disabled={!programId}
                  >
                    <option value="">Select Course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name} ({course.code})
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-save me-2"></i>{editingId ? 'Update' : 'Add'} Class
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary ms-2"
                    onClick={() => {
                      setName('');
                      setFacultyId('');
                      setStreamId('');
                      setProgramId('');
                      setCourseId('');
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
              <h3 className="card-title mb-4">Class List</h3>
              {classes.length === 0 ? (
                <div className="alert alert-info">No classes available.</div>
              ) : (
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Class Name</th>
                      <th>Course</th>
                      <th>Program</th>
                      <th>Stream</th>
                      <th>Faculty</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classes.map((cls) => (
                      <tr key={cls.id}>
                        <td>{cls.id}</td>
                        <td>{cls.name}</td>
                        <td>{cls.course_name} ({cls.course_code})</td>
                        <td>{cls.program_name}</td>
                        <td>{cls.stream_name}</td>
                        <td>{cls.faculty_name}</td>
                        <td>
                          <button
                            className="btn btn-primary btn-sm me-2"
                            onClick={() => handleEdit(cls)}
                            aria-label={`Edit class ${cls.name}`}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(cls.id)}
                            aria-label={`Delete class ${cls.name}`}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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

export default ManageClasses;
