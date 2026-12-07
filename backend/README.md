# FestFlow Backend

Express + MongoDB API for the FestFlow college fest platform.

## Structure

```
backend/
├── server.js                        # Express entry point
├── config/db.js                     # Mongoose connection
├── models/
│   ├── Event.js                     # capacity + registeredCount
│   ├── Student.js                   # minimal pre-auth identity
│   └── Registration.js              # student ↔ event join doc + compound unique index
├── controllers/
│   ├── eventController.js
│   ├── studentController.js
│   └── registrationController.js    # transactional register + CP4.6 retrieval APIs
├── routes/                          # event / student / registration routers
└── scripts/seed.js                  # dev-only data seeder (npm run seed)
    └── scripts/concurrencyTest.js   # dev-only: fires N parallel registrations
                                      # against one event to prove race safety
```

## Running locally

1. MongoDB **must run as a replica set** — the registration endpoint uses
   transactions, which standalone `mongod` does not support.
   Easiest option (Docker):

   ```bash
   docker run -d --name festflow-mongo -p 27017:27017 mongo:7 mongod --replSet rs0 --bind_ip_all
   docker exec festflow-mongo mongosh --quiet --eval "rs.initiate({_id:'rs0', members:[{_id:0, host:'127.0.0.1:27017'}]})"
   ```

2. `npm install`
3. `npm run seed`   (dev-only: wipes + fills the database)
4. `npm run dev`    → API on http://localhost:5000

## API surface (current checkpoints)

| Method | Route | Description |
|---|---|---|
| GET  | /api/health | Health check |
| GET/POST | /api/events | List / create events |
| GET  | /api/events/:id | Event detail |
| GET/POST | /api/students | List / create students (test identity, pre-CP5) |
| GET  | /api/students/:id | Student detail |
| POST | /api/registrations | Register a student (transactional, capacity-aware) |
| GET  | /api/registrations/event/:eventId | Attendee list for an event (CP4.6) |
| GET  | /api/registrations/student/:studentId | A student's registrations (CP4.6) |

## Notes

- Duplicate `(student, event)` pairs are blocked by a **compound unique index**
  on the `registrations` collection (MongoDB error code 11000 → HTTP 409).
- Capacity is enforced with an atomic conditional update:
  `findOneAndUpdate({ _id, $expr: { $lt: ["$registeredCount", "$capacity"] } }, { $inc: ... })`.
- Retrieval APIs are read-only: they never modify `registeredCount`.
- Authentication / roles arrive in CP5 and are intentionally absent.
