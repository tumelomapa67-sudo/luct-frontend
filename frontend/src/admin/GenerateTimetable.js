import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../Api.js';

const GenerateTimetable = () => {
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [timetableData, setTimetableData] = useState(null);
  const [conflicts, setConflicts] = useState([]);
  const [venues, setVenues] = useState([]);
  const [allClasses, setAllClasses] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [generationParams, setGenerationParams] = useState({
    semester: 'Spring 2024',
    academic_year: '2024',
    algorithm: 'enhanced'
  });

  const semesters = ['Spring 2024', 'Fall 2024', 'Spring 2025', 'Fall 2025'];
  const academicYears = ['2024', '2025', '2026'];
  const algorithms = [
    { value: 'enhanced', label: 'Enhanced Algorithm (Recommended)' },
    { value: 'basic', label: 'Basic Algorithm' }
  ];

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // Fetch venues
      const venuesResponse = await api.get('/venues');
      setVenues(venuesResponse.data);

      // Fetch all classes
      const classesResponse = await api.get('/admin/classes');
      const classesData = classesResponse.data;
      setAllClasses(classesData);

      // Fetch existing conflicts
      try {
        const conflictsResponse = await api.get('/timetable/conflicts', {
          params: { semester: generationParams.semester }
        });
        setConflicts(conflictsResponse.data);
      } catch (conflictError) {
        console.warn('No conflicts found or conflict endpoint not available');
        setConflicts([]);
      }

    } catch (error) {
      console.error('Error fetching initial data:', error);
      toast.error('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTimetable = async () => {
    setGenerating(true);
    try {
      const endpoint = generationParams.algorithm === 'enhanced' 
        ? '/timetable/generate-enhanced'
        : '/timetable/generate';

      const response = await api.post(endpoint, generationParams);
      const result = response.data;

      setTimetableData(result);
      toast.success(result.message || 'Timetable generated successfully');
      setDialogOpen(false);
      
      // After generation, apply the schedule to the database
      await applyTimetableToDatabase(result.assignments);
      
    } catch (error) {
      console.error('Error generating timetable:', error);
      const errorMessage = error.response?.data?.error || 'Error generating timetable';
      toast.error(errorMessage);
    } finally {
      setGenerating(false);
    }
  };

  const applyTimetableToDatabase = async (assignments) => {
    try {
      // Apply each assignment to the database
      for (const assignment of assignments) {
        try {
          // Find the class by name
          const classToUpdate = allClasses.find(cls => cls.name === assignment.class);
          if (classToUpdate) {
            await api.put(`/timetable/schedule-class/${classToUpdate.id}`, {
              venue: assignment.venue,
              scheduled_time: assignment.time,
              day: assignment.day,
              semester: generationParams.semester,
              academic_year: generationParams.academic_year
            });
          }
        } catch (error) {
          console.error(`Error updating class ${assignment.class}:`, error);
        }
      }
      
      toast.success('Timetable applied to database successfully');
      // Refresh data to show updated state
      fetchInitialData();
      
    } catch (error) {
      console.error('Error applying timetable to database:', error);
      toast.error('Timetable generated but failed to apply to database');
    }
  };

  const handleManualSchedule = async (classId, venue, time, day) => {
    try {
      const response = await api.put(`/timetable/schedule-class/${classId}`, {
        venue,
        scheduled_time: time,
        day: day,
        semester: generationParams.semester,
        academic_year: generationParams.academic_year
      });

      toast.success('Class scheduled successfully');
      fetchInitialData();
    } catch (error) {
      console.error('Error scheduling class:', error);
      const errorMessage = error.response?.data?.error || 'Error scheduling class';
      toast.error(errorMessage);
    }
  };

  const handleClearTimetable = async () => {
    if (!window.confirm('Are you sure you want to clear the timetable? This will remove all venue and time assignments.')) {
      return;
    }

    try {
      const response = await api.delete('/timetable/clear', {
        data: { semester: generationParams.semester }
      });

      toast.success(response.data.message || 'Timetable cleared successfully');
      setTimetableData(null);
      fetchInitialData();
    } catch (error) {
      console.error('Error clearing timetable:', error);
      const errorMessage = error.response?.data?.error || 'Error clearing timetable';
      toast.error(errorMessage);
    }
  };

  // Get assigned and unassigned classes
  const getAssignedClasses = () => {
    return allClasses.filter(cls => cls.venue && cls.scheduled_time);
  };

  const getUnassignedClasses = () => {
    return allClasses.filter(cls => !cls.venue || !cls.scheduled_time);
  };

  const getVenueUtilization = () => {
    const assigned = getAssignedClasses();
    if (assigned.length === 0) return [];
    
    const venueUsage = {};
    assigned.forEach(cls => {
      if (cls.venue) {
        if (!venueUsage[cls.venue]) {
          venueUsage[cls.venue] = 0;
        }
        venueUsage[cls.venue]++;
      }
    });

    return Object.entries(venueUsage).map(([venue, count]) => ({
      venue,
      usage: count,
      capacity: venues.find(v => v.name === venue)?.capacity || 0
    }));
  };

  const renderGenerationDialog = () => (
    <div className={`modal ${dialogOpen ? 'show d-block' : ''}`} style={{ backgroundColor: dialogOpen ? 'rgba(0,0,0,0.5)' : 'transparent' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              <i className="fas fa-calendar-alt me-2"></i>
              Generate Timetable
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={() => {
              setDialogOpen(false);
              setActiveStep(0);
            }}></button>
          </div>
          
          <div className="modal-body">
            <div className="stepper-wrapper">
              {/* Step 1: Parameters */}
              <div className={`stepper-step ${activeStep >= 0 ? 'active' : ''}`}>
                <div className="stepper-header">
                  <span className="stepper-number">1</span>
                  <span className="stepper-title">Generation Parameters</span>
                </div>
                {activeStep === 0 && (
                  <div className="stepper-content">
                    <div className="row g-3 mt-2">
                      <div className="col-md-6">
                        <label className="form-label">Semester</label>
                        <select 
                          className="form-select"
                          value={generationParams.semester}
                          onChange={(e) => setGenerationParams({
                            ...generationParams,
                            semester: e.target.value
                          })}
                        >
                          {semesters.map(sem => (
                            <option key={sem} value={sem}>{sem}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="col-md-6">
                        <label className="form-label">Academic Year</label>
                        <select 
                          className="form-select"
                          value={generationParams.academic_year}
                          onChange={(e) => setGenerationParams({
                            ...generationParams,
                            academic_year: e.target.value
                          })}
                        >
                          {academicYears.map(year => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="col-12">
                        <label className="form-label">Algorithm</label>
                        <select 
                          className="form-select"
                          value={generationParams.algorithm}
                          onChange={(e) => setGenerationParams({
                            ...generationParams,
                            algorithm: e.target.value
                          })}
                        >
                          {algorithms.map(algo => (
                            <option key={algo.value} value={algo.value}>
                              {algo.label}
                            </option>
                          ))}
                        </select>
                        <div className="form-text">
                          {generationParams.algorithm === 'enhanced' 
                            ? 'Enhanced algorithm considers multiple constraints for optimal scheduling'
                            : 'Basic algorithm uses simple scheduling rules'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <button
                        className="btn btn-primary me-2"
                        onClick={() => setActiveStep(1)}
                      >
                        Continue
                      </button>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => {
                          setDialogOpen(false);
                          setActiveStep(0);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2: Preview & Confirm */}
              <div className={`stepper-step ${activeStep >= 1 ? 'active' : ''}`}>
                <div className="stepper-header">
                  <span className="stepper-number">2</span>
                  <span className="stepper-title">Preview & Confirm</span>
                </div>
                {activeStep === 1 && (
                  <div className="stepper-content">
                    <div className="alert alert-info mb-3">
                      <i className="fas fa-info-circle me-2"></i>
                      Ready to generate timetable with the following parameters:
                    </div>
                    
                    <div className="list-group mb-4">
                      <div className="list-group-item">
                        <div className="d-flex align-items-center">
                          <i className="fas fa-calendar me-3 text-primary"></i>
                          <div>
                            <strong>Semester</strong>
                            <div className="text-muted">{generationParams.semester}</div>
                          </div>
                        </div>
                      </div>
                      <div className="list-group-item">
                        <div className="d-flex align-items-center">
                          <i className="fas fa-graduation-cap me-3 text-primary"></i>
                          <div>
                            <strong>Academic Year</strong>
                            <div className="text-muted">{generationParams.academic_year}</div>
                          </div>
                        </div>
                      </div>
                      <div className="list-group-item">
                        <div className="d-flex align-items-center">
                          <i className="fas fa-cogs me-3 text-primary"></i>
                          <div>
                            <strong>Algorithm</strong>
                            <div className="text-muted">
                              {algorithms.find(a => a.value === generationParams.algorithm)?.label}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="alert alert-warning">
                      <i className="fas fa-exclamation-triangle me-2"></i>
                      This will schedule {getUnassignedClasses().length} unassigned classes and may take several minutes.
                    </div>

                    <div className="mt-3">
                      <button
                        className="btn btn-primary me-2"
                        onClick={handleGenerateTimetable}
                        disabled={generating}
                      >
                        {generating ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-play me-2"></i>
                            Generate Timetable
                          </>
                        )}
                      </button>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => setActiveStep(0)}
                      >
                        <i className="fas fa-arrow-left me-2"></i>
                        Back
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-50">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const assignedClasses = getAssignedClasses();
  const unassignedClasses = getUnassignedClasses();
  const totalClasses = allClasses.length;
  const scheduledCount = assignedClasses.length;
  const unassignedCount = unassignedClasses.length;

  return (
    <div className="container-fluid">
      {/* Header Section */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-1">Timetable Management</h1>
          <p className="text-muted mb-0">
            Generate and manage class schedules across all programs
          </p>
        </div>
        
        <div>
          <button
            className="btn btn-primary me-2"
            onClick={() => setDialogOpen(true)}
            disabled={unassignedCount === 0}
          >
            <i className="fas fa-play me-2"></i>
            Generate Timetable
          </button>
          <button
            className="btn btn-outline-danger"
            onClick={handleClearTimetable}
            disabled={scheduledCount === 0}
          >
            <i className="fas fa-times me-2"></i>
            Clear Timetable
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card border-start border-primary shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs fw-bold text-primary text-uppercase mb-1">
                    Total Classes
                  </div>
                  <div className="h5 mb-0 fw-bold text-gray-800">
                    {totalClasses}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-chalkboard-teacher fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card border-start border-success shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs fw-bold text-success text-uppercase mb-1">
                    Scheduled Classes
                  </div>
                  <div className="h5 mb-0 fw-bold text-gray-800">
                    {scheduledCount}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-check-circle fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card border-start border-warning shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs fw-bold text-warning text-uppercase mb-1">
                    Unassigned Classes
                  </div>
                  <div className="h5 mb-0 fw-bold text-gray-800">
                    {unassignedCount}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-exclamation-triangle fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-3">
          <div className="card border-start border-info shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs fw-bold text-info text-uppercase mb-1">
                    Available Venues
                  </div>
                  <div className="h5 mb-0 fw-bold text-gray-800">
                    {venues.length}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-building fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scheduled Classes */}
      {scheduledCount > 0 && (
        <div className="card mb-4">
          <div className="card-header bg-success text-white">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">
                <i className="fas fa-check-circle me-2"></i>
                Scheduled Classes ({scheduledCount})
              </h5>
              <span className="badge bg-light text-dark">
                {generationParams.semester}
              </span>
            </div>
          </div>
          <div className="card-body">
            {/* Venue Utilization */}
            {getVenueUtilization().length > 0 && (
              <div className="accordion mb-3" id="accordionVenueUtilization">
                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button 
                      className="accordion-button" 
                      type="button" 
                      data-bs-toggle="collapse" 
                      data-bs-target="#collapseVenueUtilization"
                    >
                      <i className="fas fa-building me-2"></i>
                      Venue Utilization
                    </button>
                  </h2>
                  <div id="collapseVenueUtilization" className="accordion-collapse collapse show" data-bs-parent="#accordionVenueUtilization">
                    <div className="accordion-body">
                      <div className="row g-2">
                        {getVenueUtilization().map((venue, index) => (
                          <div className="col-md-6 col-lg-4" key={index}>
                            <div className="card border">
                              <div className="card-body">
                                <h6 className="card-title">{venue.venue}</h6>
                                <p className="card-text text-muted small">
                                  {venue.usage} classes • Capacity: {venue.capacity}
                                </p>
                                <div className="progress" style={{height: '5px'}}>
                                  <div 
                                    className="progress-bar" 
                                    style={{width: `${Math.min((venue.usage / Math.max(venue.capacity, 1)) * 100, 100)}%`}}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Class Assignments */}
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Course</th>
                    <th>Venue</th>
                    <th>Day & Time</th>
                    <th>Lecturer</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedClasses.map((cls) => (
                    <tr key={cls.id}>
                      <td>
                        <strong>{cls.name}</strong>
                      </td>
                      <td>{cls.course_name}</td>
                      <td>
                        <span className="badge bg-primary text-white">
                          {cls.venue}
                        </span>
                      </td>
                      <td>
                        <div>
                          <div className="fw-bold">{cls.day || 'Not set'}</div>
                          <small className="text-muted">{cls.scheduled_time}</small>
                        </div>
                      </td>
                      <td>{cls.lecturer_name || 'Unassigned'}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-warning"
                          title="Reschedule"
                          onClick={() => handleManualSchedule(cls.id, '', '', '')}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Unassigned Classes */}
      {unassignedCount > 0 && (
        <div className="card">
          <div className="card-header bg-warning text-dark">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">
                <i className="fas fa-clock me-2"></i>
                Unassigned Classes ({unassignedCount})
              </h5>
              <button
                className="btn btn-sm btn-outline-dark"
                onClick={fetchInitialData}
              >
                <i className="fas fa-sync-alt me-1"></i>
                Refresh
              </button>
            </div>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Class Name</th>
                    <th>Course</th>
                    <th>Program</th>
                    <th>Students</th>
                    <th>Lecturer</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {unassignedClasses.map((cls) => (
                    <tr key={cls.id}>
                      <td>
                        <strong>{cls.name}</strong>
                      </td>
                      <td>{cls.course_name}</td>
                      <td>{cls.program_name}</td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {cls.total_students || 'N/A'}
                        </span>
                      </td>
                      <td>{cls.lecturer_name || 'Unassigned'}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          title="Schedule Manually"
                          onClick={() => handleManualSchedule(cls.id, 'Room 1', '08:00:00', 'Monday')}
                        >
                          <i className="fas fa-calendar-plus"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* System Conflicts */}
      {conflicts.length > 0 && (
        <div className="card mt-3">
          <div className="card-header bg-danger text-white">
            <div className="d-flex align-items-center">
              <i className="fas fa-exclamation-triangle me-2"></i>
              <h5 className="card-title mb-0">Timetable Conflicts ({conflicts.length})</h5>
            </div>
          </div>
          <div className="card-body">
            <div className="alert alert-warning">
              <i className="fas fa-info-circle me-2"></i>
              These conflicts need to be resolved manually by rescheduling the affected classes.
            </div>
            <div className="table-responsive">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Conflict Type</th>
                    <th>Class 1</th>
                    <th>Class 2</th>
                    <th>Venue</th>
                    <th>Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {conflicts.map((conflict, index) => (
                    <tr key={index}>
                      <td>
                        <span className="badge bg-danger">Venue Conflict</span>
                      </td>
                      <td>{conflict.class1_name}</td>
                      <td>{conflict.class2_name}</td>
                      <td>{conflict.venue}</td>
                      <td>{conflict.scheduled_time}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-warning"
                          title="Resolve Conflict"
                          onClick={() => {
                            // Find and unschedule the conflicting classes
                            const class1 = allClasses.find(cls => cls.name === conflict.class1_name);
                            const class2 = allClasses.find(cls => cls.name === conflict.class2_name);
                            if (class1) handleManualSchedule(class1.id, '', '', '');
                            if (class2) handleManualSchedule(class2.id, '', '', '');
                          }}
                        >
                          <i className="fas fa-hammer"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {renderGenerationDialog()}

      {/* Custom CSS for the stepper */}
      <style>{`
        .stepper-wrapper {
          border-left: 2px solid #dee2e6;
          margin-left: 1rem;
          padding-left: 1rem;
        }
        .stepper-step {
          position: relative;
          margin-bottom: 2rem;
        }
        .stepper-step.active .stepper-number {
          background-color: #0d6efd;
          color: white;
        }
        .stepper-number {
          position: absolute;
          left: -2.5rem;
          top: 0;
          width: 2rem;
          height: 2rem;
          border-radius: 50%;
          background-color: #dee2e6;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          border: 2px solid white;
        }
        .stepper-header {
          margin-bottom: 1rem;
        }
        .stepper-title {
          font-weight: bold;
          color: #495057;
        }
        .stepper-content {
          margin-bottom: 1rem;
        }
        .min-vh-50 {
          min-height: 50vh;
        }
      `}</style>
    </div>
  );
};

export default GenerateTimetable;