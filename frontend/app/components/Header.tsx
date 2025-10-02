"use client";

import Link from "next/link";
import { WalletButton } from "./WalletButton";

export function Header() {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            SRM Voting dApp
          </Link>
          <nav className="flex items-center gap-6">
            <Link
              href="/"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Home
            </Link>
            <Link
              href="/create-poll"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Create Poll
            </Link>
            <WalletButton />
          </nav>
        </div>
      </div>
    </header>
  );
}
