function StatsCard({ title, value, color }) {

  const colors = {
    green: "bg-green-100 border-green-500 text-green-700",
    red: "bg-red-100 border-red-500 text-red-700",
    blue: "bg-blue-100 border-blue-500 text-blue-700",
    yellow: "bg-yellow-100 border-yellow-500 text-yellow-700",
  };

  return (
    <div
      className={`rounded-xl border-l-8 shadow-md p-6 ${colors[color]}`}
    >
      <h2 className="text-lg font-semibold">
        {title}
      </h2>

      <p className="text-4xl font-bold mt-3">
        {value}
      </p>
    </div>
  );
}

export default StatsCard;