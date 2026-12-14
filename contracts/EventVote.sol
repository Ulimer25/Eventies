
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract EventVote {

    // Event information
    struct Event {
        uint256 id;
        string name;
        string description;
        address organizer;
        bool isActive;
        uint256 candidateCount;
    }

    // Candidate information
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
        bool exists;
    }

    // Total number of events created
    uint256 public eventCount;

    // Stores event information using its unique ID
    mapping(uint256 => Event) private events;

    // Stores candidates using their event ID and candidate ID
    mapping(uint256 => mapping(uint256 => Candidate)) private candidates;

    // Stores eligible voter wallet addresses per event
    mapping(uint256 => mapping(address => bool)) private eligibleVoters;

    // Tracks whether a wallet has already voted in an event
    mapping(uint256 => mapping(address => bool)) private hasVoted;

    // Records the candidate selected by each voter
    mapping(uint256 => mapping(address => uint256)) private voterChoice;

    event EventCreated(
        uint256 indexed eventId,
        string name,
        address indexed organizer
    );

    // Creates a new event
    function createEvent(
        string memory _name,
        string memory _description
    ) public {
        require(bytes(_name).length > 0, "Event name cannot be empty");

        eventCount++;

        events[eventCount] = Event({
            id: eventCount,
            name: _name,
            description: _description,
            organizer: msg.sender,
            isActive: true,
            candidateCount: 0
        });

        emit EventCreated(eventCount, _name, msg.sender);
    }
}
