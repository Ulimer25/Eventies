import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("EventVote - Voting Results", function () {
  async function deployEventWithCandidates() {
    const eventVote = await ethers.deployContract("EventVote");
    const [organizer, viewer] = await ethers.getSigners();

    await eventVote.createEvent("Best Performer", "Audience choice");
    await eventVote.addCandidate(1n, "Performer A");
    await eventVote.addCandidate(1n, "Performer B");

    return { eventVote, organizer, viewer };
  }

  it("returns open event details to a viewer who is not the organizer", async function () {
    const { eventVote, organizer, viewer } = await deployEventWithCandidates();
    const event = await eventVote.connect(viewer).getEventDetails(1n);

    expect(event.id).to.equal(1n);
    expect(event.name).to.equal("Best Performer");
    expect(event.description).to.equal("Audience choice");
    expect(event.organizer).to.equal(organizer.address);
    expect(event.isActive).to.equal(true);
    expect(event.candidateCount).to.equal(2n);
  });

  it("includes zero-vote candidates in candidate ID order", async function () {
    const { eventVote, viewer } = await deployEventWithCandidates();
    const results = await eventVote.connect(viewer).getResults(1n);

    expect(Array.from(results, ({ id, name, voteCount }) => [id, name, voteCount]))
      .to.deep.equal([
        [1n, "Performer A", 0n],
        [2n, "Performer B", 0n],
      ]);
  });

  it("reports a closed event and still returns its tally", async function () {
    const { eventVote, viewer } = await deployEventWithCandidates();
    const view = eventVote.connect(viewer);
    const openTally = await view.getResults(1n);

    await eventVote.closeEvent(1n);
    const closedEvent = await view.getEventDetails(1n);
    const closedTally = await view.getResults(1n);

    expect(closedEvent.isActive).to.equal(false);
    expect(closedTally).to.deep.equal(openTally);
  });

  it("returns an empty tally for an event without candidates", async function () {
    const { eventVote } = await deployEventWithCandidates();
    await eventVote.createEvent("Closing Ceremony", "");

    expect((await eventVote.getEventDetails(2n)).candidateCount).to.equal(0n);
    expect(await eventVote.getResults(2n)).to.have.lengthOf(0);
  });

  it("keeps candidate tallies scoped to their event", async function () {
    const { eventVote } = await deployEventWithCandidates();
    await eventVote.createEvent("Best Costume", "Second event");
    await eventVote.addCandidate(2n, "Contestant C");

    const first = await eventVote.getResults(1n);
    const second = await eventVote.getResults(2n);

    expect(Array.from(first, ({ name }) => name)).to.deep.equal([
      "Performer A",
      "Performer B",
    ]);
    expect(Array.from(second, ({ id, name, voteCount }) => [id, name, voteCount]))
      .to.deep.equal([[1n, "Contestant C", 0n]]);
  });

  it("rejects zero and nonexistent event IDs for both reads", async function () {
    const { eventVote } = await deployEventWithCandidates();

    for (const id of [0n, 2n]) {
      await expect(eventVote.getEventDetails(id)).to.be.revertedWith("Event does not exist");
      await expect(eventVote.getResults(id)).to.be.revertedWith("Event does not exist");
    }
  });
});