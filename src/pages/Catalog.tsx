const equipment = [
  { id: 1, name: "Dell OptiPlex 7090", category: "Computers", status: "Available" },
  { id: 2, name: "HP LaserJet Pro", category: "Printers", status: "Available" },
  { id: 3, name: "Epson Projector", category: "Projectors", status: "Unavailable" },
  { id: 4, name: "Lenovo ThinkPad", category: "Computers", status: "Available" },
];

export default function Catalog() {
  return (
    <div className="min-h-screen bg-gray-50 px-8 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            University Equipment Catalog
          </h1>
          <p className="mt-2 text-gray-600">
            Browse and explore available university equipment.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <input
            type="text"
            placeholder="Search equipment..."
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select className="rounded-lg border border-gray-300 px-4 py-3 bg-white">
            <option>All categories</option>
            <option>Computers</option>
            <option>Printers</option>
            <option>Projectors</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {equipment.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition"
            >
              <div className="h-32 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-4xl">🖥️</span>
              </div>

              <p className="text-sm text-blue-600 font-medium">
                {item.category}
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mt-1">
                {item.name}
              </h2>

              <div className="flex items-center justify-between mt-5">
                <span
                  className={`text-sm font-medium ${
                    item.status === "Available"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {item.status}
                </span>

                <button className="text-blue-600 hover:text-blue-800 font-medium">
                  View details →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
