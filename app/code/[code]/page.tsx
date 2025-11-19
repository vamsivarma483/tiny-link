"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface LinkData {
  code: string;
  targetUrl: string;
  totalClicks: number;
  lastClickedAt: string | null;
  createdAt: string;
}

export default function StatsPage() {
  const params = useParams();
  const code = params.code as string;
  const [link, setLink] = useState<LinkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLink = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`/api/links/${code}`);
        if (!response.ok) {
          throw new Error("Link not found");
        }
        const data = await response.json();
        setLink(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchLink();
  }, [code]);

  // Auto-refresh stats every 2 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/links/${code}`);
        if (response.ok) {
          const data = await response.json();
          setLink(data);
        }
      } catch (err) {
        console.error("Failed to refresh stats:", err);
      }
    }, 2000); // Refresh every 2 seconds

    return () => clearInterval(interval);
  }, [code]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    return date.toLocaleDateString() + " at " + date.toLocaleTimeString();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  const getBaseUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.protocol}//${window.location.host}`;
    }
    return "";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="text-blue-600 dark:text-blue-400 hover:underline mb-4 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Link Statistics
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Details for: <span className="font-mono font-semibold">{code}</span>
          </p>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8 text-center">
            <p className="text-slate-600 dark:text-slate-400">Loading link details...</p>
          </div>
        ) : error ? (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
            <div className="p-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg">
              <p className="text-red-800 dark:text-red-200 text-center">
                {error}
              </p>
            </div>
          </div>
        ) : link ? (
          <div className="space-y-6">
            {/* Main Stats Card */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Clicks */}
                <div className="text-center">
                  <div className="text-5xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                    {link.totalClicks}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    Total Clicks
                  </div>
                </div>

                {/* Last Clicked */}
                <div className="text-center">
                  <div className="text-lg text-slate-900 dark:text-white font-semibold mb-2">
                    {formatDate(link.lastClickedAt)}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    Last Clicked
                  </div>
                </div>
              </div>
            </div>

            {/* Details Card */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-6">
                Details
              </h2>

              <div className="space-y-6">
                {/* Short URL */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Short URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={`${getBaseUrl()}/${link.code}`}
                      readOnly
                      className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                    <button
                      onClick={() => copyToClipboard(`${getBaseUrl()}/${link.code}`)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                {/* Target URL */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Target URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={link.targetUrl}
                      readOnly
                      className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white truncate"
                    />
                    <button
                      onClick={() => copyToClipboard(link.targetUrl)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                  <a
                    href={link.targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline text-sm mt-2 inline-block"
                  >
                    Open in new tab →
                  </a>
                </div>

                {/* Created At */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Created At
                  </label>
                  <input
                    type="text"
                    value={formatDate(link.createdAt)}
                    readOnly
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Link
                href="/"
                className="flex-1 text-center bg-slate-600 hover:bg-slate-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                ← Back to Dashboard
              </Link>
              <a
                href={link.targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                Visit Link →
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
