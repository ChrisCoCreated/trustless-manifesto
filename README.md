# We Are Trustless

A production-ready Next.js web application that tracks all Ethereum addresses that have signed the Trustless Manifesto pledge by reading `Pledged(address,uint256)` events from the contract at `0x32AA964746ba2be65C71fe4a5cb3c4a023cA3e20`.

## Features

- Automatically syncs pledge events from Ethereum mainnet using Alchemy
- Resolves ENS names for all pledger addresses
- Stores only the earliest pledge per address (deduplication)
- Searchable and sortable table of all pledgers
- Direct Etherscan links to transaction details
- Daily automated sync via Vercel cron jobs
- Manual sync script for on-demand updates

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18
- **Database**: Neon PostgreSQL (serverless)
- **ORM**: Drizzle ORM
- **Blockchain**: Alchemy SDK (Ethereum mainnet, ENS resolution)
- **Deployment**: Vercel

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```
   DATABASE_URL=your_neon_postgres_url
   ALCHEMY_API_KEY=your_alchemy_api_key_here
   VERCEL_CRON_SECRET=your_random_secret_here
   ```

3. **Run database migrations**:
   ```bash
   npm run db:push
   ```

4. **Initial sync (optional)**:
   Run the update script to backfill all historical pledges:
   ```bash
   npm run update-pledges
   ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── pledges/
│   │   │   └── route.ts          # GET all pledgers
│   │   └── cron/
│   │       └── route.ts           # Vercel cron endpoint (daily sync)
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Main page with searchable table
├── drizzle/
│   ├── schema.ts                  # Database schema (pledgers table)
│   └── db.ts                      # Database connection
├── utils/
│   ├── fetchPledges.ts           # Fetch Pledged events from Alchemy
│   ├── resolveENS.ts             # Resolve ENS names via Alchemy
│   └── syncPledges.ts            # Sync events to database
├── scripts/
│   └── update-pledges.ts         # Manual sync script
├── vercel.json                    # Vercel cron configuration
└── package.json
```

## Database Schema

The `pledgers` table stores:
- `address` (primary key): Ethereum address (42 chars)
- `ens`: ENS name if available (nullable)
- `timestamp`: Block timestamp when pledge was made
- `blockNumber`: Block number of the pledge event
- `txHash`: Transaction hash
- `createdAt`: Record creation timestamp
- `updatedAt`: Record update timestamp

## API Endpoints

- `GET /api/pledges`: Returns all pledgers sorted by timestamp (descending)
- `GET /api/cron`: Vercel cron endpoint that syncs new pledges daily (requires `VERCEL_CRON_SECRET`)

## Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run db:push`: Push schema changes to database
- `npm run db:studio`: Open Drizzle Studio
- `npm run update-pledges [fromBlock]`: Manually sync pledges (optionally from a specific block)

## Deployment

### Vercel

1. Push your code to GitHub
2. Import the repository in Vercel
3. Set environment variables:
   - `DATABASE_URL`
   - `ALCHEMY_API_KEY`
   - `VERCEL_CRON_SECRET`
4. Deploy

The cron job will automatically run daily at midnight UTC to sync new pledges.

### Database Migrations

After deploying, run migrations:
```bash
npm run db:push
```

Or use Drizzle migrations for production:
```bash
npm run drizzle-kit migrate
```

## Notes

- The app automatically tracks the last synced block number and only fetches new events on subsequent syncs
- ENS resolution happens in batches for efficiency
- Only the earliest pledge per address is kept (if an address pledges multiple times)
- The cron job runs daily at 00:00 UTC
- For initial setup, run `npm run update-pledges` to backfill all historical events

## Contract Details

- **Contract Address**: `0x32AA964746ba2be65C71fe4a5cb3c4a023cA3e20`
- **Event**: `Pledged(address,uint256)`
- **Network**: Ethereum Mainnet
