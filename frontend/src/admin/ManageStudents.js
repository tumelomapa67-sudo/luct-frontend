import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function ManageStudents() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/unauthorized');
      return;
    }
    fetchStudents();
  }, [user, navigate]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      console.log('Fetching students...');
      const response = await api.get('/admin/students');
      console.log('Students response:', response.data);
      setStudents(response.data);
      setError('');
    } catch (error) {
      console.error('Fetch students error:', error.response?.data || error.message);
      setError('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const generateStudentID = (student) => {
    const currentYear = new Date().getFullYear();
    const programCode = student.program_name ? student.program_name.substring(0, 3).toUpperCase() : 'STD';
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `${programCode}${currentYear}${randomNum}`;
  };

  const assignStudentID = async (student) => {
    try {
      setError('');
      setMessage('');
      
      const student_id = generateStudentID(student);
      
      console.log('Assigning student ID:', { user_id: student.id, student_id });
      await api.put(`/admin/students/${student.id}/assign-id`, { 
        student_id: student_id 
      });
      
      setMessage(`Student ID ${student_id} assigned to ${student.name}`);
      fetchStudents(); // Refresh the list
    } catch (error) {
      console.error('Assign student ID error:', error.response?.data || error.message);
      setError(error.response?.data?.error || 'Failed to assign student ID');
    }
  };

  const deleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await api.delete(`/admin/students/${studentId}`);
        setMessage('Student deleted successfully');
        setError('');
        fetchStudents(); // Refresh the list
      } catch (error) {
        console.error('Error deleting student:', error);
        setError('Failed to delete student');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="d-flex min-vh-100">
        <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
          {/* Sidebar */}
        </div>
        <div className="flex-grow-1 bg-light d-flex justify-content-center align-items-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex min-vh-100">
      <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
        <h4 className="text-center">
          <i className="bi bi-gear me-2"></i>Admin Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/admin" className="nav-link text-white">
              <i className="bi bi-house me-2"></i>Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/admin/manage-users" className="nav-link text-white">
              <i className="bi bi-person-plus me-2"></i>Manage Users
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
            <Link to="/admin/manage-students" className="nav-link active">
              <i className="bi bi-people me-2"></i>Manage Students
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
          <h1 className="display-5">Manage Students</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}
          {message && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              {message}
              <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
            </div>
          )}

          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-people me-2"></i>
                Student List ({students.length} students)
              </h5>
            </div>
            <div className="card-body">
              {students.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-people display-1 text-muted"></i>
                  <p className="text-muted mt-3">No students found.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-dark">
                      <tr>
                        <th>Status</th>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Program</th>
                        <th>Profile</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map(student => (
                        <tr key={student.id} className={!student.student_id ? 'table-warning' : ''}>
                          <td>
                            <span className={`badge ${!student.student_id ? 'bg-warning' : 'bg-success'}`}>
                              {!student.student_id ? 'Unassigned' : 'Assigned'}
                            </span>
                          </td>
                          <td>
                            {student.student_id ? (
                              <strong className="text-success">{student.student_id}</strong>
                            ) : (
                              <span className="text-muted fst-italic">Not assigned</span>
                            )}
                          </td>
                          <td>{student.name}</td>
                          <td>{student.email}</td>
                          <td>{student.program_name || 'Not specified'}</td>
                          <td>
                            <span className={`badge ${student.profile_set ? 'bg-success' : 'bg-secondary'}`}>
                              {student.profile_set ? 'Complete' : 'Incomplete'}
                            </span>
                          </td>
                          <td>
                            <div className="btn-group btn-group-sm">
                              {!student.student_id && (
                                <button
                                  className="btn btn-primary"
                                  onClick={() => assignStudentID(student)}
                                  title="Assign Student ID"
                                >
                                  <i className="bi bi-key"></i> Assign ID
                                </button>
                              )}
                              <button
                                className="btn btn-danger"
                                onClick={() => deleteStudent(student.id)}
                                title="Delete Student"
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

          <div className="card mt-4">
            <div className="card-header bg-info text-white">
              <h6 className="mb-0">
                <i className="bi bi-info-circle me-2"></i>
                Instructions
              </h6>
            </div>
            <div className="card-body">
              <ul className="mb-0">
                <li><span className="badge bg-warning">Unassigned</span> - Students registered but waiting for Student ID assignment</li>
                <li><span className="badge bg-success">Assigned</span> - Students with assigned Student IDs</li>
                <li>Use "Assign ID" button to generate and assign Student IDs to new students</li>
                <li>Student IDs are automatically generated based on program and year</li>
                <li>After receiving their ID, students can complete their profile setup</li>
              </ul>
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

export default ManageStudents;