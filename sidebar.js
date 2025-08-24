// sidebar.js
import React from "react";
import { Home, BarChart2, Settings } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="w-16 bg-gray-800 flex flex-col items-center py-4 space-y-6 shadow-lg">
      <button className="text-gray-400 hover:text-amber-400" title="Dashboard">
        <Home size={24} />
      </button>
      <button className="text-gray-400 hover:text-amber-400" title="Markets">
        <BarChart2 size={24} />
      </button>
      <button className="text-gray-400 hover:text-amber-400" title="Settings">
        <Settings size={24} />
      </button>
    </aside>
  );
}
