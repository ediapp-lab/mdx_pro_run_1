// admin.js
import React, { useEffect, useState } from "react";
import Navbar from "./navbar.js";
import Sidebar from "./sidebar.js";
import { api } from "./index.js";

export default function Admin({ user, onLogout }) {
  const [students, setStudents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [overrideSymbol, setOverrideSymbol] = useState("BTCUSDT");
  const [overridePrice, setOverridePrice] = useState("");
  const [message, setMessage] = useState("");

  async function loadStudents() {
    try {
      const res = await api("/admin/users");
      setStudents(res);
    } catch (e) {
      console.error(e);
    }
  }

  async function loadLogs() {
    try {
      const res = await api("/admin/logs");
      setLogs(res);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleOverride(e) {
    e.preventDefault();
    setMessage("");
    try {
      await api("/admin/override", {
        method: "POST",
        body: { symbol: overrideSymbol, price: parseFloat(overridePrice) },
      });
      setMessage(`Override set for ${overrideSymbol}`);
      setOverridePrice("");
    } catch (e) {
      setMessage(e.message);
    }
  }

  async function handleAdjustBalance(userId, delta) {
    try {
      await api("/admin/adjust-balance", {
        method: "POST",
        body: { userId, delta },
      });
      loadStudents();
    } catch (e) {
      alert("Failed: " + e.message);
    }
  }

  useEffect(() => {
    loadStudents();
    loadLogs();
    const interval = setInterval(() => {
      loadLogs();
      loadStudents();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <Navbar user={user} onLogout={onLogout} />

        <main className="flex-1 p-4 overflow-y-auto space-y-6">
          <h1 className="text-2xl font-bold text-amber-400 mb-4">
            Admin Dashboard
          </h1>

          {/* Students Table */}
          <div className="bg-gray-800 rounded-xl p-4 shadow">
            <h2 className="text-lg font-semibold mb-2">Students</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400">
                  <th>Email</th>
                  <th>Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-t border-gray-700">
                    <td>{s.email}</td>
                    <td>${s.balance?.toFixed(2) || "0.00"}</td>
                    <td>
                      <button
                        onClick={() => handleAdjustBalance(s.id, 100)}
                        className="bg-green-600 px-2 py-1 rounded mr-2"
                      >
                        +100
                      </button>
                      <button
                        onClick={() => handleAdjustBalance(s.id, -100)}
                        className="bg-red-600 px-2 py-1 rounded"
                      >
                        -100
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Override Controls */}
          <div className="bg-gray-800 rounded-xl p-4 shadow">
            <h2 className="text-lg font-semibold mb-2">Market Override</h2>
            <form onSubmit={handleOverride} className="flex gap-2">
              <input
                type="text"
                placeholder="Symbol (BTCUSDT)"
                value={overrideSymbol}
                onChange={(e) => setOverrideSymbol(e.target.value)}
                className="p-2 bg-gray-700 rounded"
              />
              <input
                type="number"
                placeholder="Price"
                value={overridePrice}
                onChange={(e) => setOverridePrice(e.target.value)}
                className="p-2 bg-gray-700 rounded"
              />
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-600 px-3 py-2 rounded"
              >
                Set
              </button>
            </form>
            {message && <p className="mt-2 text-sm text-green-400">{message}</p>}
          </div>

          {/* Activity Logs */}
          <div className="bg-gray-800 rounded-xl p-4 shadow">
            <h2 className="text-lg font-semibold mb-2">Activity Logs</h2>
            <ul className="space-y-1 text-sm max-h-64 overflow-y-auto">
              {logs.map((l) => (
                <li key={l.id} className="text-gray-300">
                  [{l.ts}] {l.email}: {l.action}
                </li>
              ))}
            </ul>
          </div>
        </main>
      </div>
    </div>
  );
}
