import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function PRLCreateReport() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [formData, setFormData] = useState({
    program_id: '',
    title: '',
    content: '',
    recommendations: '',
    priority: 'medium'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      const response = await api.get('/prl/programs');
      setPrograms(response.data);
    } catch (error) {
      console.error('Error fetching programs:', error);
      setError('Failed to load programs');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/prl/reports-to-pl', formData);
      setSuccess('Report submitted successfully to Program Leader');
      setFormData({
        program_id: '',
        title: '',
        content: '',
        recommendations: '',
        priority: 'medium'
      });
    } catch (error) {
      console.error('Error submitting report:', error);
      setError('Failed to submit report: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="d-flex min-vh-100">
      {/* Sidebar */}
      <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
        <h4 className="text-center">
          <i className="bi bi-person-badge me-2"></i>PRL Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/prl" className="nav-link text-white">
              <i className="bi bi-speedometer2 me-2"></i>Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/create-report" className="nav-link active">
              <i className="bi bi-plus-circle me-2"></i>Create Report to PL
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/prl/my-reports" className="nav-link text-white">
              <i className="bi bi-clipboard-check me-2"></i>My Reports to PL
            </Link>
          </li>
          
        </ul>
        <hr />
        <button className="btn btn-danger" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-2"></i>Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 bg-light">
        <header className="bg-primary text-white p-4">
          <h1 className="display-5">Create Report to Program Leader</h1>
          <p className="lead">Welcome, {user?.name}</p>
        </header>

        <main className="container my-5">
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h5 className="card-title mb-0">
                <i className="bi bi-file-earmark-text me-2"></i>
                Submit Report to Program Leader
              </h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Program</label>
                      <select
                        className="form-select"
                        name="program_id"
                        value={formData.program_id}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Program</option>
                        {programs.map(program => (
                          <option key={program.id} value={program.id}>
                            {program.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Priority</label>
                      <select
                        className="form-select"
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        required
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Report Title</label>
                  <input
                    type="text"
                    className="form-control"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter a descriptive title for your report"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Report Content</label>
                  <textarea
                    className="form-control"
                    rows="8"
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    placeholder="Provide detailed information about stream performance, issues, achievements, or recommendations..."
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Specific Recommendations</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    name="recommendations"
                    value={formData.recommendations}
                    onChange={handleChange}
                    placeholder="List specific actions or recommendations for the Program Leader..."
                  />
                </div>

                <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                  <Link to="/prl" className="btn btn-secondary me-md-2">
                    <i className="bi bi-arrow-left me-2"></i>Cancel
                  </Link>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    <i className="bi bi-send me-2"></i>
                    {loading ? 'Submitting...' : 'Submit to Program Leader'}
                  </button>
                </div>
              </form>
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

export default PRLCreateReport;
