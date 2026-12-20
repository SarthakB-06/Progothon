const axios = require("axios");

const getNearbyHospitals = async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: "Latitude and longitude are required" });
    }

    const latNum = Number.parseFloat(lat);
    const lngNum = Number.parseFloat(lng);

    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      return res.status(400).json({ error: "Invalid coordinates provided" });
    }

    if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
      return res.status(400).json({ error: "Coordinates are out of valid range" });
    }

    if (!process.env.GOOGLE_MAPS_API_KEY) {
      console.error("Google Maps API key is not configured");
      return res.status(500).json({ error: "Server configuration error" });
    }

    const response = await axios.get(
      "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
      {
        params: {
          location: `${latNum},${lngNum}`,
          radius: 5000,
          type: "hospital",
          key: process.env.GOOGLE_MAPS_API_KEY,
        },
      }
    );

    if (response.data.status !== "OK") {
      console.error("Google Places API error:", response.data.status);
      return res.status(400).json({
        error: "Failed to fetch hospitals",
        details: response.data.status,
      });
    }

    res.json(response.data);
  } catch (error) {
    console.error("Error in nearby-hospitals endpoint:", error);

    if (error.response) {
      return res.status(error.response.status).json({
        error: "Failed to fetch hospitals",
        details: error.response.data,
      });
    }

    if (error.request) {
      return res.status(503).json({
        error: "Service unavailable",
        details: "No response from Google Places API",
      });
    }

    res.status(500).json({ error: "Server error", details: error.message });
  }
};

module.exports = { getNearbyHospitals };
