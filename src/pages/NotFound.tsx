export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center px-4">
      <h1 className="text-8xl font-bold text-gray-200">
        404
      </h1>

      <h2 className="text-2xl font-bold text-gray-800 mt-4">
        Page Not Found
      </h2>

      <p className="text-gray-600 mt-3 max-w-md">
        Sorry, the equipment or page you are looking for
        could not be found.
      </p>

      <button
        onClick={() => window.location.href = "/catalog"}
        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        Back to Catalog
      </button>
    </div>
  );
}
