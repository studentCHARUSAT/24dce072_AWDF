# MediSlot Clinic Appointment Booking System

MediSlot is a React and Express appointment booking application backed by MongoDB and Mongoose.

## Project layout

```text
/
├── backend/   Express API, Mongoose models, middleware, events, seed script
└── frontend/  Vite + React client, routes, auth context, reusable components
```

## Prerequisites

- Node.js 20 or later and npm
- MongoDB locally or a MongoDB Atlas connection string

## Configuration

1. Copy `.env.example` to `.env` in the project root (`Copy-Item .env.example .env` in PowerShell).
2. Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long random secret.
3. Copy `frontend/.env.example` to `frontend/.env` (`Copy-Item frontend/.env.example frontend/.env` in PowerShell). Set `VITE_API_URL` if the API is not at `http://localhost:5000/api/v1`.

The backend reads the root `.env`; do not commit it.

## Run the application

In one terminal, from `backend/`:

```sh
npm install
npm run seed
npm start
```

The API starts with `node server.js` (also available as `npm start`) on the configured `PORT`, default `5000`.

In another terminal, from `frontend/`:

```sh
npm install
npm run dev
```

Open the Vite URL shown in the terminal. Register a patient from the Login page. To use the Doctor Panel, create a doctor User directly in MongoDB with a bcrypt-hashed password and `role: "doctor"`; patient registration intentionally ignores client-supplied roles. Generate a hash with the installed backend dependency, then insert that hash into the `User` collection:

```sh
cd backend
node -e "require('bcryptjs').hash(process.argv[1], 12).then(console.log)" -- 'YOUR_LOCAL_PASSWORD'
```

In `mongosh` connected to the configured database:

```js
db.User.insertOne({
  name: "Clinic Doctor",
  email: "doctor@example.test",
  password: "<paste-the-generated-bcrypt-hash>",
  phone: "1234567890",
  role: "doctor"
})
```

## API overview

All endpoints are prefixed with `/api/v1`. The API implements registration/login, doctor listing and availability updates, appointment creation/listing/cancellation, and forward-only appointment status updates. Authenticated requests use `Authorization: Bearer <token>`.

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/doctors` | Public |
| PATCH | `/doctors/:id` | Doctor |
| POST | `/appointments` | Patient |
| GET | `/appointments/my` | Patient |
| PATCH | `/appointments/:id/cancel` | Owner |
| PATCH | `/appointments/:id/status` | Doctor |

**Richardson Maturity Model: Level 2.** The API exposes resource-oriented URLs and uses HTTP methods and status codes to represent operations and outcomes. It does not implement hypermedia controls, so it does not reach Level 3.

Database error example: registering an email that already exists returns HTTP `409` with `{"success":false,"message":"A record with that value already exists."}`; the response does not expose MongoDB internals.

## Performance and measurement evidence

Record measurements from the environment used for the submission. Do not treat these as universal performance guarantees.

### Vite bundle sizes

Run `npm run build` in `frontend/` before and after the lazy-loading change in Task 2 and copy the reported main JavaScript sizes here. The final build should show an additional `DoctorPanel` chunk.

| Build | Main JS bundle | DoctorPanel chunk |
|---|---:|---:|
| Before lazy loading | 178.44 kB | N/A |
| After lazy loading | 179.13 kB | 0.72 kB |

The doctor panel is a small placeholder, so the lazy-loader overhead is larger than its 0.72 kB chunk; splitting is verified by the distinct chunk and deferred route import. Use the browser DevTools Network panel with Slow 3G to confirm the `DoctorPanel` chunk is fetched only after navigating to `/doctor`; include the requested build and Network screenshots in the PDF report.

Browser smoke check: the initial login page had no DoctorPanel resource; after navigating to `/doctor`, the browser requested the DoctorPanel module and displayed the panel.

### Doctor-list cache response times

The following local timing sample was measured with Node `fetch` against the running API and local MongoDB. For the exam evidence, repeat these requests in Postman and capture the `X-Cache` headers.

| Request | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 5.18 | 1.20 |
| 2 | 13.29 | 13.26 |
| 3 | 14.85 | 15.26 |
| **Average** | **11.11** | **9.91** |

Interpretation: In this small local sample HIT averaged 1.20 ms faster, but the per-request variation is large enough that these results should not be generalized.

### Background reminder evidence

After booking an appointment, the request logger should record the completed `POST /api/v1/appointments` response before the simulated reminder logs `[REMINDER] done` (about two seconds later). Include a console screenshot in the PDF report.

Local run evidence:

```text
[POST] [/api/v1/appointments] [201] [6.16 ms]
[REMINDER] done 2026-12-08T08:27:52.377Z MS17967184703649759 (Dr. Rohan Shah, 2026-12-18 12:30)
```

### Scaling analysis

With three backend instances, each `node-cache` is local, so cache contents and invalidations differ; use a shared cache such as Redis.  
An in-process `EventEmitter` only reaches listeners on the instance that handled the request; use a durable shared queue/broker (for example, BullMQ with Redis or RabbitMQ) and idempotent consumers.  
Two instances can both pass a read-then-write slot check at the same time; enforce the invariant atomically in MongoDB with a suitable unique index/transaction strategy and retry/report duplicate-key conflicts.  
Keep API instances stateless: shared durable data, cache, and queue state must live outside individual processes.

## Verification

```sh
cd backend
npm test
```

```sh
cd frontend
npm test
npm run build
```

Backend tests cover appointment fee calculation and status transitions. Frontend tests cover the reusable appointment card.

## Submission evidence checklist

The environment-specific screenshots are not generated by the application. Capture the requested Postman, browser, server-log, and MongoDB Compass evidence and place them in `24dce072_SetB_Report.pdf` before submitting. Submit the public repository URL and final commit SHA alongside the PDF using the faculty Google Form.
