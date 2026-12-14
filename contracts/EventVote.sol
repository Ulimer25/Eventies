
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

    struct CandidateResult {
        uint256 id;
        string name;
        uint256 voteCount;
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

    // Returns the event metadata and current voting status.
    function getEventDetails(uint256 _eventId) external view returns (Event memory) {
        require(_eventId > 0 && _eventId <= eventCount, "Event does not exist");
        return events[_eventId];
    }

    // Returns each candidate's tally in candidate ID order.
    function getResults(uint256 _eventId) external view returns (CandidateResult[] memory) {
        require(_eventId > 0 && _eventId <= eventCount, "Event does not exist");

        uint256 candidateCount = events[_eventId].candidateCount;
        CandidateResult[] memory results = new CandidateResult[](candidateCount);

        for (uint256 i = 0; i < candidateCount; i++) {
            Candidate storage candidate = candidates[_eventId][i + 1];
            results[i] = CandidateResult(candidate.id, candidate.name, candidate.voteCount);
        }

        return results;
    }
}
