// home.js
import React, { useEffect, useState } from "react";
import Navbar from "./navbar.js";
import Sidebar from "./sidebar.js";
import Chart from "./chart.js";
import MarketTable from "./markettable.js";
import { api } from "./index.js";

export default function Home({ user, onLogout }) {
  const [balance, setBalance] = useState(0);
  const [tickers, setTickers] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch initial balance
  useEffect(() => {
    async function loadBalance() {
      try {
        const res = await api("/user/balance");
        setBalance(res.balance || 0);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadBalance();
  }, []);

  // Listen for real-time balance updates
  useEffect(() => {
    function handleBalance(e) {
      setBalance(e.detail.balance);
    }
    window.addEventListener("mdxx:balance", handleBalance);
    return () => window.removeEventListener("mdxx:balance", handleBalance);
  }, []);

  // Listen for ticker updates
  useEffect(() => {
    function handleTicker(e) {
      setTickers((prev) => ({ ...prev, [e.detail.symbol]: e.detail.price }));
    }
    window.addEventListener("mdxx:ticker", handleTicker);
    return () => window.removeEventListener("mdxx:ticker", handleTicker);
  }, []);

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <Navbar user={user} onLogout={onLogout} />

        <main className="flex-1 p-4 overflow-y-auto space-y-4">
          {/* Balance Card */}
          <div className="bg-gray-800 rounded-xl p-4 shadow">
            <h2 className="text-lg font-semibold mb-2">Wallet Balance</h2>
            {loading ? (
              <p className="text-gray-400">Loading…</p>
            ) : (
              <p className="text-2xl font-bold text-amber-400">
                ${balance.toFixed(2)}
              </p>
            )}
          </div>

          {/* Chart + Market */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-gray-800 rounded-xl shadow p-2 col-span-2">
              <Chart symbol="BTCUSDT" />
            </div>
            <div className="bg-gray-800 rounded-xl shadow p-2">
              <MarketTable tickers={tickers} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
