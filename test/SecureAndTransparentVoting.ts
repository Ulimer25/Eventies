// import { expect } from "chai";
// import { network } from "hardhat";

// const { ethers } = await network.create();


// describe("EventVote - Secure and Transparent Voting", function () {
//     it("Should emit the EligibleVoterAdded event when a voter is added", async function () {
//         const [, voter] = await ethers.getSigners();

//         await expect(
//         eventVote.addEligibleVoter(1, voter.address)
//         )
//         .to.emit(eventVote, "EligibleVoterAdded")
//         .withArgs(1, voter.address);
//     });

//     it("Should allow multiple voters to be added to the same event", async function () {
//         const [, voter1, voter2] = await ethers.getSigners();

//         await expect(
//         eventVote.addEligibleVoter(1, voter1.address)
//         ).not.to.be.reverted;

//         await expect(
//         eventVote.addEligibleVoter(1, voter2.address)
//         ).not.to.be.reverted;
//     });

//     it("Should store multiple eligible voters successfully", async function () {
//         const [, voter1, voter2] = await ethers.getSigners();

//         await eventVote.addEligibleVoter(1, voter1.address);
//         await eventVote.addEligibleVoter(1, voter2.address);

//         expect(
//         await eventVote.isEligibleVoter(1, voter1.address)
//         ).to.equal(true);

//         expect(
//         await eventVote.isEligibleVoter(1, voter2.address)
//         ).to.equal(true);
//     });

//     // =========================
//     // castVote()
//     // =========================

//     it("Should emit the VoteCast event when a vote is successfully cast", async function () {
//         const [, voter] = await ethers.getSigners();

//         await expect(
//         eventVote.connect(voter).castVote(1, 1)
//         )
//         .to.emit(eventVote, "VoteCast")
//         .withArgs(1, 1, voter.address);
//     });

//     it("Should allow a voter to cast a vote for a valid candidate", async function () {
//         const [, voter] = await ethers.getSigners();

//         await expect(
//         eventVote.connect(voter).castVote(1, 1)
//         ).not.to.be.reverted;
//     });

//     it("Should prevent a voter from voting twice in the same event", async function () {
//         const [, voter] = await ethers.getSigners();

//         await eventVote.connect(voter).castVote(1, 1);

//         await expect(
//         eventVote.connect(voter).castVote(1, 1)
//         ).to.be.reverted;
//     });

//     it("Should reject votes cast for a non-existent candidate", async function () {
//         const [, voter] = await ethers.getSigners();

//         await expect(
//         eventVote.connect(voter).castVote(1, 999)
//         ).to.be.reverted;
//     });

// });