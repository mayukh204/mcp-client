"use client";

import { useState } from "react";

export default function Home() {
  const [stateCode, setStateCode] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const callBackend = async (message: string) => {
    setLoading(true);
    setResponse("");

    const res = await fetch("http://localhost:5050/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();
    setResponse(data.reply);
    setLoading(false);
  };

  const handleAlerts = () => {
    const message = `Get weather alerts for state ${stateCode}`;
    callBackend(message);
  };

  const handleForecast = () => {
    const message = `Get forecast for latitude ${latitude} and longitude ${longitude}`;
    callBackend(message);
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>🌦 Weather MCP Client</h1>

      <hr style={{ margin: "30px 0" }} />

      {/* ALERT FORM */}
      <h2>Get Weather Alerts</h2>
      <input
        type="text"
        placeholder="Enter 2-letter state code (e.g. CA)"
        value={stateCode}
        onChange={(e) => setStateCode(e.target.value)}
        style={{ padding: "10px", width: "300px", marginRight: "10px" }}
      />
      <button onClick={handleAlerts} style={{ padding: "10px" }}>
        Get Alerts
      </button>

      <hr style={{ margin: "30px 0" }} />

      {/* FORECAST FORM */}
      <h2>Get Forecast</h2>
      <input
        type="number"
        placeholder="Latitude (e.g. 38.5816)"
        value={latitude}
        onChange={(e) => setLatitude(e.target.value)}
        style={{ padding: "10px", width: "200px", marginRight: "10px" }}
      />
      <input
        type="number"
        placeholder="Longitude (e.g. -121.4944)"
        value={longitude}
        onChange={(e) => setLongitude(e.target.value)}
        style={{ padding: "10px", width: "200px", marginRight: "10px" }}
      />
      <button onClick={handleForecast} style={{ padding: "10px" }}>
        Get Forecast
      </button>

      <hr style={{ margin: "30px 0" }} />

      {/* RESPONSE AREA */}
      <h2>Response</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <pre
          style={{
            background: "#f4f4f4",
            padding: "20px",
            whiteSpace: "pre-wrap",
          }}
        >
          {response}
        </pre>
      )}
    </div>
  );
}
