import { Alchemy, Network } from "alchemy-sdk";
import { keccak256 } from "js-sha3";

const CONTRACT_ADDRESS = "0x32AA964746ba2be65C71fe4a5cb3c4a023cA3e20";

// Calculate keccak256 hash of "Pledged(address,uint256)"
const PLEDGED_EVENT_SIGNATURE = "Pledged(address,uint256)";
const PLEDGED_EVENT_TOPIC = "0x" + keccak256(PLEDGED_EVENT_SIGNATURE);

export interface PledgeEvent {
  address: string;
  timestamp: number;
  txHash: string;
  blockNumber: number;
}

export async function fetchPledges(
  fromBlock?: number,
  toBlock?: number
): Promise<PledgeEvent[]> {
  const config = {
    apiKey: process.env.ALCHEMY_API_KEY!,
    network: Network.ETH_MAINNET,
  };
  const alchemy = new Alchemy(config);

  const pledges: PledgeEvent[] = [];
  let currentFromBlock = fromBlock || 0;
  const maxBlock = toBlock || (await alchemy.core.getBlockNumber());

  // Fetch events in batches to handle pagination
  while (currentFromBlock <= maxBlock) {
    const toBlockBatch = Math.min(currentFromBlock + 2000, maxBlock);

    try {
      const logs = await alchemy.core.getLogs({
        address: CONTRACT_ADDRESS,
        topics: [PLEDGED_EVENT_TOPIC],
        fromBlock: currentFromBlock,
        toBlock: toBlockBatch,
      });

      // Collect logs with block numbers first
      const logsWithBlocks: Array<{
        address: string;
        blockNumber: number;
        txHash: string;
      }> = [];

      for (const log of logs) {
        if (log.topics && log.topics.length >= 2 && log.data) {
          // topic[1] contains the address (padded to 32 bytes)
          const address = "0x" + log.topics[1].slice(-40).toLowerCase();
          logsWithBlocks.push({
            address,
            blockNumber: log.blockNumber,
            txHash: log.transactionHash!,
          });
        }
      }

      // Fetch all unique blocks in parallel
      const uniqueBlockNumbers = Array.from(new Set(logsWithBlocks.map((l) => l.blockNumber)));
      const blockPromises = uniqueBlockNumbers.map((blockNum) =>
        alchemy.core.getBlock(blockNum)
      );
      const blocks = await Promise.all(blockPromises);
      const blockMap = new Map(blocks.map((b) => [b.number, b.timestamp]));

      // Combine logs with timestamps
      for (const log of logsWithBlocks) {
        const timestamp = blockMap.get(log.blockNumber);
        if (timestamp !== undefined) {
          pledges.push({
            address: log.address,
            timestamp,
            txHash: log.txHash,
            blockNumber: log.blockNumber,
          });
        }
      }

      currentFromBlock = toBlockBatch + 1;
    } catch (error) {
      console.error(`Error fetching logs from block ${currentFromBlock} to ${toBlockBatch}:`, error);
      throw error;
    }
  }

  return pledges;
}

