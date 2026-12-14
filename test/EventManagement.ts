
import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("EventVote - Event Management", function () {
  async function deployEventVote() {
    const eventVote = await ethers.deployContract("EventVote");
    const [organizer, anotherUser] = await ethers.getSigners();

    return { eventVote, organizer, anotherUser };
  }

  describe("createEvent()", function () {
    it("should successfully create an event", async function () {
      const { eventVote, organizer } = await deployEventVote();

      await expect(
        eventVote.createEvent("CPU Foundation Day", "Annual university event")
      )
        .to.emit(eventVote, "EventCreated")
        .withArgs(1n, "CPU Foundation Day", organizer.address);

      expect(await eventVote.eventCount()).to.equal(1n);
    });

    it("should reject an empty event name", async function () {
      const { eventVote } = await deployEventVote();

      await expect(
        eventVote.createEvent("", "Annual university event")
      ).to.be.revertedWith("Event name cannot be empty");
    });
  });

  describe("addCandidate()", function () {
    it("should allow the organizer to add a candidate", async function () {
      const { eventVote } = await deployEventVote();

      await eventVote.createEvent("CPU Foundation Day", "Annual university event");

      await expect(
        eventVote.addCandidate(1n, "Performer A")
      )
        .to.emit(eventVote, "CandidateAdded")
        .withArgs(1n, 1n, "Performer A");
    });

    it("should reject candidate registration from another wallet", async function () {
      const { eventVote, anotherUser } = await deployEventVote();

      await eventVote.createEvent("CPU Foundation Day", "Annual university event");

      await expect(
        eventVote.connect(anotherUser).addCandidate(1n, "Performer B")
      ).to.be.revertedWith("Only the organizer can add candidates");
    });

    it("should reject an empty candidate name", async function () {
      const { eventVote } = await deployEventVote();

      await eventVote.createEvent("CPU Foundation Day", "Annual university event");

      await expect(
        eventVote.addCandidate(1n, "")
      ).to.be.revertedWith("Candidate name cannot be empty");
    });

    it("should reject adding a candidate to a closed event", async function () {
      const { eventVote } = await deployEventVote();

      await eventVote.createEvent("CPU Foundation Day", "Annual university event");
      await eventVote.closeEvent(1n);

      await expect(
        eventVote.addCandidate(1n, "Performer A")
      ).to.be.revertedWith("Event is already closed");
    });
  });

  describe("closeEvent()", function () {
    it("should allow the organizer to close an event", async function () {
      const { eventVote } = await deployEventVote();

      await eventVote.createEvent("CPU Foundation Day", "Annual university event");

      await expect(eventVote.closeEvent(1n))
        .to.emit(eventVote, "EventClosed");
    });

    it("should reject closure by another wallet", async function () {
      const { eventVote, anotherUser } = await deployEventVote();

      await eventVote.createEvent("CPU Foundation Day", "Annual university event");

      await expect(
        eventVote.connect(anotherUser).closeEvent(1n)
      ).to.be.revertedWith("Only the organizer can close the event");
    });

    it("should reject closing an already closed event", async function () {
      const { eventVote } = await deployEventVote();

      await eventVote.createEvent("CPU Foundation Day", "Annual university event");
      await eventVote.closeEvent(1n);

      await expect(
        eventVote.closeEvent(1n)
      ).to.be.revertedWith("Event is already closed");
    });
  });
});
