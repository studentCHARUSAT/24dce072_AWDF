const crypto = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');
const { calculateFee, nextAppointmentStatus } = require('../utils/appointmentRules');

const router = express.Router();

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.appointmentInput;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'The selected doctor does not exist or is unavailable.' });
    }

    const existing = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'This doctor already has an appointment at that time.' });
    }

    const appointment = await Appointment.create({
      appointmentNo: `MS${Date.now()}${crypto.randomInt(1000, 10000)}`,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee: calculateFee(doctor.consultationFee, visitType),
    });

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date.toISOString().slice(0, 10),
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.doctorId) {
      return res.status(409).json({ success: false, message: 'This doctor already has an appointment at that time.' });
    }
    return next(error);
  }
});

router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');
    return res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment identifier.' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointments.' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    return res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment identifier.' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    const nextStatus = nextAppointmentStatus(appointment.status);
    if (!nextStatus || req.body?.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: nextStatus
          ? `Appointment must move to ${nextStatus}.`
          : 'This appointment cannot move to another status.',
      });
    }

    appointment.status = nextStatus;
    await appointment.save();
    return res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
