import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((result) => {
        if (active) setDoctors(result.data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId);
  const payableFee = useMemo(() => {
    if (!selectedDoctor) return null;
    return visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;
  }, [selectedDoctor, visitType]);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const result = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      setSuccess(`Appointment booked: ${result.data.appointmentNo}`);
      setTimeSlot('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><p className="eyebrow">PLAN YOUR VISIT</p><h1>Book an appointment</h1></div>
        <p className="muted">Choose a specialist and a time that works for you.</p>
      </div>
      <section className="panel booking-panel">
        <form className="form-stack" onSubmit={submit}>
          {loading ? <p className="loading">Loading doctors…</p> : (
            <label>Choose a doctor
              <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required>
                <option value="">Select a specialist</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                    {doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}{doctor.isAvailable ? '' : ' (unavailable)'}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="form-row">
            <label>Date<input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setDate(event.target.value)} required /></label>
            <label>Time slot
              <select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)} required>
                <option value="">Select a time</option>
                {TIME_SLOTS.map((slot) => <option value={slot} key={slot}>{slot}</option>)}
              </select>
            </label>
          </div>
          <fieldset className="visit-options">
            <legend>Visit type</legend>
            <label className="radio-option"><input type="radio" name="visitType" value="in-person" checked={visitType === 'in-person'} onChange={(event) => setVisitType(event.target.value)} /> In-person</label>
            <label className="radio-option"><input type="radio" name="visitType" value="video" checked={visitType === 'video'} onChange={(event) => setVisitType(event.target.value)} /> Video consultation</label>
          </fieldset>
          <div className="fee-summary">
            <span>Payable fee:</span>
            <strong>₹{payableFee ?? '—'}</strong>
            {visitType === 'video' && selectedDoctor && <small>Video visits are 20% less than the in-person fee.</small>}
          </div>
          {error && <p className="alert" role="alert">{error}</p>}
          {success && <p className="success-message" role="status">{success}</p>}
          <button className="button button-primary" type="submit" disabled={loading || submitting || doctors.length === 0}>
            {submitting ? 'Booking…' : 'Confirm appointment'}
          </button>
        </form>
      </section>
    </main>
  );
}
