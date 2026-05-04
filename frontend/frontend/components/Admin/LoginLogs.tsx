"use client";

import { useEffect, useState } from "react";

interface Log {
  _id: string;
  user: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
  ip: string;
  userAgent: string;
  status: 'success' | 'failed';
  timestamp: string;
}

export default function LoginLogs({ token }: { token: string }) {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/logs", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error("Error fetching logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchLogs();
  }, [token]);

  if (loading) return <div className="p-4 text-gray-500">Loading logs...</div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600 font-medium uppercase text-xs tracking-wider">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">IP Address</th>
              <th className="px-6 py-4">Time</th>
              <th className="px-6 py-4">Device</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs.map((log) => (
              <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">
                    {log.user.firstName ? `${log.user.firstName} ${log.user.lastName}` : "Unknown"}
                  </div>
                  <div className="text-gray-500 text-xs">{log.user.email}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    log.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {log.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600 font-mono text-xs">{log.ip}</td>
                <td className="px-6 py-4 text-gray-600">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-gray-400 text-xs truncate max-w-[200px]" title={log.userAgent}>
                  {log.userAgent}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-gray-400 italic">
                  No login activity recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
