import { Alchemy, Network } from "alchemy-sdk";

export async function resolveENS(addresses: string[]): Promise<Map<string, string | null>> {
  const config = {
    apiKey: process.env.ALCHEMY_API_KEY!,
    network: Network.ETH_MAINNET,
  };
  const alchemy = new Alchemy(config);

  const results = new Map<string, string | null>();

  // Resolve ENS names in batches
  for (const address of addresses) {
    try {
      const ensName = await alchemy.core.lookupAddress(address);
      results.set(address.toLowerCase(), ensName);
    } catch (error) {
      console.error(`Error resolving ENS for ${address}:`, error);
      results.set(address.toLowerCase(), null);
    }
  }

  return results;
}

