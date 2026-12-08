const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

function calculateFee(consultationFee, visitType) {
  return visitType === 'video'
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}

function nextAppointmentStatus(status) {
  const index = STATUS_FLOW.indexOf(status);
  return index >= 0 ? STATUS_FLOW[index + 1] ?? null : null;
}

module.exports = { calculateFee, nextAppointmentStatus };
