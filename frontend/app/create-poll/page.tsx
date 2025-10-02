"use client";

import { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { aptos } from "../utils/aptosClient";
import { MODULE_ADDRESS, VOTING_SYSTEM_ADDRESS } from "../utils/constants";
import { useRouter } from "next/navigation";

export default function CreatePoll() {
  const router = useRouter();
  const { account, signAndSubmitTransaction } = useWallet();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [duration, setDuration] = useState(7); // days
  const [loading, setLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  const addOption = () => {
    if (options.length < 10) {
      setOptions([...options, ""]);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleInitialize = async () => {
    if (!account) {
      alert("Please connect your wallet first");
      return;
    }

    setIsInitializing(true);
    try {
      const response = await signAndSubmitTransaction({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::voting::initialize`,
          typeArguments: [],
          functionArguments: [],
        },
      });

      await aptos.waitForTransaction({ transactionHash: response.hash });
      alert("Voting system initialized successfully!");
    } catch (error: any) {
      console.error("Error initializing:", error);
      if (error?.message?.includes("ALREADY_INITIALIZED")) {
        alert("Voting system is already initialized");
      } else {
        alert(error?.message || "Failed to initialize voting system");
      }
    } finally {
      setIsInitializing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!account) {
      alert("Please connect your wallet first");
      return;
    }

    // Validation
    if (!title.trim() || !description.trim()) {
      alert("Please fill in title and description");
      return;
    }

    const validOptions = options.filter((opt) => opt.trim() !== "");
    if (validOptions.length < 2) {
      alert("Please provide at least 2 options");
      return;
    }

    setLoading(true);
    try {
      const durationInSeconds = duration * 24 * 60 * 60; // Convert days to seconds

      const response = await signAndSubmitTransaction({
        sender: account.address,
        data: {
          function: `${MODULE_ADDRESS}::voting::create_poll`,
          typeArguments: [],
          functionArguments: [
            VOTING_SYSTEM_ADDRESS, // Use the shared voting system address
            title,
            description,
            validOptions,
            durationInSeconds,
          ],
        },
      });

      await aptos.waitForTransaction({ transactionHash: response.hash });
      
      alert("Poll created successfully!");
      router.push("/");
    } catch (error: any) {
      console.error("Error creating poll:", error);
      if (error?.message?.includes("NOT_INITIALIZED")) {
        alert("Please initialize the voting system first");
      } else {
        alert(error?.message || "Failed to create poll");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!account) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p className="font-bold">Wallet Not Connected</p>
            <p>Please connect your wallet to create a poll.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-6">
          Create New Poll
        </h1>

        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-6">
          <p className="font-bold">First Time Setup</p>
          <p className="mb-2 text-sm">
            If this is your first time, initialize the voting system once:
          </p>
          <button
            onClick={handleInitialize}
            disabled={isInitializing}
            className={`px-4 py-2 rounded font-medium ${
              isInitializing
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {isInitializing ? "Initializing..." : "Initialize Voting System"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              Poll Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              placeholder="Enter poll title"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              Description *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              rows={3}
              placeholder="Describe your poll"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              Options * (minimum 2, maximum 10)
            </label>
            {options.map((option, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  placeholder={`Option ${index + 1}`}
                  required
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            {options.length < 10 && (
              <button
                type="button"
                onClick={addOption}
                className="mt-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
              >
                Add Option
              </button>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              Duration (days) *
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value) || 1)}
              min="1"
              max="365"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-medium transition ${
              loading
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {loading ? "Creating Poll..." : "Create Poll"}
          </button>
        </form>
      </div>
    </div>
  );
}
