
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

    event CandidateAdded(
        uint256 indexed eventId,
        uint256 indexed candidateId,
        string name
    );

    // Adds a candidate to an existing event
    function addCandidate(
        uint256 _eventId,
        string memory _name
    ) public {
        require(_eventId > 0 && _eventId <= eventCount, "Event does not exist");

        Event storage currentEvent = events[_eventId];

        require(
            msg.sender == currentEvent.organizer,
            "Only the organizer can add candidates"
        );

        require(currentEvent.isActive, "Event is already closed");
        require(bytes(_name).length > 0, "Candidate name cannot be empty");

        currentEvent.candidateCount++;

        uint256 candidateId = currentEvent.candidateCount;

        candidates[_eventId][candidateId] = Candidate({
            id: candidateId,
            name: _name,
            voteCount: 0,
            exists: true
        });

        emit CandidateAdded(_eventId, candidateId, _name);
    }

    event EventClosed(
        uint256 indexed eventId,
        address indexed organizer
    );

    // Closes an existing event
    function closeEvent(uint256 _eventId) public {
        require(_eventId > 0 && _eventId <= eventCount, "Event does not exist");

        Event storage currentEvent = events[_eventId];

        require(
            msg.sender == currentEvent.organizer,
            "Only the organizer can close the event"
        );

        require(currentEvent.isActive, "Event is already closed");

        currentEvent.isActive = false;

        emit EventClosed(_eventId, msg.sender);
    }




    event EligibleVoterAdded(
        uint256 indexed eventId,
        address indexed voter
    );

    //Add Eligible Voters
    function addEligibleVoter(
        uint256 eventId,
        address voter
    ) public {
        eligibleVoters[eventId][voter] = true;

        emit EligibleVoterAdded(eventId, voter);
    }
        

    event VoteCast(
        uint256 indexed eventId,
        uint256 indexed candidateId,
        address indexed voter
    );

    //Cast Vote
    function castVote(
        uint256 eventId,
        uint256 candidateId
    ) public {
        require(events[eventId].isActive, "Event is closed");
        require(!hasVoted[eventId][msg.sender], "Already voted");
        require(candidates[eventId][candidateId].exists, "Candidate does not exist");

        candidates[eventId][candidateId].voteCount++;

        hasVoted[eventId][msg.sender] = true;
        voterChoice[eventId][msg.sender] = candidateId;

        emit VoteCast(eventId, candidateId, msg.sender);
    }

}
