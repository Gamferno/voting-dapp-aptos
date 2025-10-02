"use client";

import { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { aptos } from "../utils/aptosClient";
import { MODULE_ADDRESS, VOTING_SYSTEM_ADDRESS } from "../utils/constants";

interface PollCardProps {
  poll: {
    id: number;
    title: string;
    description: string;
    options: string[];
    votes: number[];
    endTime: number;
    createdAt: number;
  };
  onVoteSuccess?: () => void;
}

export function PollCard({ poll, onVoteSuccess }: PollCardProps) {
  const { account, signAndSubmitTransaction } = useWallet();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const totalVotes = poll.votes.reduce((sum, votes) => sum + votes, 0);
  const isExpired = Date.now() / 1000 > poll.endTime;

  const handleVote = async () => {
    if (!account || selectedOption === null || hasVoted || isExpired) return;

    setLoading(true);
    try {
      const response = await signAndSubmitTransaction({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::voting::vote`,
          typeArguments: [],
          functionArguments: [VOTING_SYSTEM_ADDRESS, poll.id, selectedOption],
        },
      });

      await aptos.waitForTransaction({ transactionHash: response.hash });
      
      setHasVoted(true);
      alert("Vote submitted successfully!");
      if (onVoteSuccess) onVoteSuccess();
    } catch (error: any) {
      console.error("Error voting:", error);
      alert(error?.message || "Failed to submit vote");
    } finally {
      setLoading(false);
    }
  };

  const getPercentage = (votes: number) => {
    if (totalVotes === 0) return 0;
    return ((votes / totalVotes) * 100).toFixed(1);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="mb-4">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">{poll.title}</h3>
        <p className="text-gray-600 mb-3">{poll.description}</p>
        <div className="flex gap-4 text-sm text-gray-500">
          <span>Created: {formatDate(poll.createdAt)}</span>
          <span>Ends: {formatDate(poll.endTime)}</span>
          {isExpired && (
            <span className="text-red-500 font-semibold">EXPIRED</span>
          )}
        </div>
      </div>

      <div className="space-y-3 mb-4">
        {poll.options.map((option, index) => (
          <div key={index} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-3 cursor-pointer flex-1">
                <input
                  type="radio"
                  name={`poll-${poll.id}`}
                  checked={selectedOption === index}
                  onChange={() => setSelectedOption(index)}
                  disabled={hasVoted || isExpired || !account}
                  className="w-4 h-4"
                />
                <span className="font-medium text-gray-700">{option}</span>
              </label>
              <span className="text-sm font-semibold text-gray-600">
                {poll.votes[index]} votes ({getPercentage(poll.votes[index])}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${getPercentage(poll.votes[index])}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">Total votes: {totalVotes}</span>
        {account && !hasVoted && !isExpired && (
          <button
            onClick={handleVote}
            disabled={selectedOption === null || loading}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              selectedOption === null || loading
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {loading ? "Submitting..." : "Submit Vote"}
          </button>
        )}
        {!account && (
          <span className="text-sm text-orange-500">
            Connect wallet to vote
          </span>
        )}
        {hasVoted && (
          <span className="text-sm text-green-600 font-semibold">
            You have voted!
          </span>
        )}
      </div>
    </div>
  );
}
