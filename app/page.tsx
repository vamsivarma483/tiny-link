"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface LinkData {
  code: string;
  targetUrl: string;
  totalClicks: number;
  lastClickedAt: string | null;
  createdAt: string;
}

export default function Dashboard() {
  const [links, setLinks] = useState<LinkData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);

  // Fetch links on mount
  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/links");
      if (!response.ok) {
        throw new Error("Failed to fetch links");
      }
      const data = await response.json();
      setLinks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const validateUrl = (urlString: string): boolean => {
    try {
      new URL(urlString);
      return true;
    } catch {
      return false;
    }
  };

  const validateCode = (code: string): boolean => {
    return /^[A-Za-z0-9]{6,8}$/.test(code);
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUrl(value);
    if (value && !validateUrl(value)) {
      setUrlError("Please enter a valid URL");
    } else {
      setUrlError(null);
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomCode(value);
    if (value && !validateCode(value)) {
      setCodeError("Code must be 6-8 alphanumeric characters");
    } else {
      setCodeError(null);
    }
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setSuccess(null);

    if (!url || !validateUrl(url)) {
      setUrlError("Please enter a valid URL");
      return;
    }

    if (customCode && !validateCode(customCode)) {
      setCodeError("Code must be 6-8 alphanumeric characters");
      return;
    }

    try {
      setCreating(true);
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          code: customCode || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setCreateError(data.error || "Failed to create link");
        return;
      }

      setSuccess(`Link created! Code: ${data.code}`);
      setUrl("");
      setCustomCode("");
      await fetchLinks();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (code: string) => {
    if (!confirm("Are you sure you want to delete this link?")) {
      return;
    }

    try {
      const response = await fetch(`/api/links/${code}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setError("Failed to delete link");
        return;
      }

      setSuccess("Link deleted successfully");
      await fetchLinks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setSuccess("Copied to clipboard!");
    setTimeout(() => setSuccess(null), 2000);
  };

  const getBaseUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.protocol}//${window.location.host}`;
    }
    return "";
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const truncateUrl = (url: string, maxLength: number = 50) => {
    if (url.length > maxLength) {
      return url.substring(0, maxLength) + "...";
    }
    return url;
  };

  const isSubmitDisabled = creating || !!urlError || (customCode ? !!codeError : false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            TinyLink
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Create and manage your shortened URLs
          </p>
        </div>

        {/* Create Link Form */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-4">
            Create New Link
          </h2>
          <form onSubmit={handleCreateLink} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Target URL
              </label>
              <input
                type="text"
                value={url}
                onChange={handleUrlChange}
                placeholder="https://example.com/very/long/url"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white dark:border-slate-600 ${
                  urlError ? "border-red-500" : "border-slate-300"
                }`}
              />
              {urlError && (
                <p className="text-red-500 text-sm mt-1">{urlError}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Custom Code (Optional)
              </label>
              <input
                type="text"
                value={customCode}
                onChange={handleCodeChange}
                placeholder="mycode (6-8 characters)"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white dark:border-slate-600 ${
                  codeError ? "border-red-500" : "border-slate-300"
                }`}
              />
              {codeError && (
                <p className="text-red-500 text-sm mt-1">{codeError}</p>
              )}
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Leave empty to generate a random code
              </p>
            </div>

            {createError && (
              <div className="p-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg">
                <p className="text-red-800 dark:text-red-200">{createError}</p>
              </div>
            )}

            {success && (
              <div className="p-4 bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg">
                <p className="text-green-800 dark:text-green-200">{success}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              {creating ? "Creating..." : "Create Link"}
            </button>
          </form>
        </div>

        {/* Links Table */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
              Your Links
            </h2>
          </div>

          {error && (
            <div className="p-4 m-6 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg">
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="p-6 text-center text-slate-600 dark:text-slate-400">
              Loading links...
            </div>
          ) : links.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-slate-600 dark:text-slate-400 mb-2">
                No links yet. Create your first shortened URL above!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 dark:bg-slate-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">
                      Code
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">
                      Target URL
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">
                      Clicks
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">
                      Last Clicked
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((link, index) => (
                    <tr
                      key={link.code}
                      className={`border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${
                        index % 2 === 0
                          ? "bg-white dark:bg-slate-800"
                          : "bg-slate-50 dark:bg-slate-700/50"
                      }`}
                    >
                      <td className="px-6 py-4 text-sm">
                        <Link
                          href={`/code/${link.code}`}
                          className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                        >
                          {link.code}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span title={link.targetUrl} className="text-slate-600 dark:text-slate-400">
                          {truncateUrl(link.targetUrl)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">
                        {link.totalClicks}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                        {formatDate(link.lastClickedAt)}
                      </td>
                      <td className="px-6 py-4 text-sm space-x-2">
                        <button
                          onClick={() =>
                            copyToClipboard(
                              `${getBaseUrl()}/${link.code}`
                            )
                          }
                          className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 px-3 py-1 rounded transition-colors"
                        >
                          Copy
                        </button>
                        <button
                          onClick={() => handleDelete(link.code)}
                          className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 px-3 py-1 rounded transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
