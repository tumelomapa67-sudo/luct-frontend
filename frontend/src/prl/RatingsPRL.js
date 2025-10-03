import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function RatingsPRL() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [ratings, setRatings] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [rateeId, setRateeId] = useState('');
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    fetchRatings();
    fetchLecturers();
  }, []);

  const fetchRatings = async () => {
    try {
      const response = await api.get('/prl/ratings');
      setRatings(response.data);
    } catch (error) {
      console.error('Fetch ratings error:', error.response?.data);
      alert('Failed to fetch ratings');
    }
  };

  const fetchLecturers = async () => {
    try {
      const response = await api.get('/prl/lecturers');
      setLecturers(response.data);
    } catch (error) {
      console.error('Fetch lecturers error:', error.response?.data);
      alert('Failed to fetch lecturers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/prl/ratings', { ratee_id: rateeId, rating: parseInt(rating), comment });
      alert('Rating submitted');
      setRateeId('');
      setRating('');
      setComment('');
      fetchRatings();
    } catch (error) {
      console.error('Error submitting rating:', error.response?.data);
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Function to render star rating display
  const renderStars = (ratingValue, size = 'fs-6') => {
    return (
      <div className="d-flex">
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

  // Function to render interactive star rating input
  const renderStarInput = () => {
    return (
      <div className="d-flex align-items-center">
        <div className="d-flex me-3">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className="btn btn-link p-0 me-1"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star.toString())}
            >
              <i
                className={`bi ${
                  star <= (hoverRating || rating) ? 'bi-star-fill text-warning' : 'bi-star text-muted'
                } fs-2`}
                style={{ transition: 'all 0.2s ease' }}
              ></i>
            </button>
          ))}
        </div>
        <span className="text-muted">
          {hoverRating > 0 ? `Rate: ${hoverRating} star${hoverRating > 1 ? 's' : ''}` : 
           rating ? `Selected: ${rating} star${rating > 1 ? 's' : ''}` : 'Select rating'}
        </span>
      </div>
    );
  };

  // Generate truly unique key for each rating item
  const generateRatingKey = (ratingItem, index) => {
    // Use a combination of all available data plus index to ensure uniqueness
    const baseKey = `${ratingItem.id}_${ratingItem.rater_id}_${ratingItem.ratee_id}_${ratingItem.created_at}`;
    return `${baseKey}_${index}`;
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <div className="d-flex flex-column flex-shrink-0 p-4 bg-dark text-white shadow-lg" style={{ width: '280px' }}>
        <div className="text-center mb-4">
          <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
            <i className="bi bi-person-gear fs-4"></i>
          </div>
          <h5 className="fw-bold mb-1">Principal Lecturer</h5>
          <small className="text-muted">Administrative Panel</small>
        </div>
        
        <hr className="my-3" />
        
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-2">
            <Link to="/prl" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-house me-3 fs-5"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/prl/manage-courses" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-book me-3 fs-5"></i>
              <span>Manage Courses</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/prl/assign-lecturers" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-person-plus me-3 fs-5"></i>
              <span>Assign Lecturers</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/prl/view-reports" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-file-earmark-text me-3 fs-5"></i>
              <span>View Reports</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/prl/monitoring" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-eye me-3 fs-5"></i>
              <span>Monitoring</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/prl/manage-classes" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-grid me-3 fs-5"></i>
              <span>Manage Classes</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/prl/manage-lectures" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-easel me-3 fs-5"></i>
              <span>Manage Lectures</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/prl/ratings" className="nav-link active d-flex align-items-center py-3">
              <i className="bi bi-star me-3 fs-5"></i>
              <span>Ratings</span>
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
                <h1 className="h3 fw-bold text-primary mb-1">Lecturer Ratings</h1>
                <p className="text-muted mb-0">Rate and review lecturer performance</p>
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
          {/* Submit Rating Card */}
          <div className="card border-0 shadow-lg rounded-3 mb-5">
            <div className="card-header bg-primary text-white py-4 px-5">
              <h3 className="card-title mb-0 fw-bold">
                <i className="bi bi-star-fill me-2"></i>Submit New Rating
              </h3>
            </div>
            <div className="card-body p-5">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-4">
                    <label className="form-label fw-semibold text-dark mb-3">
                      <i className="bi bi-person me-2 text-primary"></i>Select Lecturer
                    </label>
                    <select
                      className="form-select border-2 rounded-3 py-3 px-4"
                      value={rateeId}
                      onChange={(e) => setRateeId(e.target.value)}
                      required
                    >
                      <option value="">Choose a lecturer to rate...</option>
                      {lecturers.map((lecturer) => (
                        <option key={lecturer.id} value={lecturer.id}>
                          {lecturer.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-md-6 mb-4">
                    <label className="form-label fw-semibold text-dark mb-3">
                      <i className="bi bi-star me-2 text-primary"></i>Your Rating
                    </label>
                    {renderStarInput()}
                    <input
                      type="hidden"
                      value={rating}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark mb-3">
                    <i className="bi bi-chat-left-text me-2 text-primary"></i>Comments & Feedback
                  </label>
                  <textarea
                    className="form-control border-2 rounded-3 p-4"
                    rows="4"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your feedback about this lecturer's performance, teaching style, strengths, or areas for improvement..."
                    style={{ resize: 'none' }}
                  />
                  <div className="form-text text-muted mt-2">
                    Your constructive feedback helps lecturers improve their teaching quality.
                  </div>
                </div>

                <div className="text-end">
                  <button 
                    type="submit" 
                    className="btn btn-primary px-5 py-3 fw-semibold d-flex align-items-center"
                    disabled={!rating || !rateeId}
                  >
                    <i className="bi bi-save me-2"></i>Submit Rating
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Ratings History Card */}
          <div className="card border-0 shadow-lg rounded-3">
            <div className="card-header bg-primary text-white py-4 px-5">
              <h3 className="card-title mb-0 fw-bold">
                <i className="bi bi-list-ul me-2"></i>Rating History
              </h3>
            </div>
            <div className="card-body p-0">
              {ratings.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-star display-1 text-muted mb-3"></i>
                  <h4 className="text-muted mb-3">No Ratings Yet</h4>
                  <p className="text-muted mb-4">Submit your first rating to see it displayed here.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Rater</th>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Lecturer</th>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Rating</th>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Comment</th>
                        <th className="px-4 py-3 fw-semibold text-dark border-0">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ratings.map((ratingItem, index) => (
                        <tr key={generateRatingKey(ratingItem, index)} className="border-bottom">
                          <td className="px-4 py-4">
                            <div className="d-flex align-items-center">
                              <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                                <i className="bi bi-person text-primary"></i>
                              </div>
                              <div>
                                <div className="fw-semibold text-dark">{ratingItem.rater_name}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="d-flex align-items-center">
                              <div className="bg-success bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                                <i className="bi bi-person-check text-success"></i>
                              </div>
                              <div>
                                <div className="fw-semibold text-dark">{ratingItem.ratee_name}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            {renderStars(ratingItem.rating, 'fs-5')}
                          </td>
                          <td className="px-4 py-4">
                            <div className="maxw-300">
                              {ratingItem.comment ? (
                                <div className="bg-light rounded p-3">
                                  <p className="mb-0 text-dark">{ratingItem.comment}</p>
                                </div>
                              ) : (
                                <span className="text-muted fst-italic">No comment</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="text-muted small">
                              {new Date(ratingItem.created_at).toLocaleDateString()}
                            </div>
                            <div className="text-muted smaller">
                              {new Date(ratingItem.created_at).toLocaleTimeString()}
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

export default RatingsPRL;