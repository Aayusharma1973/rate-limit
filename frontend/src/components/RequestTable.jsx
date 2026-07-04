function RequestTable({ requests }) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mt-10">

      <h2 className="text-2xl font-bold mb-6">
        📝 Recent Activity
      </h2>

      <div className="overflow-x-auto">

        <table className="min-w-full border-collapse">

          <thead>

            <tr className="bg-slate-100 text-left">

              <th className="p-3">Time</th>

              <th className="p-3">User/IP</th>

              <th className="p-3">Status</th>

              <th className="p-3">Route</th>

              <th className="p-3">Rate Limit</th>

            </tr>

          </thead>

          <tbody>

            {requests.length === 0 ? (

              <tr>

                <td
                  colSpan="5"
                  className="text-center p-8 text-gray-500"
                >
                  No requests yet...
                </td>

              </tr>

            ) : (

              requests.map((request, index) => (

                <tr
                  key={index}
                  className="border-b hover:bg-gray-50"
                >

                  <td className="p-3">
                    {request.time}
                  </td>

                  <td className="p-3 font-mono">
                    {request.identifier}
                  </td>

                  <td className="p-3">

                    <span
                      className={`px-3 py-1 rounded-full text-white text-sm font-semibold
                      ${
                        request.status === "Allowed"
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    >
                      {request.status}
                    </span>

                  </td>

                  <td className="p-3">
                    {request.route}
                  </td>

                  <td className="p-3">
                    {request.window}
                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default RequestTable;