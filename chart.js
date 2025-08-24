// chart.js
import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

export default function Chart({ symbol = "BTCUSDT" }) {
  const [data, setData] = useState([]);
  const [override, setOverride] = useState(null);

  // Listen for ticker updates
  useEffect(() => {
    function handleTicker(e) {
      if (e.detail.symbol !== symbol) return;
      setData((prev) => {
        const now = new Date();
        const next = [
          ...prev,
          {
            time: now.toLocaleTimeString(),
            price: e.detail.price,
          },
        ];
        return next.slice(-30); // keep last 30 points
      });
    }
    window.addEventListener("mdxx:ticker", handleTicker);
    return () => window.removeEventListener("mdxx:ticker", handleTicker);
  }, [symbol]);

  // Listen for override events
  useEffect(() => {
    function handleOverride(e) {
      if (e.detail.symbol === symbol) {
        setOverride(e.detail.price);
      }
    }
    window.addEventListener("mdxx:override", handleOverride);
    return () => window.removeEventListener("mdxx:override", handleOverride);
  }, [symbol]);

  return (
    <div className="w-full h-80">
      <h2 className="text-lg font-semibold text-amber-400 mb-2">
        {symbol} Chart
      </h2>
      <LineChart
        width={600}
        height={300}
        data={data}
        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#444" />
        <XAxis dataKey="time" stroke="#aaa" />
        <YAxis domain={["auto", "auto"]} stroke="#aaa" />
        <Tooltip
          contentStyle={{ backgroundColor: "#222", border: "none" }}
          labelStyle={{ color: "#ddd" }}
        />
        <Line type="monotone" dataKey="price" stroke="#f59e0b" dot={false} />
        {override && (
          <ReferenceLine
            y={override}
            stroke="red"
            strokeDasharray="3 3"
            label={{
              value: `Override ${override}`,
              fill: "red",
              position: "top",
            }}
          />
        )}
      </LineChart>
    </div>
  );
}
