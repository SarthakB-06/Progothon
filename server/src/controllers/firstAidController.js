const FirstAid = require("../models/FirstAid");

const getFirstAidItems = async (_req, res) => {
  try {
    const data = await FirstAid.find();
    res.json(data);
  } catch (error) {
    console.error("Error fetching first aid data:", error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { getFirstAidItems };
