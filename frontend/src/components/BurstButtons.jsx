import api from "../services/api";

function BurstButtons() {

  async function sendRequests(count) {

    const requests = [];

    for (let i = 0; i < count; i++) {
      requests.push(
        api.get("/ping").catch(() => {})
      );
    }

    await Promise.all(requests);
  }

  async function resetStats() {
    await api.post("/stats/reset");
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-10">

      <h2 className="text-2xl font-bold mb-6">
        ⚡ Generate Traffic
      </h2>

      <div className="flex flex-wrap gap-4">

        <button
          onClick={() => sendRequests(5)}
          className="bg-green-600 text-white px-5 py-3 rounded-lg hover:bg-green-700"
        >
          Send 5 Requests
        </button>

        <button
          onClick={() => sendRequests(20)}
          className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
        >
          Send 20 Requests
        </button>

        <button
          onClick={() => sendRequests(100)}
          className="bg-red-600 text-white px-5 py-3 rounded-lg hover:bg-red-700"
        >
          Send 100 Requests
        </button>

        <button
          onClick={resetStats}
          className="bg-gray-700 text-white px-5 py-3 rounded-lg hover:bg-gray-800"
        >
          Reset Dashboard
        </button>

      </div>

    </div>
  );
}

export default BurstButtons;