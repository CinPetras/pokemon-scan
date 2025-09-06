import React, { useState } from "react";
import ReactDOM from "react-dom/client";

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setResult(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result.split(",")[1];

      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64 })
      });

      const data = await res.json();
      setResult(data);
      setLoading(false);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-extrabold text-red-600 drop-shadow-lg mb-6">
        Pokémon Card Scanner
      </h1>

      <label className="cursor-pointer bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition">
        📷 Scan Card
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleImageUpload}
        />
      </label>

      {loading && (
        <p className="mt-6 text-lg text-gray-600 animate-pulse">Scanning card...</p>
      )}

      {result && !loading && (
        <div className="mt-8 p-6 rounded-2xl shadow-xl bg-white max-w-sm text-center">
          <h2 className="text-xl font-bold text-gray-800">{result.name}</h2>
          {result.imageUrl && (
            <img
              src={result.imageUrl}
              alt={result.name}
              className="mx-auto mt-4 rounded-xl shadow-md"
            />
          )}
          <p className="mt-4 text-lg text-gray-700">
            💰 Price:{" "}
            <span className="font-bold text-green-600">{result.price}</span>
          </p>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);