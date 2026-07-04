import { useEffect, useState } from "react";
import api from "../services/api";
import StatsCard from "./StatsCard";
import socket from "../socket";
import BurstButtons from "./BurstButtons";
import TrafficChart from "./TrafficChart";
import RequestTable from "./RequestTable";

function Dashboard() {
  const [stats, setStats] = useState({
    totalAllowed: 0,
    totalBlocked: 0,
    totalRequests: 0,
    activeUsers: 0,
    blockRate: 0,
    history: [],
    recentRequests: [],
  });
useEffect(() => {
  async function fetchStats() {
    try {
      const res = await api.get("/stats");

      console.log("Received:", res.data);

      setStats(res.data);

      console.log("State should update...");
    } catch (err) {
      console.error(err);
    }
  }

  fetchStats();
  socket.on("stats:update", (data) => {
  console.log("Socket Update:", data);
  setStats(data);
  
});
return () => {
    socket.off("stats:update");
  };
}, []);
console.log("Rendering with:", stats);

  return (
    <div className="max-w-7xl mx-auto p-8">
      {/* Heading */}
      <h1 className="text-4xl font-bold text-center text-slate-800 mb-10">
        🚀 Rate Limiter Dashboard
      </h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Allowed Requests"
          value={stats.totalAllowed}
          color="green"
        />

        <StatsCard
          title="Blocked Requests"
          value={stats.totalBlocked}
          color="red"
        />

        <StatsCard
          title="Active Users"
          value={stats.activeUsers}
          color="blue"
        />

        <StatsCard
          title="Block Rate"
          value={`${stats.blockRate}%`}
          color="yellow"
        />
        
      </div>
      <TrafficChart history={stats.history || []} />
      <RequestTable requests={stats.recentRequests} />

        <BurstButtons />
    </div>
    
  );
}

export default Dashboard;