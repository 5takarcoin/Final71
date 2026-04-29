import { Outlet } from 'react-router-dom';
import Navbar from './member4/components/Navbar.jsx';

export default function AppLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

