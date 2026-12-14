export type CandidateResult = {
  id: string;
  name: string;
  voteCount: string;
};

export type VotingResults = {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  candidates: CandidateResult[];
};

const maxEventId = "115792089237316195423570985008687907853269984665640564039457584007913129639935";

export function parseEventId(value: string | null): string | null {
  const input = value?.trim();
  if (!input || !/^[0-9]+$/.test(input)) return null;

  const id = input.replace(/^0+/, "");
  if (!id || id.length > maxEventId.length) return null;
  if (id.length === maxEventId.length && id > maxEventId) return null;
  return id;
}

export function summarizeResults(candidates: CandidateResult[]) {
  const ordered = candidates.map((candidate) => ({
    ...candidate,
    votes: BigInt(candidate.voteCount),
    candidateId: BigInt(candidate.id),
  }));
  ordered.sort((a, b) => {
    if (a.votes > b.votes) return -1;
    if (a.votes < b.votes) return 1;
    if (a.candidateId < b.candidateId) return -1;
    return Number(a.candidateId > b.candidateId);
  });

  const zero = BigInt(0);
  const totalVotes = ordered.reduce((total, candidate) => total + candidate.votes, zero);
  let rank = 0;
  const rows = ordered.map((candidate, index) => {
    if (candidate.votes !== ordered[index - 1]?.votes) rank = index + 1;
    return {
      ...candidate,
      rank: candidate.votes > zero ? rank : null,
      share: totalVotes > zero ? Number((candidate.votes * BigInt(1000)) / totalVotes) / 10 : 0,
    };
  });

  return { rows, totalVotes, leaders: rows.filter((candidate) => candidate.rank === 1) };
}