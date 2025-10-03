import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function LecturerRatings() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [ratings, setRatings] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRatings();
  }, []);

  const fetchRatings = async () => {
    try {
      const response = await api.get('/lecturer/ratings'); // REMOVED /api prefix
      setRatings(response.data);
      calculateAverageRating(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch ratings error:', error.response?.data);
      alert('Failed to fetch ratings');
      setLoading(false);
    }
  };

  const calculateAverageRating = (ratingsData) => {
    if (ratingsData.length === 0) {
      setAverageRating(0);
      return;
    }
    
    const total = ratingsData.reduce((sum, rating) => sum + rating.rating, 0);
    const average = total / ratingsData.length;
    setAverageRating(parseFloat(average.toFixed(1)));
  };

  // Function to render star rating display
  const renderStars = (ratingValue, size = 'fs-6') => {
    return (
      <div className="d-flex align-items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`bi ${star <= ratingValue ? 'bi-star-fill text-warning' : 'bi-star text-muted'} ${size} me-1`}
          ></i>
        ))}
        <span className="ms-2 fw-semibold text-dark">{ratingValue}.0</span>
      </div>
    );
  };

  // Function to render average rating with larger stars
  const renderAverageRating = () => {
    return (
      <div className="d-flex align-items-center justify-content-center mb-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`bi ${star <= averageRating ? 'bi-star-fill text-warning' : 'bi-star text-muted'} fs-1 me-1`}
          ></i>
        ))}
      </div>
    );
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <div className="d-flex flex-column flex-shrink-0 p-4 bg-dark text-white shadow-lg" style={{ width: '280px' }}>
        <div className="text-center mb-4">
          <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
            <i className="bi bi-person-check fs-4"></i>
          </div>
          <h5 className="fw-bold mb-1">Lecturer Panel</h5>
          <small className="text-muted">Teaching Dashboard</small>
        </div>
        
        <hr className="my-3" />
        
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-2">
            <Link to="/lecturer" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-house me-3 fs-5"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/lecturer/classes" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-grid me-3 fs-5"></i>
              <span>My Classes</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/lecturer/reports" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-file-earmark-text me-3 fs-5"></i>
              <span>My Reports</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/lecturer/monitoring" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-eye me-3 fs-5"></i>
              <span>Monitoring</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/lecturer/ratings" className="nav-link active d-flex align-items-center py-3">
              <i className="bi bi-star me-3 fs-5"></i>
              <span>My Ratings</span>
            </Link>
          </li>
        </ul>
        
        <hr className="my-4" />
        
        <div className="mt-auto">
          <div className="d-flex align-items-center mb-3 p-2 bg-dark rounded">
            <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
              <i className="bi bi-person-fill text-white"></i>
            </div>
            <div>
              <small className="d-block fw-bold">{user?.name}</small>
              <small className="text-muted">ID: {user?.id}</small>
            </div>
          </div>
          <button className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center py-2" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column">
        <header className="bg-white shadow-sm border-bottom">
          <div className="container-fluid py-4 px-5">
            <div className="row align-items-center">
              <div className="col">
                <h1 className="h3 fw-bold text-primary mb-1">My Ratings & Feedback</h1>
                <p className="text-muted mb-0">View ratings from students and Principal Lecturers</p>
              </div>
              <div className="col-auto">
                <div className="d-flex align-items-center">
                  <span className="badge bg-primary fs-6 me-3 px-3 py-2">
                    <i className="bi bi-star me-2"></i>
                    {ratings.length} Ratings
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow-1 py-4 px-5">
          {/* Overall Rating Summary Card */}
          <div className="card border-0 shadow-lg rounded-3 mb-5">
            <div className="card-header bg-primary text-white py-4 px-5">
              <h3 className="card-title mb-0 fw-bold">
                <i className="bi bi-graph-up me-2"></i>Overall Performance Summary
              </h3>
            </div>
            <div className="card-body p-5">
              <div className="row text-center">
                <div className="col-md-4 mb-4">
                  <div className="bg-primary bg-opacity-10 rounded-3 p-4 h-100">
                    {renderAverageRating()}
                    <h2 className="fw-bold text-primary mb-1">{averageRating}/5.0</h2>
                    <p className="text-muted mb-0">Average Rating</p>
                  </div>
                </div>
                <div className="col-md-4 mb-4">
                  <div className="bg-success bg-opacity-10 rounded-3 p-4 h-100">
                    <i className="bi bi-people display-4 text-success mb-3"></i>
                    <h2 className="fw-bold text-success mb-1">{ratings.length}</h2>
                    <p className="text-muted mb-0">Total Ratings</p>
                  </div>
                </div>
                <div className="col-md-4 mb-4">
                  <div className="bg-info bg-opacity-10 rounded-3 p-4 h-100">
                    <i className="bi bi-chat-left-text display-4 text-info mb-3"></i>
                    <h2 className="fw-bold text-info mb-1">
                      {ratings.filter(r => r.comment && r.comment.trim() !== '').length}
                    </h2>
                    <p className="text-muted mb-0">With Comments</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Ratings History Card */}
          <div className="card border-0 shadow-lg rounded-3">
            <div className="card-header bg-primary text-white py-4 px-5">
              <div className="row align-items-center">
                <div className="col">
                  <h3 className="card-title mb-0 fw-bold">
                    <i className="bi bi-list-ul me-2"></i>All Ratings & Feedback
                  </h3>
                </div>
                <div className="col-auto">
                  <span className="badge bg-light text-primary fs-6 px-3 py-2">
                    {ratings.length} entries
                  </span>
                </div>
              </div>
            </div>
            
            <div className="card-body p-0">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary mb-3" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-muted">Loading your ratings...</p>
                </div>
              ) : ratings.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-star display-1 text-muted mb-3"></i>
                  <h4 className="text-muted mb-3">No Ratings Yet</h4>
                  <p className="text-muted mb-4">You haven't received any ratings from students or Principal Lecturers yet.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Rater</th>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Role</th>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Rating</th>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Feedback</th>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ratings.map((rating) => (
                        <tr key={rating.id} className="border-bottom">
                          <td className="px-4 py-4">
                            <div className="d-flex align-items-center">
                              <div className={`rounded-circle d-flex align-items-center justify-content-center me-3 ${
                                rating.rater_role === 'student' ? 'bg-success bg-opacity-10' : 
                                rating.rater_role === 'prl' ? 'bg-primary bg-opacity-10' : 'bg-info bg-opacity-10'
                              }`} style={{ width: '40px', height: '40px' }}>
                                <i className={`bi bi-person-fill ${
                                  rating.rater_role === 'student' ? 'text-success' : 
                                  rating.rater_role === 'prl' ? 'text-primary' : 'text-info'
                                }`}></i>
                              </div>
                              <div>
                                <div className="fw-semibold text-dark">{rating.rater_name}</div>
                                <small className="text-muted">ID: {rating.rater_id}</small>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`badge ${
                              rating.rater_role === 'student' ? 'bg-success' : 
                              rating.rater_role === 'prl' ? 'bg-primary' : 'bg-info'
                            } text-capitalize`}>
                              {rating.rater_role === 'prl' ? 'Principal Lecturer' : 
                               rating.rater_role === 'pl' ? 'Program Leader' : 
                               rating.rater_role}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            {renderStars(rating.rating, 'fs-5')}
                          </td>
                          <td className="px-4 py-4">
                            <div className="maxw-300">
                              {rating.comment ? (
                                <div className="bg-light rounded p-3">
                                  <p className="mb-0 text-dark">{rating.comment}</p>
                                </div>
                              ) : (
                                <span className="text-muted fst-italic">No comment provided</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="text-muted small">
                              {new Date(rating.created_at).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </div>
                            <div className="text-muted smaller">
                              {new Date(rating.created_at).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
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

        <footer className="bg-dark text-white py-4 mt-auto">
          <div className="container-fluid text-center">
            <p className="mb-0">&copy; 2025 LUCT Reporting System. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default LecturerRatings;