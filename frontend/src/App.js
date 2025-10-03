import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './AuthContext.js';
import ProtectedRoute from './ProtectedRoute.js';

import HomePage from './HomePage.js';
import Login from './components/Login.js';
import Register from './components/Register.js';

//The Admin imports
import AdminDashboard from './admin/AdminDashboard.js';
import ManageFaculties from './admin/ManageFaculties.js';
import ManageStreams from './admin/ManageStreams.js';
import ManagePrograms from './admin/ManagePrograms.js';
import ManageUsers from './admin/ManageUsers.js';
import AssignPRL from './admin/AssignPRL.js';
import AssignPL from './admin/AssignPL.js';
import ManageClassesAdmin from './admin/ManageClasses.js';
import ManageStudents from './admin/ManageStudents.js';
import ManageVenues from './admin/ManageVenues.js';
import GenerateTimetable from './admin/GenerateTimetable.js';



//The pl imports
import PLDashboard from './pl/PLDashboard.js';
import ManageCourses from './pl/ManageCourses.js';
import AssignLecturers from './pl/AssignLecturers.js';
import ViewReports from './pl/ViewReports.js';
import Monitoring from './pl/Monitoring.js';
import ManageClasses from './pl/ManageClasses.js';
import ManageLectures from './pl/ManageLectures.js';
import Ratings from './pl/Ratings.js';
import ViewReportsPL from './pl/ViewReportsPL.js';


// PRL imports
import PRLDashboard from './prl/PRLDashboard.js';
import ManageCoursesPRL from './prl/ManageCoursesPRL.js';
import AssignLecturersPRL from './prl/AssignLecturersPRL.js';
import ViewReportsPRL from './prl/ViewReportsPRL.js';
import MonitoringPRL from './prl/MonitoringPRL.js';
import ManageClassesPRL from './prl/ManageClassesPRL.js';
import ManageLecturesPRL from './prl/ManageLecturesPRL.js';
import RatingsPRL from './prl/RatingsPRL.js';
import PRLMyReports from './prl/PRLMyReports.js';
import PRLCreateReport from './prl/PRLCreateReport.js';

import PRLReports from './prl/PRLReports.js';
import PRLFeedback from './prl/PRLFeedback.js';
import PRLReportDetails from './prl/PRLReportDetails.js';

//Lecturer imports
import LecturerDashboard from './lecturer/LecturerDashboard.js';
import TimetableLecturer from './lecturer/TimetableLecturer.js';
import LecturerReports from './lecturer/LecturerReports.js';
import LecturerMonitoring from './lecturer/LecturerMonitoring.js';
import LecturerRatings from './lecturer/LecturerRatings.js';
import LecturerClasses from './lecturer/LecturerClasses.js';
import LecturerProfile from './lecturer/LecturerProfile.js';

// Student imports
import StudentDashboard from './student/StudentDashboard.js';
import StudentTimetable from './student/StudentTimetable.js';
import StudentClasses from './student/StudentClasses.js';
import StudentRatings from './student/StudentRatings.js';
import StudentMonitoring from './student/StudentMonitoring.js';
import StudentProfile from './student/StudentProfile.js';
import TimetableStudent from './student/TimetableStudent.js';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/admin" element={<ProtectedRoute component={AdminDashboard} roles={['admin']} />} />
          <Route path="/admin/manage-faculties" element={<ProtectedRoute component={ManageFaculties} roles={['admin']} />} />
          <Route path="/admin/manage-streams" element={<ProtectedRoute component={ManageStreams} roles={['admin']} />} />
          <Route path="/admin/manage-programs" element={<ProtectedRoute component={ManagePrograms} roles={['admin']} />} />
          <Route path="/admin/assign-prl" element={<ProtectedRoute component={AssignPRL} roles={['admin']} />} />
          <Route path="/admin/assign-pl" element={<ProtectedRoute component={AssignPL} roles={['admin']} />} />
          <Route path="/admin/manage-users" element={<ProtectedRoute component={ManageUsers} roles={['admin']} />} />
          <Route path="/admin/manage-classes" element={<ProtectedRoute component={ManageClassesAdmin} roles={['admin']} />} />
          <Route path="/admin/manage-students" element={<ProtectedRoute component={ManageStudents} roles={['admin']} />} />
          <Route path="/admin/manage-venues" element={<ProtectedRoute component={ManageVenues} roles={['admin']} />} />
          <Route path="/admin/generate-timetable" element={<ProtectedRoute component={GenerateTimetable} roles={['admin']} />} />

          {/* For the Program Leader side */}
          <Route path="/pl" element={<ProtectedRoute component={PLDashboard} roles={['pl']} />} />
          <Route path="/pl/manage-courses" element={<ProtectedRoute component={ManageCourses} roles={['pl']} />} />
          <Route path="/pl/assign-lecturers" element={<ProtectedRoute component={AssignLecturers} roles={['pl']} />} />
          <Route path="/pl/view-reports" element={<ProtectedRoute component={ViewReports} roles={['pl']} />} />
          <Route path="/pl/monitoring" element={<ProtectedRoute component={Monitoring} roles={['pl']} />} />
          <Route path="/pl/manage-classes" element={<ProtectedRoute component={ManageClasses} roles={['pl']} />} />
          <Route path="/pl/manage-lectures" element={<ProtectedRoute component={ManageLectures} roles={['pl']} />} />
          <Route path="/pl/ratings" element={<ProtectedRoute component={Ratings} roles={['pl']} />} />
          <Route path="/pl/prl-reports" element={<ProtectedRoute component={ViewReportsPL} roles={['pl']} />} />
          <Route path="/pl/reports/:id" element={<ProtectedRoute component={PRLReportDetails} roles={['pl']} />} />

          // PRL routes
          <Route path="/prl" element={<ProtectedRoute component={PRLDashboard} roles={['prl']} />} />
          <Route path="/prl/manage-courses" element={<ProtectedRoute component={ManageCoursesPRL} roles={['prl']} />} />
          <Route path="/prl/assign-lecturers" element={<ProtectedRoute component={AssignLecturersPRL} roles={['prl']} />} />
          <Route path="/prl/view-reports" element={<ProtectedRoute component={ViewReportsPRL} roles={['prl']} />} />
          <Route path="/prl/monitoring" element={<ProtectedRoute component={MonitoringPRL} roles={['prl']} />} />
          <Route path="/prl/manage-classes" element={<ProtectedRoute component={ManageClassesPRL} roles={['prl']} />} />
          <Route path="/prl/manage-lectures" element={<ProtectedRoute component={ManageLecturesPRL} roles={['prl']} />} />
          <Route path="/prl/ratings" element={<ProtectedRoute component={RatingsPRL} roles={['prl']} />} />
          <Route path="/prl/create-report" element={<ProtectedRoute component={PRLCreateReport} roles={['prl']} />} />
          <Route path="/prl/my-reports" element={<ProtectedRoute component={PRLMyReports} roles={['prl']} />} />

          <Route path="/prl/reports" element={<ProtectedRoute component={PRLReports} roles={['prl']} />} />
          <Route path="/prl/reports/:id/feedback" element={<ProtectedRoute component={PRLFeedback} roles={['prl']} />} />
          <Route path="/prl/reports/:id" element={<ProtectedRoute component={PRLReportDetails} roles={['prl']} />} />

          // Lecturer routes
          // Lecturer routes
          <Route path="/lecturer" element={<ProtectedRoute component={LecturerDashboard} roles={['lecturer']} />} />
          <Route path="/lecturer/timetable" element={<ProtectedRoute component={TimetableLecturer} roles={['lecturer']} />} />
          <Route path="/lecturer/reports" element={<ProtectedRoute component={LecturerReports} roles={['lecturer']} />} />
          <Route path="/lecturer/monitoring" element={<ProtectedRoute component={LecturerMonitoring} roles={['lecturer']} />} />
          <Route path="/lecturer/ratings" element={<ProtectedRoute component={LecturerRatings} roles={['lecturer']} />} />
          <Route path="/lecturer/classes" element={<ProtectedRoute component={LecturerClasses} roles={['lecturer']} />} />
          <Route path="/lecturer/profile" element={<ProtectedRoute component={LecturerProfile} roles={['lecturer']} />} />

          {/* Future routes for lecturer and student */}
          // Routes
          <Route path="/lecturer" element={<ProtectedRoute component={TimetableLecturer} roles={['lecturer']} />} />

          
          // Student routes
          <Route path="/student" element={<ProtectedRoute component={StudentDashboard} roles={['student']} />} />
          <Route path="/student/timetable" element={<ProtectedRoute component={StudentTimetable} roles={['student']} />} />
          <Route path="/student/classes" element={<ProtectedRoute component={StudentClasses} roles={['student']} />} />
          <Route path="/student/ratings" element={<ProtectedRoute component={StudentRatings} roles={['student']} />} />
          <Route path="/student/monitoring" element={<ProtectedRoute component={StudentMonitoring} roles={['student']} />} />
          <Route path="/student/profile" element={<ProtectedRoute component={StudentProfile} roles={['student']} />} />
          <Route path="/student/timetable" element={<ProtectedRoute component={TimetableStudent} roles={['student']} />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;