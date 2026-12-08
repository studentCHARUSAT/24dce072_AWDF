import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/book" element={<BookAppointmentPage />} />
          <Route path="/my-appointments" element={<MyAppointmentsPage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['doctor']} />}>
          <Route
            path="/doctor"
            element={
              <Suspense fallback={<p className="loading doctor-loading" role="status">Loading doctor tools…</p>}>
                <DoctorPanel />
              </Suspense>
            }
          />
        </Route>
        <Route path="*" element={<main className="page-shell"><h1>Page not found</h1></main>} />
      </Routes>
    </>
  );
}
