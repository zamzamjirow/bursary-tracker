# Bursary Hub

## Problem (SDG 4, target 4.3)
Students struggle to keep track of bursary applications because opportunities and updates are scattered. My MVP lets them find a bursary, apply and follow the status. I will know it helps when a student can see the status of all their applications in under 30 seconds.

## Main workflow
A provider posts a bursary, a student applies, and the provider accepts or rejects. The student sees the status.

## Live links
- App: https://bursary-hub-7qv6.onrender.com
- API docs: https://bursary-tracker.onrender.com/docs

The free server sleeps when unused, so the first request can take up to a minute.

## Run it locally
You need Node.js and a MongoDB Atlas connection string.

```
git clone https://github.com/zamzamjirow/bursary-tracker.git
cd bursary-tracker/api
npm install
```

Copy `.env.example` to `.env` and fill in your own values. Then:

```
node seed.cjs
npm run start:dev
```

In a second terminal:

```
cd bursary-tracker/web
npm install
npm run dev
```

Open http://localhost:5173

## Test logins (invented)
- student@example.com / password123
- provider@example.com / password123

## Tests (in `api`)
```
npm test
npm run test:e2e
```

## Data model
Users, bursaries and applications. An application references a student and a bursary by id, so details are stored in one place.

## AI declaration
I used Claude (an AI assistant) to plan the project, write much of the code and README, and fix errors. I set it up, ran and tested it, and am studying the code.
