import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("EventVote - Secure and Transparent Voting", function () {
  it("should allow the organizer to add an eligible voter", async function () {
    const { eventVote, anotherUser } = await deployEventVote();

    await eventVote.createEvent(
      "CPU Foundation Day",
      "Annual university event"
    );

    await expect(
      eventVote.addEligibleVoter(1n, anotherUser.address)
    )
      .to.emit(eventVote, "EligibleVoterAdded")
      .withArgs(1n, anotherUser.address);
  });

  it("should allow multiple voters to be added", async function () {
    const { eventVote } = await deployEventVote();
    const [, voter1, voter2] = await ethers.getSigners();

    await eventVote.createEvent(
      "CPU Foundation Day",
      "Annual university event"
    );

    await expect(
      eventVote.addEligibleVoter(1n, voter1.address)
    ).not.to.be.reverted;

    await expect(
      eventVote.addEligibleVoter(1n, voter2.address)
    ).not.to.be.reverted;
  });

  it("should reject adding an eligible voter to a non-existent event", async function () {
    const { eventVote, anotherUser } = await deployEventVote();

    await expect(
      eventVote.addEligibleVoter(99n, anotherUser.address)
    ).to.be.reverted;
  });
});

describe("castVote()", function () {
  it("should allow a voter to cast a vote", async function () {
    const { eventVote } = await deployEventVote();

    await eventVote.createEvent(
      "CPU Foundation Day",
      "Annual university event"
    );

    await eventVote.addCandidate(1n, "Performer A");

    await expect(
      eventVote.castVote(1n, 1n)
    ).not.to.be.reverted;
  });

  it("should emit a VoteCast event after voting", async function () {
    const { eventVote, organizer } = await deployEventVote();

    await eventVote.createEvent(
      "CPU Foundation Day",
      "Annual university event"
    );

    await eventVote.addCandidate(1n, "Performer A");

    await expect(
      eventVote.castVote(1n, 1n)
    )
      .to.emit(eventVote, "VoteCast")
      .withArgs(1n, 1n, organizer.address);
  });

  it("should reject votes for a non-existent candidate", async function () {
    const { eventVote } = await deployEventVote();

    await eventVote.createEvent(
      "CPU Foundation Day",
      "Annual university event"
    );

    await expect(
      eventVote.castVote(1n, 999n)
    ).to.be.reverted;
  });

  it("should prevent a voter from voting twice", async function () {
    const { eventVote } = await deployEventVote();

    await eventVote.createEvent(
      "CPU Foundation Day",
      "Annual university event"
    );

    await eventVote.addCandidate(1n, "Performer A");

    await eventVote.castVote(1n, 1n);

    await expect(
      eventVote.castVote(1n, 1n)
    ).to.be.reverted;
  });
});