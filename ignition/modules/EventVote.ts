import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("EventVoteModule", (m) => {
  const eventVote = m.contract("EventVote");

  return { eventVote };
});
