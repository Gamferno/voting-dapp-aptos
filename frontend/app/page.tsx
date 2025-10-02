"use client";

import { useState, useEffect } from "react";
import { PollCard } from "./components/PollCard";
import { aptos } from "./utils/aptosClient";
import { MODULE_ADDRESS, VOTING_SYSTEM_ADDRESS } from "./utils/constants";
import Link from "next/link";

interface Poll {
  id: number;
  title: string;
  description: string;
  options: string[];
  votes: number[];
  endTime: number;
  createdAt: number;
}

export default function Home() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPolls = async () => {
    try {
      setLoading(true);
      setError(null);

      const resource = await aptos.getAccountResource({
        accountAddress: VOTING_SYSTEM_ADDRESS,
        resourceType: `${MODULE_ADDRESS}::voting::VotingSystem`,
      });

      let resourceData: any;
      
      if (resource.data) {
        resourceData = resource.data;
      } else if ((resource as any).poll_counter !== undefined) {
        resourceData = resource;
      } else {
        throw new Error("Cannot find poll data in resource");
      }

      const pollCount = Number(resourceData.poll_counter || 0);

      if (pollCount === 0) {
        setPolls([]);
        setLoading(false);
        return;
      }

      if (!resourceData.polls || !Array.isArray(resourceData.polls)) {
        throw new Error("Polls array not found in resource data");
      }

      const pollsFromResource = resourceData.polls;
      const pollsData: Poll[] = [];
      
      for (let i = 0; i < pollsFromResource.length; i++) {
        try {
          const poll = pollsFromResource[i];
          
          if (poll) {
            pollsData.push({
              id: Number(poll.id),
              title: poll.title,
              description: poll.description,
              options: poll.options,
              votes: poll.votes.map((v: any) => Number(v)),
              endTime: Number(poll.end_time),
              createdAt: Number(poll.created_at),
            });
          }
        } catch (err) {
          console.error(`Error processing poll ${i}:`, err);
        }
      }

      setPolls(pollsData);
    } catch (err: any) {
      console.error("Error fetching polls:", err);
      const errorMessage = err?.message || "Failed to fetch polls";
      setError(errorMessage);
      
      if (errorMessage.includes("Resource not found")) {
        setError("Voting system not initialized. Please initialize on the Create Poll page.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Active Polls
        </h1>
        <p className="text-gray-600 mb-6">
          Vote on polls or create your own. All votes are recorded on the Aptos
          blockchain.
        </p>
        <div className="flex gap-4">
          <Link
            href="/create-poll"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Create New Poll
          </Link>
          <button
            onClick={fetchPolls}
            disabled={loading}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh Polls"}
          </button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading polls...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <p className="font-bold">Error</p>
          <p>{error}</p>
          <button
            onClick={fetchPolls}
            className="mt-2 text-sm underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && polls.length === 0 && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          <p className="font-bold">No polls yet</p>
          <p>Be the first to create a poll!</p>
        </div>
      )}

      {!loading && polls.length > 0 && (
        <div>
          <p className="text-sm text-gray-600 mb-4">
            Found {polls.length} poll{polls.length !== 1 ? 's' : ''}
          </p>
          {polls.map((poll) => (
            <PollCard key={poll.id} poll={poll} onVoteSuccess={fetchPolls} />
          ))}
        </div>
      )}
    </div>
  );
}
