import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const StudentRatings = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [lecturers, setLecturers] = useState([]);
  const [submittedRatings, setSubmittedRatings] = useState([]);
  const [selectedLecturer, setSelectedLecturer] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [activeTab, setActiveTab] = useState('rate');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch lecturers
      const lecturersResponse = await api.get('/student/lecturers');
      setLecturers(lecturersResponse.data);

      // Fetch submitted ratings
      const ratingsResponse = await api.get('/student/ratings');
      setSubmittedRatings(ratingsResponse.data);

      setLoading(false);
    } catch (error) {
      console.error('Fetch data error:', error.response?.data);
      setError('Failed to load data');
      setLoading(false);
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    
    if (!selectedLecturer) {
      setError('Please select a lecturer');
      return;
    }

    try {
      await api.post('/student/ratings', {
        ratee_id: selectedLecturer,
        rating: parseInt(rating),
        comment: comment.trim()
      });

      setMessage('Rating submitted successfully!');
      setSelectedLecturer('');
      setRating(5);
      setComment('');
      fetchData(); // Refresh the data
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Submit rating error:', error.response?.data);
      setError(error.response?.data?.error || 'Failed to submit rating');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleUpdateRating = async (ratingId, newRating, newComment) => {
    try {
      await api.put(`/student/ratings/${ratingId}`, {
        rating: parseInt(newRating),
        comment: newComment.trim()
      });

      setMessage('Rating updated successfully!');
      fetchData(); // Refresh the data
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Update rating error:', error.response?.data);
      setError(error.response?.data?.error || 'Failed to update rating');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleDeleteRating = async (ratingId) => {
    if (!window.confirm('Are you sure you want to delete this rating?')) {
      return;
    }

    try {
      await api.delete(`/student/ratings/${ratingId}`);
      setMessage('Rating deleted successfully!');
      fetchData(); // Refresh the data
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Delete rating error:', error.response?.data);
      setError(error.response?.data?.error || 'Failed to delete rating');
      setTimeout(() => setError(''), 5000);
    }
  };

  const renderStars = (rating, interactive = false, onRatingChange = null) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`star ${interactive ? 'interactive' : ''} ${star <= rating ? 'filled' : ''}`}
            onClick={() => interactive && onRatingChange && onRatingChange(star)}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
          >
            <i className={`bi ${star <= rating ? 'bi-star-fill' : 'bi-star'} ${star <= rating ? 'text-warning' : 'text-muted'}`}></i>
          </span>
        ))}
      </div>
    );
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

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <div className="d-flex flex-column flex-shrink-0 p-4 bg-dark text-white shadow-lg" style={{ width: '280px' }}>
        <div className="text-center mb-4">
          <div
            className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: '60px', height: '60px' }}
          >
            <i className="bi bi-person-vcard fs-4"></i>
          </div>
          <h5 className="fw-bold mb-1">Student Portal</h5>
          <small className="text-muted">Learning Dashboard</small>
        </div>

        <hr className="my-3" />

        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-2">
            <Link to="/student" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-house me-3 fs-5"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/timetable" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-calendar-week me-3 fs-5"></i>
              <span>Timetable</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/classes" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-book me-3 fs-5"></i>
              <span>My Classes</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/ratings" className="nav-link active d-flex align-items-center py-3">
              <i className="bi bi-star me-3 fs-5"></i>
              <span>Rate Lecturers</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/monitoring" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-eye me-3 fs-5"></i>
              <span>Progress</span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link to="/student/profile" className="nav-link text-white d-flex align-items-center py-3">
              <i className="bi bi-person me-3 fs-5"></i>
              <span>Profile</span>
            </Link>
          </li>
        </ul>

        <hr className="my-4" />

        <div className="mt-auto">
          <div className="d-flex align-items-center mb-3 p-2 bg-dark rounded">
            <div
              className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3"
              style={{ width: '40px', height: '40px' }}
            >
              <i className="bi bi-person-fill text-white"></i>
            </div>
            <div>
              <small className="d-block fw-bold">{user?.name}</small>
              <small className="text-muted">Student ID: {user?.id}</small>
            </div>
          </div>
          <button
            className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center py-2"
            onClick={handleLogout}
          >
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
                <h1 className="h3 fw-bold text-primary mb-1">Rate Lecturers</h1>
                <p className="text-muted mb-0">Provide feedback for your lecturers</p>
              </div>
              <div className="col-auto">
                <span className="badge bg-primary fs-6 px-3 py-2">
                  <i className="bi bi-star me-2"></i>
                  {submittedRatings.length} Ratings
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow-1 py-4 px-5">
          {message && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              <i className="bi bi-check-circle me-2"></i>
              {message}
              <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
            </div>
          )}

          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="card border-0 shadow-lg rounded-3 mb-4">
            <div className="card-header bg-white border-0 py-4 px-5">
              <ul className="nav nav-tabs card-header-tabs">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'rate' ? 'active' : ''}`}
                    onClick={() => setActiveTab('rate')}
                  >
                    <i className="bi bi-pencil me-2"></i>
                    Rate Lecturer
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
                    onClick={() => setActiveTab('history')}
                  >
                    <i className="bi bi-clock me-2"></i>
                    Rating History ({submittedRatings.length})
                  </button>
                </li>
              </ul>
            </div>

            <div className="card-body p-0">
              {/* Rate Lecturer Tab */}
              {activeTab === 'rate' && (
                <div className="p-5">
                  <div className="row justify-content-center">
                    <div className="col-lg-8">
                      <div className="card border-0 shadow-sm">
                        <div className="card-header bg-primary text-white py-4">
                          <h4 className="card-title mb-0 text-center">
                            <i className="bi bi-star me-2"></i>
                            Submit Lecturer Rating
                          </h4>
                        </div>
                        <div className="card-body p-4">
                          <form onSubmit={handleSubmitRating}>
                            <div className="mb-4">
                              <label className="form-label fw-semibold">Select Lecturer *</label>
                              <select
                                className="form-select"
                                value={selectedLecturer}
                                onChange={(e) => setSelectedLecturer(e.target.value)}
                                required
                              >
                                <option value="">Choose a lecturer...</option>
                                {lecturers.map((lecturer) => (
                                  <option key={lecturer.id} value={lecturer.id}>
                                    {lecturer.name} - {lecturer.courses_taught}
                                  </option>
                                ))}
                              </select>
                              <small className="text-muted">
                                Only lecturers from your enrolled classes are shown
                              </small>
                            </div>

                            <div className="mb-4">
                              <label className="form-label fw-semibold">Rating *</label>
                              <div className="text-center mb-3">
                                {renderStars(rating, true, setRating)}
                                <div className="mt-2">
                                  <small className="text-muted">
                                    {rating} out of 5 stars
                                  </small>
                                </div>
                              </div>
                            </div>

                            <div className="mb-4">
                              <label className="form-label fw-semibold">Comments</label>
                              <textarea
                                className="form-control"
                                rows="4"
                                placeholder="Share your feedback about the lecturer (optional)"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                              ></textarea>
                              <small className="text-muted">
                                Your comments help lecturers improve their teaching
                              </small>
                            </div>

                            <div className="d-grid">
                              <button type="submit" className="btn btn-primary btn-lg py-3">
                                <i className="bi bi-send me-2"></i>
                                Submit Rating
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Rating History Tab */}
              {activeTab === 'history' && (
                <div className="p-4">
                  {submittedRatings.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-star display-1 text-muted mb-3"></i>
                      <h4 className="text-muted mb-3">No Ratings Submitted</h4>
                      <p className="text-muted mb-4">You haven't rated any lecturers yet.</p>
                      <button
                        className="btn btn-primary"
                        onClick={() => setActiveTab('rate')}
                      >
                        <i className="bi bi-pencil me-2"></i>Rate a Lecturer
                      </button>
                    </div>
                  ) : (
                    <div className="row">
                      {submittedRatings.map((ratingItem) => (
                        <div key={ratingItem.id} className="col-lg-6 mb-4">
                          <div className="card border-0 shadow-sm h-100">
                            <div className="card-header bg-light py-3">
                              <div className="d-flex justify-content-between align-items-center">
                                <h6 className="card-title mb-0">{ratingItem.lecturer_name}</h6>
                                <small className="text-muted">
                                  {new Date(ratingItem.created_at).toLocaleDateString()}
                                </small>
                              </div>
                            </div>
                            <div className="card-body">
                              <div className="mb-3">
                                {renderStars(ratingItem.rating)}
                              </div>
                              {ratingItem.comment && (
                                <div className="mb-3">
                                  <p className="card-text">{ratingItem.comment}</p>
                                </div>
                              )}
                              {ratingItem.course_name && (
                                <small className="text-muted d-block">
                                  <i className="bi bi-book me-1"></i>
                                  {ratingItem.course_name}
                                </small>
                              )}
                            </div>
                            <div className="card-footer bg-transparent">
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-outline-primary btn-sm"
                                  onClick={() => {
                                    const newRating = prompt('Enter new rating (1-5):', ratingItem.rating);
                                    const newComment = prompt('Enter new comment:', ratingItem.comment);
                                    if (newRating && newComment !== null) {
                                      handleUpdateRating(ratingItem.id, newRating, newComment);
                                    }
                                  }}
                                >
                                  <i className="bi bi-pencil me-1"></i>Edit
                                </button>
                                <button
                                  className="btn btn-outline-danger btn-sm"
                                  onClick={() => handleDeleteRating(ratingItem.id)}
                                >
                                  <i className="bi bi-trash me-1"></i>Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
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
};

export default StudentRatings;