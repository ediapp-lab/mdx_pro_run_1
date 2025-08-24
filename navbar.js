// navbar.js
import React from "react";

export default function Navbar({ user, onLogout }) {
  return (
    <header className="bg-gray-800 shadow flex items-center justify-between px-4 py-2">
      <h1 className="text-xl font-bold text-amber-400">MDXX Pro</h1>
      <div className="flex items-center space-x-4">
        <span className="text-gray-300 text-sm">{user.email}</span>
        <button
          onClick={() => {
            onLogout();
            window.location.reload();
          }}
          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm font-semibold"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
