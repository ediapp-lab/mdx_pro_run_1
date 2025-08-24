// app.js
import React, { useEffect, useState } from "react";
import Login from "./login.js";
import Home from "./home.js";
import Admin from "./admin.js";
import { api, getToken, setToken, logout } from "./index.js";

/* ------------------------------
   App Root
--------------------------------*/
export default function App() {
  const [user, setUser] = useState(null);     // {id, email, role}
  const [loading, setLoading] = useState(true);

  // Try to auto-login if token exists
  useEffect(() => {
    async function fetchMe() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const me = await api("/auth/me");
        setUser(me);
      } catch (err) {
        console.warn("Session invalid", err.message);
        setToken(null);
      } finally {
        setLoading(false);
      }
    }
    fetchMe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-amber-500 border-t-transparent mr-3"></div>
        <span>Loading session…</span>
      </div>
    );
  }

  // If no user → show login
  if (!user) return <Login onLogin={setUser} />;

  // If role is admin → show teacher panel
  if (user.role === "admin") return <Admin user={user} onLogout={logout} />;

  // Otherwise student
  return <Home user={user} onLogout={logout} />;
}
