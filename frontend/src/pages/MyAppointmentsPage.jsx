import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const VISIT_TYPES = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');
  const [redirect, setRedirect] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAppointments() {
      setLoading(true);
      setError('');
      try {
        const result = await apiRequest('/appointments/my', { token });
        if (active) setAppointments(result.data);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          if (active) setRedirect(true);
        } else if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAppointments();
    return () => { active = false; };
  }, [token, logout]);

  const filteredAppointments = useMemo(
    () => appointments.filter((appointment) =>
      (statusFilter === 'All' || appointment.status === statusFilter) &&
      (visitTypeFilter === 'All' || appointment.visitType === visitTypeFilter),
    ),
    [appointments, statusFilter, visitTypeFilter],
  );

  async function cancelAppointment(appointmentNo) {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!appointment) return;

    try {
      const result = await apiRequest(`/appointments/${appointment._id}/cancel`, {
        method: 'PATCH',
        token,
      });
      setAppointments((current) => current.map((item) =>
        item._id === result.data._id ? { ...item, ...result.data, doctorId: item.doctorId } : item,
      ));
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        setRedirect(true);
      } else {
        setError(requestError.message);
      }
    }
  }

  if (redirect) return <Navigate to="/" replace />;

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><p className="eyebrow">YOUR CARE, ALL IN ONE PLACE</p><h1>My appointments</h1></div>
        <p className="muted">{appointments.length} appointment{appointments.length === 1 ? '' : 's'} on your record</p>
      </div>
      <div className="filter-bar">
        <label>Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={visitTypeFilter} onChange={(event) => setVisitTypeFilter(event.target.value)}>
            {VISIT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
      </div>
      {loading && <p className="loading" role="status">Loading your appointments…</p>}
      {!loading && error && <p className="alert" role="alert">{error}</p>}
      {!loading && !error && filteredAppointments.length === 0 && (
        <section className="empty-state"><span className="empty-icon">✳</span><h2>No appointments found</h2><p>Try another filter or book your next visit.</p></section>
      )}
      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointment-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || 'Doctor'}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={cancelAppointment}
            />
          ))}
        </div>
      )}
    </main>
  );
}
