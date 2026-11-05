export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>

      <h1 className="text-xl font-semibold text-gray-800 mt-6">
        Loading...
      </h1>

      <p className="mt-2 text-gray-500">
        Please wait while we load the equipment catalog.
      </p>
    </div>
  );
}
