const mongoose = require('mongoose');
const {
  TIME_SLOTS,
  VISIT_TYPES,
  APPOINTMENT_STATUSES,
  VISIT_STATUSES,
} = require('../constants/appointment');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: true, unique: true, trim: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: true },
    timeSlot: { type: String, enum: TIME_SLOTS, required: true },
    visitType: { type: String, enum: VISIT_TYPES, default: 'in-person', required: true },
    fee: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: 'booked',
      required: true,
    },
  },
  { timestamps: true, collection: 'Appointment' },
);

appointmentSchema.index({ patientId: 1, date: -1 });
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    name: 'unique_active_doctor_slot',
    partialFilterExpression: { status: { $in: VISIT_STATUSES } },
  },
);

module.exports = mongoose.model('Appointment', appointmentSchema);
