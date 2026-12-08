const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../constants/appointment');

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'doctorId must be a valid ObjectId.' });
  }

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ success: false, message: 'date must use YYYY-MM-DD format.' });
  }

  const [year, month, day] = date.split('-').map(Number);
  const appointmentDate = new Date(Date.UTC(year, month - 1, day));
  const isCalendarDateValid =
    appointmentDate.getUTCFullYear() === year &&
    appointmentDate.getUTCMonth() === month - 1 &&
    appointmentDate.getUTCDate() === day;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (!isCalendarDateValid || appointmentDate < today) {
    return res.status(400).json({ success: false, message: 'date must be a valid date that is not in the past.' });
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'timeSlot is not an allowed appointment slot.' });
  }

  if (!VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be in-person or video.' });
  }

  req.appointmentInput = {
    doctorId,
    date: appointmentDate,
    timeSlot,
    visitType,
  };
  return next();
}

module.exports = validateAppointment;
