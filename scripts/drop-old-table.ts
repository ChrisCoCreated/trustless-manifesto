import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

// Load environment variables
config();

async function dropOldTable() {
  if (!process.env.DATABASE_URL) {
    console.error("Error: DATABASE_URL environment variable is not set.");
    console.error("Please create a .env file with DATABASE_URL=your_connection_string");
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);
  
  try {
    // Drop the old pledges table if it exists
    await sql`DROP TABLE IF EXISTS pledges CASCADE;`;
    console.log("Dropped old 'pledges' table (if it existed)");
    
    // Also drop pledgers if it exists (for clean start)
    await sql`DROP TABLE IF EXISTS pledgers CASCADE;`;
    console.log("Dropped 'pledgers' table (if it existed)");
    
    console.log("\n✅ Ready to run: npm run db:push");
    process.exit(0);
  } catch (error) {
    console.error("Error dropping tables:", error);
    process.exit(1);
  }
}

dropOldTable();

