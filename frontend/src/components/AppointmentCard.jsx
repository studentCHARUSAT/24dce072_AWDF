const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const tone = STATUS_COLORS[status] || 'grey';

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <p className="eyebrow">Appointment number</p>
          <h3>{appointmentNo}</h3>
        </div>
        <span className={`status-pill status-${tone}`}>{status}</span>
      </div>
      <div className="appointment-details">
        <div><span>Doctor</span><strong>{doctorName}</strong></div>
        <div><span>Date</span><strong>{formatDate(date)}</strong></div>
        <div><span>Time</span><strong>{timeSlot}</strong></div>
        <div>
          <span>Visit type</span>
          <strong>{visitType === 'video' && <span className="video-tag">VIDEO</span>}{visitType}</strong>
        </div>
        <div><span>Fee</span><strong>₹{fee}</strong></div>
      </div>
      {status === 'booked' && (
        <button className="button button-outline cancel-button" onClick={() => onCancel?.(appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  );
}
