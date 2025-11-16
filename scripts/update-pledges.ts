import { syncPledges } from "../utils/syncPledges";

async function main() {
  const fromBlock = process.argv[2] ? parseInt(process.argv[2], 10) : undefined;
  
  console.log("Running manual pledge sync...");
  if (fromBlock !== undefined) {
    console.log(`Starting from block ${fromBlock}`);
  } else {
    console.log("Starting from last synced block (or 0 for full backfill)");
  }

  try {
    const result = await syncPledges(fromBlock);
    console.log(`Sync completed: ${result.synced} new, ${result.updated} updated`);
    process.exit(0);
  } catch (error) {
    console.error("Sync failed:", error);
    process.exit(1);
  }
}

main();

