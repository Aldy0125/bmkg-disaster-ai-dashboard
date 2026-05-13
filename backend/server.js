const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ===============================
// Helper: ubah teks kedalaman jadi angka
// contoh: "89 km" -> 89
// ===============================
function parseDepth(depthText) {
  if (!depthText) return 0;
  return parseFloat(String(depthText).replace(" km", "").trim());
}

// ===============================
// Helper: request BMKG lebih stabil
// ===============================
async function fetchBMKG(url) {
  const response = await axios.get(url, {
    timeout: 10000,
    headers: {
      "User-Agent": "DisasterWatchAI/1.0",
      Accept: "application/json"
    }
  });

  return response.data;
}

// ===============================
// AI: Earthquake Risk Classification
// ===============================
function classifyEarthquakeRisk(magnitude, depthText, potential) {
  const mag = parseFloat(magnitude);
  const depth = parseDepth(depthText);
  const potentialText = String(potential || "").toLowerCase();

  const hasTsunamiPotential =
    potentialText.includes("berpotensi tsunami") &&
    !potentialText.includes("tidak");

  if (hasTsunamiPotential) return "Critical";
  if (mag >= 6.5 && depth <= 70) return "Critical";
  if (mag >= 5.0 && depth <= 100) return "High";
  if (mag >= 4.0) return "Moderate";

  return "Low";
}

// ===============================
// AI: Earthquake Anomaly Detection
// ===============================
function detectEarthquakeAnomaly(magnitude, depthText) {
  const mag = parseFloat(magnitude);
  const depth = parseDepth(depthText);

  return mag >= 5.5 || depth <= 30;
}

// ===============================
// AI: Recommendation
// ===============================
function getEarthquakeRecommendation(riskLevel, anomalyDetected) {
  if (riskLevel === "Critical") {
    return "Critical earthquake risk detected. Monitor BMKG updates immediately, stay away from damaged buildings, and avoid coastal areas if tsunami potential exists.";
  }

  if (riskLevel === "High") {
    return "High earthquake risk detected. Stay alert, check official BMKG information, and prepare for possible aftershocks.";
  }

  if (riskLevel === "Moderate") {
    return "Moderate earthquake risk detected. Keep monitoring the latest information and stay aware of surrounding conditions.";
  }

  if (anomalyDetected) {
    return "An abnormal earthquake pattern is detected. Further monitoring is recommended.";
  }

  return "Low earthquake risk. Current condition is relatively normal.";
}

// ===============================
// Root Route
// ===============================
app.get("/", (req, res) => {
  res.json({
    message: "DisasterWatch AI Backend is running",
    project:
      "AI-Based Interactive Disaster Monitoring Dashboard Using Real-Time Weather and Earthquake Data from BMKG",
    endpoints: {
      latestEarthquake: "/api/earthquake/latest"
    }
  });
});

// ===============================
// Endpoint: BMKG Latest Earthquake
// ===============================
app.get("/api/earthquake/latest", async (req, res) => {
  try {
    const url = "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json";

    const bmkgData = await fetchBMKG(url);
    const gempa = bmkgData.Infogempa.gempa;

    const riskLevel = classifyEarthquakeRisk(
      gempa.Magnitude,
      gempa.Kedalaman,
      gempa.Potensi
    );

    const anomalyDetected = detectEarthquakeAnomaly(
      gempa.Magnitude,
      gempa.Kedalaman
    );

    res.json({
      source: "BMKG",
      type: "Latest Earthquake",
      data: {
        date: gempa.Tanggal,
        time: gempa.Jam,
        datetime: gempa.DateTime,
        coordinates: gempa.Coordinates,
        latitude: gempa.Lintang,
        longitude: gempa.Bujur,
        magnitude: gempa.Magnitude,
        depth: gempa.Kedalaman,
        region: gempa.Wilayah,
        potential: gempa.Potensi,
        felt: gempa.Dirasakan,
        shakemap: gempa.Shakemap
      },
      ai_result: {
        riskLevel,
        anomalyDetected,
        recommendation: getEarthquakeRecommendation(
          riskLevel,
          anomalyDetected
        )
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch latest earthquake data from BMKG",
      error: error.message,
      note:
        "This may happen when the BMKG server temporarily resets the connection. Try refreshing again after a few seconds."
    });
  }
});

// ===============================
// Run Server
// ===============================
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});