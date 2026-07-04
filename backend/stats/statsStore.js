/**
 * Lightweight in-process stats store for the live dashboard.
 * Rate limiting correctness lives in Redis.
 * This file only stores analytics for the dashboard.
 */

const stats = {
  totalAllowed: 0,
  totalBlocked: 0,
  activeUsers: new Set(),

  // Data for traffic chart
  history: [],

  // Last few requests for Recent Activity table
  recentRequests: [],
};

let io = null;

// Maximum history points for graph
const MAX_HISTORY = 30;

// Maximum recent requests to display
const MAX_RECENT_REQUESTS = 20;

function attachSocket(socketIoInstance) {
  io = socketIoInstance;
}

/**
 * Save current stats for traffic chart
 */
function saveHistory() {
  const total = stats.totalAllowed + stats.totalBlocked;

  stats.history.push({
    time: new Date().toLocaleTimeString(),
    allowed: stats.totalAllowed,
    blocked: stats.totalBlocked,
    totalRequests: total,
  });

  if (stats.history.length > MAX_HISTORY) {
    stats.history.shift();
  }
}

/**
 * Save every request for Recent Activity table
 */
function addRecentRequest(identifier, status, route, windowInfo) {
  stats.recentRequests.unshift({
    time: new Date().toLocaleTimeString(),
    identifier,
    status,
    route,
    window: windowInfo,
  });

  if (stats.recentRequests.length > MAX_RECENT_REQUESTS) {
    stats.recentRequests.pop();
  }
}

function broadcast() {
  if (!io) return;

  saveHistory();

  io.emit("stats:update", getSnapshot());
}

function recordAllowed(
  identifier,
  route = "/api/ping",
  windowInfo = ""
) {
  stats.totalAllowed++;
  stats.activeUsers.add(identifier);

  addRecentRequest(
    identifier,
    "Allowed",
    route,
    windowInfo
  );

  broadcast();
}

function recordBlocked(
  identifier,
  route = "/api/ping",
  windowInfo = ""
) {
  stats.totalBlocked++;
  stats.activeUsers.add(identifier);

  addRecentRequest(
    identifier,
    "Blocked",
    route,
    windowInfo
  );

  broadcast();
}

function resetStats() {
  stats.totalAllowed = 0;
  stats.totalBlocked = 0;
  stats.activeUsers.clear();

  stats.history = [];
  stats.recentRequests = [];

  broadcast();
}

function getSnapshot() {
  const total = stats.totalAllowed + stats.totalBlocked;

  return {
    totalAllowed: stats.totalAllowed,
    totalBlocked: stats.totalBlocked,
    totalRequests: total,
    activeUsers: stats.activeUsers.size,

    blockRate:
      total > 0
        ? Number(((stats.totalBlocked / total) * 100).toFixed(2))
        : 0,

    history: stats.history,

    recentRequests: stats.recentRequests,

    timestamp: Date.now(),
  };
}

module.exports = {
  attachSocket,
  recordAllowed,
  recordBlocked,
 resetStats,
  getSnapshot,
};