# Pledge Tracker

A full-stack web application for tracking and managing pledges, built with Next.js, Drizzle ORM, Neon PostgreSQL, and blockchain integration support.

## Features

- Add a new pledge with a name and amount
- View a list of all pledges
- Mark pledges as fulfilled or unfulfilled
- Delete pledges
- On-chain pledge recording (mocked for demo)

## Tech Stack

- **Frontend**: Next.js 14, React 18
- **Database**: Neon PostgreSQL
- **ORM**: Drizzle ORM
- **Blockchain**: Alchemy (placeholder for demo)

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```
   DATABASE_URL=your_neon_postgres_url
   ```

3. **Run database migrations**:
   ```bash
   npm run db:push
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/
│   ├── api/
│   │   └── pledges/
│   │       ├── route.ts          # GET, POST endpoints
│   │       └── [id]/route.ts     # PUT, DELETE endpoints
│   ├── layout.tsx                # Root layout
│   └── page.tsx                 # Main page component
├── drizzle/
│   ├── schema.ts                 # Database schema
│   └── db.ts                     # Database connection
├── utils/
│   └── pledgeOnChain.ts         # Blockchain integration (mocked)
└── package.json
```

## Notes

- This codebase uses Neon serverless Postgres and Drizzle ORM
- For production, add authentication and real blockchain integration
- See Drizzle, Next.js, Neon, and Alchemy docs for more info

