// markettable.js
import React, { useEffect, useState } from "react";

export default function MarketTable({ tickers }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    // Convert tickers object → table rows
    const arr = Object.entries(tickers).map(([symbol, price]) => ({
      symbol,
      price,
    }));
    setRows(arr);
  }, [tickers]);

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold text-amber-400 mb-2">Markets</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-400">
            <th className="py-1">Symbol</th>
            <th className="py-1">Price</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.symbol}
              className="border-t border-gray-700 hover:bg-gray-700"
            >
              <td className="py-1">{r.symbol}</td>
              <td className="py-1 text-amber-400">${r.price.toFixed(2)}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan="2" className="py-2 text-gray-400 text-center">
                Waiting for market data…
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
