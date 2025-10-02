module voting_addr::voting {
    use std::signer;
    use std::string::{Self, String};
    use std::vector;
    use aptos_framework::timestamp;
    use aptos_framework::account;
    use aptos_framework::event::{Self, EventHandle};

    // Error codes
    const E_NOT_INITIALIZED: u64 = 1;
    const E_ALREADY_INITIALIZED: u64 = 2;
    const E_POLL_NOT_FOUND: u64 = 3;
    const E_ALREADY_VOTED: u64 = 4;
    const E_POLL_ENDED: u64 = 5;
    const E_INVALID_OPTION: u64 = 6;

    // Structs
    struct Poll has store, drop, copy {
        id: u64,
        creator: address,
        title: String,
        description: String,
        options: vector<String>,
        votes: vector<u64>,
        voters: vector<address>,
        end_time: u64,
        created_at: u64,
    }

    struct VotingSystem has key {
        polls: vector<Poll>,
        poll_counter: u64,
        poll_created_events: EventHandle<PollCreatedEvent>,
        vote_cast_events: EventHandle<VoteCastEvent>,
    }

    struct PollCreatedEvent has drop, store {
        poll_id: u64,
        creator: address,
        title: String,
        timestamp: u64,
    }

    struct VoteCastEvent has drop, store {
        poll_id: u64,
        voter: address,
        option_index: u64,
        timestamp: u64,
    }

    // Initialize the voting system
    public entry fun initialize(account: &signer) {
        let account_addr = signer::address_of(account);
        assert!(!exists<VotingSystem>(account_addr), E_ALREADY_INITIALIZED);

        move_to(account, VotingSystem {
            polls: vector::empty<Poll>(),
            poll_counter: 0,
            poll_created_events: account::new_event_handle<PollCreatedEvent>(account),
            vote_cast_events: account::new_event_handle<VoteCastEvent>(account),
        });
    }

    // Create a new poll
    public entry fun create_poll(
        account: &signer,
        voting_system_addr: address,
        title: String,
        description: String,
        options: vector<String>,
        duration_seconds: u64,
    ) acquires VotingSystem {
        assert!(exists<VotingSystem>(voting_system_addr), E_NOT_INITIALIZED);
        
        let voting_system = borrow_global_mut<VotingSystem>(voting_system_addr);
        let creator = signer::address_of(account);
        let current_time = timestamp::now_seconds();
        let end_time = current_time + duration_seconds;
        
        let option_count = vector::length(&options);
        let votes = vector::empty<u64>();
        let i = 0;
        while (i < option_count) {
            vector::push_back(&mut votes, 0);
            i = i + 1;
        };

        let poll = Poll {
            id: voting_system.poll_counter,
            creator,
            title: copy title,
            description,
            options,
            votes,
            voters: vector::empty<address>(),
            end_time,
            created_at: current_time,
        };

        vector::push_back(&mut voting_system.polls, poll);
        
        event::emit_event(&mut voting_system.poll_created_events, PollCreatedEvent {
            poll_id: voting_system.poll_counter,
            creator,
            title,
            timestamp: current_time,
        });

        voting_system.poll_counter = voting_system.poll_counter + 1;
    }

    // Cast a vote
    public entry fun vote(
        account: &signer,
        voting_system_addr: address,
        poll_id: u64,
        option_index: u64,
    ) acquires VotingSystem {
        assert!(exists<VotingSystem>(voting_system_addr), E_NOT_INITIALIZED);
        
        let voting_system = borrow_global_mut<VotingSystem>(voting_system_addr);
        let voter = signer::address_of(account);
        let current_time = timestamp::now_seconds();
        
        assert!(poll_id < vector::length(&voting_system.polls), E_POLL_NOT_FOUND);
        
        let poll = vector::borrow_mut(&mut voting_system.polls, poll_id);
        
        // Check if poll has ended
        assert!(current_time < poll.end_time, E_POLL_ENDED);
        
        // Check if option is valid
        assert!(option_index < vector::length(&poll.options), E_INVALID_OPTION);
        
        // Check if user has already voted
        let voters_len = vector::length(&poll.voters);
        let i = 0;
        while (i < voters_len) {
            let existing_voter = vector::borrow(&poll.voters, i);
            assert!(*existing_voter != voter, E_ALREADY_VOTED);
            i = i + 1;
        };
        
        // Record vote
        vector::push_back(&mut poll.voters, voter);
        let vote_count = vector::borrow_mut(&mut poll.votes, option_index);
        *vote_count = *vote_count + 1;
        
        event::emit_event(&mut voting_system.vote_cast_events, VoteCastEvent {
            poll_id,
            voter,
            option_index,
            timestamp: current_time,
        });
    }

    // View functions
    #[view]
    public fun get_poll_count(voting_system_addr: address): u64 acquires VotingSystem {
        if (!exists<VotingSystem>(voting_system_addr)) {
            return 0
        };
        let voting_system = borrow_global<VotingSystem>(voting_system_addr);
        vector::length(&voting_system.polls)
    }

    #[view]
    public fun get_poll_info(voting_system_addr: address, poll_id: u64): (String, String, u64, u64, u64) acquires VotingSystem {
        assert!(exists<VotingSystem>(voting_system_addr), E_NOT_INITIALIZED);
        let voting_system = borrow_global<VotingSystem>(voting_system_addr);
        assert!(poll_id < vector::length(&voting_system.polls), E_POLL_NOT_FOUND);
        
        let poll = vector::borrow(&voting_system.polls, poll_id);
        (poll.title, poll.description, poll.end_time, poll.created_at, vector::length(&poll.options))
    }

    #[view]
    public fun has_voted(voting_system_addr: address, poll_id: u64, user: address): bool acquires VotingSystem {
        if (!exists<VotingSystem>(voting_system_addr)) {
            return false
        };
        let voting_system = borrow_global<VotingSystem>(voting_system_addr);
        if (poll_id >= vector::length(&voting_system.polls)) {
            return false
        };
        
        let poll = vector::borrow(&voting_system.polls, poll_id);
        let voters_len = vector::length(&poll.voters);
        let i = 0;
        while (i < voters_len) {
            let voter = vector::borrow(&poll.voters, i);
            if (*voter == user) {
                return true
            };
            i = i + 1;
        };
        false
    }
}
