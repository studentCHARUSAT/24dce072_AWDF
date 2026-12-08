const express = require('express');
const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const DOCTORS_CACHE_KEY = 'doctors:all';

router.get('/', async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cachedDoctors });
    }

    const doctors = await Doctor.find()
      .select('name specialization consultationFee isAvailable')
      .lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(DOCTORS_CACHE_KEY);
    return res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
