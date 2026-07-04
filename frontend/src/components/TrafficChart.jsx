import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function TrafficChart({ history }) {
  return (
    <div className="bg-white mt-10 rounded-xl shadow-lg p-6">

      <h2 className="text-2xl font-bold mb-6">
        📈 Live Traffic
      </h2>

      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={history}>

          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="time" />

          <YAxis />

          <Tooltip />

          <Legend />

          <Line
            type="monotone"
            dataKey="allowed"
            stroke="#22c55e"
            strokeWidth={3}
          />

          <Line
            type="monotone"
            dataKey="blocked"
            stroke="#ef4444"
            strokeWidth={3}
          />

        </LineChart>
      </ResponsiveContainer>

    </div>
  );
}

export default TrafficChart;