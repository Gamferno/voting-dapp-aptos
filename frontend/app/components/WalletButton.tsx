"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useState } from "react";

export function WalletButton() {
  const { account, connected, disconnect, connect, wallets } = useWallet();
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      
      // Check if any wallets are available
      if (!wallets || wallets.length === 0) {
        alert("No wallet detected. Please install Petra wallet extension.");
        window.open("https://petra.app/", "_blank");
        return;
      }

      // Find Petra wallet
      const petraWallet = wallets.find(
        (w) => w.name === "Petra" || w.name.toLowerCase().includes("petra")
      );

      if (petraWallet) {
        console.log("Connecting to Petra wallet...");
        await connect(petraWallet.name);
      } else {
        // Try to connect to the first available wallet
        if (wallets[0]) {
          console.log(`Connecting to ${wallets[0].name}...`);
          await connect(wallets[0].name);
        } else {
          alert("Petra wallet not found. Please install Petra wallet extension.");
          window.open("https://petra.app/", "_blank");
        }
      }
    } catch (error: any) {
      console.error("Failed to connect wallet:", error);
      if (error?.message?.includes("User rejected")) {
        alert("Connection rejected. Please approve the connection in your wallet.");
      } else {
        alert("Failed to connect wallet. Please make sure Petra is installed and unlocked.");
      }
    } finally {
      setIsConnecting(false);
    }
  };

  if (connected && account) {
    return (
      <div className="flex items-center gap-4">
        <div className="text-sm text-gray-700 bg-gray-100 px-3 py-2 rounded-lg">
          {account.address.slice(0, 6)}...{account.address.slice(-4)}
        </div>
        <button
          onClick={disconnect}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isConnecting}
      className={`px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium ${
        isConnecting ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </button>
  );
}
