import { Contract, FetchRequest, JsonRpcProvider, ZeroAddress, getAddress, isError } from "ethers";
import { connection } from "next/server";
import { parseEventId, type VotingResults } from "../../results/results-data";

const resultsAbi = [
  "function getEventDetails(uint256 eventId) view returns (tuple(uint256 id, string name, string description, address organizer, bool isActive, uint256 candidateCount))",
  "function getResults(uint256 eventId) view returns (tuple(uint256 id, string name, uint256 voteCount)[])",
];

const headers = { "Cache-Control": "no-store" };

function failure(status: number, error: string) {
  return Response.json({ error }, { status, headers });
}

export async function GET(request: Request) {
  await connection();
  const eventId = parseEventId(new URL(request.url).searchParams.get("eventId"));
  if (!eventId) return failure(400, "Enter a valid positive event ID.");

  const addressError = "Set EVENT_VOTE_ADDRESS to the deployed EventVote contract address.";
  let address: string;
  try {
    address = getAddress(process.env.EVENT_VOTE_ADDRESS ?? "");
    if (address === ZeroAddress) return failure(503, addressError);
  } catch {
    return failure(503, addressError);
  }

  const rpc = new FetchRequest(process.env.HARDHAT_RPC_URL || "http://127.0.0.1:8545");
  rpc.timeout = 5000;
  const provider = new JsonRpcProvider(rpc, undefined, { batchMaxCount: 1 });

  try {
    const blockTag = await provider.getBlockNumber();
    if ((await provider.getCode(address, blockTag)) === "0x") {
      return failure(503, "No EventVote contract was found at the configured address. Check the Hardhat deployment.");
    }

    const contract = new Contract(address, resultsAbi, provider);
    const event = await contract.getEventDetails(eventId, { blockTag });
    if (event.id === BigInt(0)) return failure(404, "Event #" + eventId + " was not found.");
    const rows: { id: bigint; name: string; voteCount: bigint }[] = await contract.getResults(eventId, { blockTag });

    const results: VotingResults = {
      id: event.id.toString(),
      name: event.name,
      description: event.description,
      isActive: event.isActive,
      candidates: rows.map(({ id, name, voteCount }) => ({
        id: id.toString(),
        name,
        voteCount: voteCount.toString(),
      })),
    };
    return Response.json(results, { headers });
  } catch (error) {
    if (isError(error, "CALL_EXCEPTION") && error.reason === "Event does not exist") {
      return failure(404, "Event #" + eventId + " was not found.");
    }
    if (isError(error, "CALL_EXCEPTION") || isError(error, "BAD_DATA")) {
      return failure(503, "The deployed EventVote contract could not return results. Check that it exposes getEventDetails and getResults.");
    }
    return failure(503, "Could not read voting results. Check that the Hardhat node is running and try again.");
  } finally {
    provider.destroy();
  }
}