const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { calculateFee, nextAppointmentStatus } = require('../src/utils/appointmentRules');
const validateAppointment = require('../src/middleware/validateAppointment');

test('video appointments cost 80 percent rounded to the nearest rupee', () => {
  assert.equal(calculateFee(500, 'video'), 400);
  assert.equal(calculateFee(501, 'video'), 401);
  assert.equal(calculateFee(500, 'in-person'), 500);
});

test('appointment status can only move to the next visit state', () => {
  assert.equal(nextAppointmentStatus('booked'), 'checked-in');
  assert.equal(nextAppointmentStatus('checked-in'), 'in-consultation');
  assert.equal(nextAppointmentStatus('in-consultation'), 'completed');
  assert.equal(nextAppointmentStatus('completed'), null);
  assert.equal(nextAppointmentStatus('cancelled'), null);
});

test('appointment validation normalizes accepted dates to UTC midnight', () => {
  const date = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const req = {
    body: {
      doctorId: new mongoose.Types.ObjectId().toString(),
      date,
      timeSlot: '09:30',
      visitType: 'video',
    },
  };
  let nextCalled = false;
  const res = {
    statusCode: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };

  validateAppointment(req, res, () => { nextCalled = true; });

  assert.equal(nextCalled, true);
  assert.equal(req.appointmentInput.date.toISOString(), `${date}T00:00:00.000Z`);
});

test('appointment validation rejects invalid identifiers before continuing', () => {
  const req = { body: { doctorId: 'not-an-object-id', date: '2030-01-01', timeSlot: '09:00' } };
  let nextCalled = false;
  const res = {
    statusCode: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };

  validateAppointment(req, res, () => { nextCalled = true; });

  assert.equal(res.statusCode, 400);
  assert.equal(nextCalled, false);
});
