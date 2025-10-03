import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function AssignPL() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [users, setUsers] = useState([]);
  const [programId, setProgramId] = useState('');
  const [plId, setPlId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    fetchProgramsWithPL();
    fetchUsers();
  }, [user]);

  // Enhanced data fetching with better error handling
  const fetchProgramsWithPL = async () => {
    setLoading(true);
    try {
      const response = await api.get('/programs');
      console.log('🔍 Raw programs response:', response.data);
      
      // Check if programs have pl_id field
      const programsWithPLDetails = await Promise.all(
        response.data.map(async (program) => {
          console.log(`📋 Program ${program.id}:`, program);
          
          // If program has pl_id, fetch PL details
          if (program.pl_id) {
            try {
              console.log(`🔄 Fetching PL details for program ${program.id}, PL ID: ${program.pl_id}`);
              const plResponse = await api.get(`/users/${program.pl_id}`);
              console.log(`✅ PL details for ${program.pl_id}:`, plResponse.data);
              
              return {
                ...program,
                pl_name: plResponse.data.name,
                pl_email: plResponse.data.email
              };
            } catch (error) {
              console.error(`❌ Error fetching PL details:`, error);
              return {
                ...program,
                pl_name: 'Error loading',
                pl_email: 'Error loading'
              };
            }
          } else {
            console.log(`ℹ️ Program ${program.id} has no PL assigned`);
            return {
              ...program,
              pl_name: null,
              pl_email: null
            };
          }
        })
      );
      
      console.log('🎯 Final programs data:', programsWithPLDetails);
      setPrograms(programsWithPLDetails);
    } catch (error) {
      console.error('❌ Failed to fetch programs:', error);
      setError('Failed to fetch programs: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users', { params: { role: 'pl' } });
      console.log('👥 PL Users:', response.data);
      setUsers(response.data);
    } catch (error) {
      console.error('❌ Failed to fetch Program Leaders:', error);
      setError('Failed to fetch Program Leaders: ' + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!programId || !plId) {
      setError('Please select both a program and a program leader');
      return;
    }

    setLoading(true);
    try {
      console.log(`🚀 Assigning PL ${plId} to program ${programId}`);
      const response = await api.post('/assign-pl', { programId, plId });
      console.log('✅ Assignment response:', response.data);
      
      setSuccess('Program Leader assigned successfully');
      setProgramId('');
      setPlId('');
      
      // Wait a bit before refreshing to ensure backend updates
      setTimeout(() => {
        fetchProgramsWithPL();
      }, 500);
      
    } catch (error) {
      console.error('❌ Assignment error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Assignment failed';
      setError(`Assignment failed: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassign = async (programIdToUnassign) => {
    if (window.confirm('Are you sure you want to unassign this Program Leader?')) {
      setLoading(true);
      try {
        console.log(`🗑️ Unassigning PL from program ${programIdToUnassign}`);
        const response = await api.post('/unassign-pl', { programId: programIdToUnassign });
        console.log('✅ Unassignment response:', response.data);
        
        setSuccess('Program Leader unassigned successfully');
        
        // Wait a bit before refreshing to ensure backend updates
        setTimeout(() => {
          fetchProgramsWithPL();
        }, 500);
        
      } catch (error) {
        console.error('❌ Unassign error:', error);
        setError('Failed to unassign Program Leader: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get assigned programs (with PL) and unassigned programs
  const assignedPrograms = programs.filter(program => program.pl_id);
  const unassignedPrograms = programs.filter(program => !program.pl_id);

  console.log('📊 Current state:', {
    totalPrograms: programs.length,
    assignedPrograms: assignedPrograms.length,
    unassignedPrograms: unassignedPrograms.length,
    availablePLs: users.length,
    selectedProgram: programId,
    selectedPL: plId
  });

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
          <h1 className="display-5">Assign Program Leaders</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          {error && (
            <div className="alert alert-danger mb-4">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}
          {success && (
            <div className="alert alert-success mb-4">
              <i className="bi bi-check-circle me-2"></i>
              {success}
            </div>
          )}
          
          {loading && (
            <div className="alert alert-info mb-4">
              <i className="bi bi-arrow-repeat me-2"></i>Loading data...
            </div>
          )}

          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">
                <i className="bi bi-person-plus me-2"></i>
                Assign Program Leader
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold">
                    <i className="bi bi-book me-2"></i>Program
                  </label>
                  <select
                    className="form-select"
                    value={programId}
                    onChange={(e) => setProgramId(e.target.value)}
                    required
                    disabled={loading}
                  >
                    <option value="">Select Program</option>
                    {unassignedPrograms.map((program) => (
                      <option key={program.id} value={program.id}>
                        {program.name} ({program.stream_name})
                      </option>
                    ))}
                  </select>
                  <div className="form-text">
                    <i className="bi bi-info-circle me-1"></i>
                    {unassignedPrograms.length} unassigned program(s) available
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">
                    <i className="bi bi-person-gear me-2"></i>Program Leader
                  </label>
                  <select
                    className="form-select"
                    value={plId}
                    onChange={(e) => setPlId(e.target.value)}
                    required
                    disabled={loading}
                  >
                    <option value="">Select Program Leader</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} (ID: {user.id}) - {user.email}
                      </option>
                    ))}
                  </select>
                  <div className="form-text">
                    <i className="bi bi-info-circle me-1"></i>
                    {users.length} Program Leader(s) available
                  </div>
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading || !programId || !plId}
                >
                  <i className="bi bi-person-plus me-2"></i>
                  {loading ? 'Assigning...' : 'Assign Program Leader'}
                </button>
              </form>
            </div>
          </div>

          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">
                <i className="bi bi-list-check me-2"></i>
                Assigned Program Leaders
              </h3>
              
              {assignedPrograms.length === 0 ? (
                <div className="alert alert-warning">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  No Program Leaders are currently assigned to any programs.
                  {programs.length > 0 && (
                    <div className="mt-2">
                      <small>
                        Found {programs.length} programs but none have PL assignments. 
                        Check if programs have <code>pl_id</code> field in the database.
                      </small>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="mb-3">
                    <span className="badge bg-success fs-6">
                      <i className="bi bi-check-circle me-1"></i>
                      {assignedPrograms.length} program(s) with assigned PL
                    </span>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-striped table-hover">
                      <thead className="table-dark">
                        <tr>
                          <th>Program ID</th>
                          <th>Program Name</th>
                          <th>Stream</th>
                          <th>PL Name</th>
                          <th>PL Email</th>
                          <th>PL User ID</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {assignedPrograms.map((program) => (
                          <tr key={program.id}>
                            <td>
                              <code>{program.id}</code>
                            </td>
                            <td>
                              <strong>{program.name}</strong>
                            </td>
                            <td>{program.stream_name}</td>
                            <td>
                              <i className="bi bi-person-fill me-2 text-primary"></i>
                              <strong>{program.pl_name}</strong>
                            </td>
                            <td>
                              {program.pl_email ? (
                                <a href={`mailto:${program.pl_email}`} className="text-decoration-none">
                                  <i className="bi bi-envelope me-1"></i>
                                  {program.pl_email}
                                </a>
                              ) : (
                                <span className="text-muted">N/A</span>
                              )}
                            </td>
                            <td>
                              <code>{program.pl_id}</code>
                            </td>
                            <td>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => handleUnassign(program.id)}
                                title="Unassign Program Leader"
                                disabled={loading}
                              >
                                <i className="bi bi-person-dash me-1"></i>
                                Unassign
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Enhanced Debug Information */}
          <div className="card shadow mt-4 border-warning">
            <div className="card-header bg-warning text-dark">
              <h5 className="card-title mb-0">
                <i className="bi bi-bug me-2"></i>
                Debug Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <h6>Programs Summary</h6>
                    <ul className="list-unstyled">
                      <li>✅ <strong>Total Programs:</strong> {programs.length}</li>
                      <li>🎯 <strong>Assigned Programs:</strong> 
                        <span className={assignedPrograms.length > 0 ? "text-success fw-bold" : "text-danger"}>
                          {assignedPrograms.length}
                        </span>
                      </li>
                      <li>📋 <strong>Unassigned Programs:</strong> {unassignedPrograms.length}</li>
                    </ul>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <h6>Current Selection</h6>
                    <ul className="list-unstyled">
                      <li>👥 <strong>Available PLs:</strong> {users.length}</li>
                      <li>📚 <strong>Selected Program:</strong> {programId || 'None'}</li>
                      <li>👤 <strong>Selected PL:</strong> {plId || 'None'}</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              {/* Raw data inspection */}
              <details>
                <summary className="btn btn-sm btn-outline-warning mb-3">
                  <i className="bi bi-code-slash me-1"></i>
                  Inspect Raw Data
                </summary>
                <div className="row mt-2">
                  <div className="col-md-6">
                    <h6>First 3 Programs (Raw):</h6>
                    <pre className="bg-dark text-light p-3 small rounded" style={{maxHeight: '200px', overflow: 'auto'}}>
                      {JSON.stringify(programs.slice(0, 3), null, 2)}
                    </pre>
                  </div>
                  <div className="col-md-6">
                    <h6>All PL Users (Raw):</h6>
                    <pre className="bg-dark text-light p-3 small rounded" style={{maxHeight: '200px', overflow: 'auto'}}>
                      {JSON.stringify(users, null, 2)}
                    </pre>
                  </div>
                </div>
              </details>

              {/* Data quality check */}
              <div className="mt-3 p-3 bg-light rounded">
                <h6>Data Quality Check</h6>
                <ul className="list-unstyled small">
                  <li>
                    {programs.some(p => p.pl_id) ? '✅' : '❌'} 
                    Programs with pl_id field: {programs.filter(p => p.pl_id).length}
                  </li>
                  <li>
                    {programs.some(p => p.pl_name) ? '✅' : '❌'} 
                    Programs with pl_name: {programs.filter(p => p.pl_name).length}
                  </li>
                  <li>
                    {users.length > 0 ? '✅' : '❌'} 
                    PL Users loaded: {users.length}
                  </li>
                </ul>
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

export default AssignPL;