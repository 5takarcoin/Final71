import { Navigate, Route, Routes } from 'react-router-dom';

import Login from './member4/pages/Login.jsx';
import Signup from './member4/pages/Signup.jsx';
import Jobs from './member4/pages/Jobs.jsx';
import SchedulePage from './member4/pages/SchedulePage.jsx';
import ProfilePage from './member4/pages/ProfilePage.jsx';
import JobDetailsPage from './member4/pages/JobDetailsPage.jsx';
import RecommendationsPage from './member4/pages/RecommendationsPage.jsx';
import EmployerDashboard from './member4/pages/EmployerDashboard.jsx';

export default function Member4Routes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/jobs" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/jobs/:jobId" element={<JobDetailsPage />} />
      <Route path="/schedule" element={<SchedulePage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/recommendations" element={<RecommendationsPage />} />
      <Route path="/employer" element={<EmployerDashboard />} />
      <Route path="*" element={<Navigate to="/jobs" replace />} />
    </Routes>
  );
}

