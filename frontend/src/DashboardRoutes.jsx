import { Route, Routes } from 'react-router-dom';
import DashboardApp from './DashboardApp.jsx';

export default function DashboardRoutes() {
  return (
    <Routes>
      <Route path="/*" element={<DashboardApp />} />
    </Routes>
  );
}

