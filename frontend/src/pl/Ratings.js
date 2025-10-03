import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import api from '../Api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function Ratings() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [ratings, setRatings] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [rateeId, setRateeId] = useState('');
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchRatings();
    fetchLecturers();
  }, []);

  const fetchRatings = async () => {
    try {
      const response = await api.get('/ratings');
      setRatings(response.data);
    } catch (error) {
      alert('Failed to fetch ratings');
    }
  };

  const fetchLecturers = async () => {
    try {
      const response = await api.get('/pl/lecturers');
      setLecturers(response.data);
    } catch (error) {
      console.error('Fetch lecturers error:', error.response?.data);
      alert('Failed to fetch lecturers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/ratings', { ratee_id: rateeId, rating: parseInt(rating), comment });
      alert('Rating submitted');
      setRateeId('');
      setRating('');
      setComment('');
      fetchRatings();
    } catch (error) {
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderStars = (ratingValue, isInteractive = false, onClick) => {
    const rating = parseInt(ratingValue);
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <i
          key={i}
          className={`bi ${i <= rating ? 'bi-star-fill' : 'bi-star'} text-warning me-1 fs-4`}
          style={{ cursor: isInteractive ? 'pointer' : 'default' }}
          onClick={() => isInteractive && onClick && onClick(i)}
        ></i>
      );
    }
    return stars;
  };

  return (
    <div className="d-flex min-vh-100">
      <div className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white" style={{ width: '250px' }}>
        <h4 className="text-center">
          <i className="bi bi-person-gear me-2"></i>Program Leader Menu
        </h4>
        <hr />
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item">
            <Link to="/pl/manage-courses" className="nav-link text-white">
              <i className="bi bi-book me-2"></i>Manage Courses
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/assign-lecturers" className="nav-link text-white">
              <i className="bi bi-person-plus me-2"></i>Assign Lecturers
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/view-reports" className="nav-link text-white">
              <i className="bi bi-file-earmark-text me-2"></i>View Reports
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/monitoring" className="nav-link text-white">
              <i className="bi bi-eye me-2"></i>Monitoring
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/manage-classes" className="nav-link text-white">
              <i className="bi bi-grid me-2"></i>Manage Classes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/manage-lectures" className="nav-link text-white">
              <i className="bi bi-easel me-2"></i>Manage Lectures
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/pl/ratings" className="nav-link active">
              <i className="bi bi-star me-2"></i>Ratings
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
          <h1 className="display-5">Ratings</h1>
          <p className="lead">Welcome, {user?.name} (ID: {user?.id})</p>
        </header>
        <main className="container my-5">
          <div className="card shadow mb-4">
            <div className="card-body">
              <h3 className="card-title mb-4">Submit Rating</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-person me-2"></i>Lecturer
                  </label>
                  <select
                    className="form-select"
                    value={rateeId}
                    onChange={(e) => setRateeId(e.target.value)}
                    required
                  >
                    <option value="">Select Lecturer</option>
                    {lecturers.map((lecturer) => (
                      <option key={lecturer.id} value={lecturer.id}>
                        {lecturer.name} (ID: {lecturer.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-star me-2"></i>Rating (Click to select)
                  </label>
                  <div>
                    {renderStars(rating, true, (selectedRating) => setRating(selectedRating.toString()))}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-chat me-2"></i>Comment
                  </label>
                  <textarea
                    className="form-control"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-star-fill me-2"></i>Submit Rating
                </button>
              </form>
            </div>
          </div>
          <div className="card shadow">
            <div className="card-body">
              <h3 className="card-title mb-4">Ratings List</h3>
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Rater</th>
                    <th>Ratee</th>
                    <th>Rating</th>
                    <th>Comment</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {ratings.map((rating, index) => (
                    <tr key={`${rating.id}-${rating.rater_id}-${index}`}>
                      <td>{rating.id}</td>
                      <td>{rating.rater_name}</td>
                      <td>{rating.ratee_name}</td>
                      <td>{renderStars(rating.rating)}</td>
                      <td>{rating.comment || 'No comment'}</td>
                      <td>{new Date(rating.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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

export default Ratings;