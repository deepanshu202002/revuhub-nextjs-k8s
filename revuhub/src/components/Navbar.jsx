"use client";
export const dynamic = "force-dynamic";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Navbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const user = session?.user;

  const [query, setQuery] = useState(searchParams.get("q") || "");

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    query ? params.set("q", query) : params.delete("q");
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="sticky top-0 z-50 bg-gray-900 border-b border-gray-700 shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-6">
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold text-gray-100 hover:text-white"
        >
          RevuHub
        </Link>

        {/* Search Bar */}
        <div className="flex-1 relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full rounded-full bg-gray-800 text-gray-200 px-5 py-2 focus:ring-2 focus:ring-indigo-500"
            placeholder="Search products…"
          />
          <button
            onClick={handleSearch}
            className="absolute right-1 top-1/2 -translate-y-1/2 px-4 py-1 bg-indigo-600 text-white rounded-full hover:bg-indigo-500"
          >
            Search
          </button>
        </div>

        {/* Auth Section */}
        {user ? (
          <div className="flex items-center gap-4 text-gray-200">
            {/* Admin link */}
            {user.role === "admin" && (
              <Link href="/admin" className="hover:text-white">
                Admin
              </Link>
            )}

            <Link href="/my-reviews" className="hover:text-white">
              My Reviews
            </Link>

            {/* ✅ User Profile Picture */}
            <Link
              href="/profile"
              className="flex items-center gap-2 hover:text-white"
            >
              <img
                src={user.picture}
                className="w-9 h-9 rounded-full border border-gray-600 shadow"
                alt="User"
              />
              <span>{user.name}</span>
            </Link>

            {/* Logout */}
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-red-400 hover:text-red-500"
            >
              Logout
            </button>
          </div>
        ) : (
          <button
            onClick={() => signIn("google")}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-500 transition"
          >
            Sign in with Google
          </button>
        )}
      </div>
    </div>
  );
}
