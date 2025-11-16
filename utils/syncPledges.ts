import { db } from "@/drizzle/db";
import { pledgers } from "@/drizzle/schema";
import { fetchPledges } from "./fetchPledges";
import { resolveENS } from "./resolveENS";
import { eq, sql } from "drizzle-orm";

export async function syncPledges(fromBlock?: number) {
  console.log("Starting pledge sync...");

  // Get the latest block number from existing records if not specified
  let startBlock = fromBlock;
  if (!startBlock) {
    const latest = await db
      .select({ maxBlock: sql<number>`MAX(${pledgers.blockNumber})` })
      .from(pledgers);
    // If we have records, start from the next block after the latest
    // Otherwise, start from 0 for full backfill
    startBlock = latest[0]?.maxBlock ? latest[0].maxBlock + 1 : 0;
  }

  // Fetch all pledges (or new ones if fromBlock is specified)
  const events = await fetchPledges(startBlock);
  console.log(`Fetched ${events.length} pledge events`);

  if (events.length === 0) {
    console.log("No new pledges to sync");
    return { synced: 0, updated: 0 };
  }

  // Get unique addresses that need ENS resolution
  const addressesToResolve = Array.from(
    new Set(events.map((e) => e.address.toLowerCase()))
  );

  // Resolve ENS names
  console.log(`Resolving ENS names for ${addressesToResolve.length} addresses...`);
  const ensMap = await resolveENS(addressesToResolve);

  // Get existing pledgers to check for duplicates
  const existingAddresses = await db
    .select({ 
      address: pledgers.address, 
      timestamp: pledgers.timestamp,
      ens: pledgers.ens 
    })
    .from(pledgers);

  const existingMap = new Map(
    existingAddresses.map((p) => [p.address.toLowerCase(), { timestamp: p.timestamp, ens: p.ens }])
  );

  let synced = 0;
  let updated = 0;

  // Process each event
  for (const event of events) {
    const address = event.address.toLowerCase();
    const existing = existingMap.get(address);

    // Only insert if this is the earliest pledge for this address
    if (!existing || event.timestamp < existing.timestamp) {
      const newEnsName = ensMap.get(address);
      
      // Preserve existing ENS if new one is null
      const finalEnsName = newEnsName || existing?.ens || null;

      try {
        if (existing) {
          // Update existing record with earlier timestamp
          await db
            .update(pledgers)
            .set({
              timestamp: event.timestamp,
              blockNumber: event.blockNumber,
              txHash: event.txHash,
              ens: finalEnsName,
              updatedAt: new Date(),
            })
            .where(eq(pledgers.address, address));
          updated++;
        } else {
          // Insert new record
          await db.insert(pledgers).values({
            address: address,
            ens: finalEnsName,
            timestamp: event.timestamp,
            blockNumber: event.blockNumber,
            txHash: event.txHash,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
          synced++;
        }
      } catch (error) {
        console.error(`Error processing pledge for ${address}:`, error);
      }
    }
  }

  console.log(`Sync complete: ${synced} new, ${updated} updated`);
  return { synced, updated };
}

