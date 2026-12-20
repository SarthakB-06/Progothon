const axios = require("axios");
const SOS = require("../models/SOS");

const upsertSosProfile = async (req, res) => {
  const { userId, name, phone, email, bloodGroup, medicalHistory, emergencyContacts } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  try {
    const sosData = await SOS.findOne({ userId });

    if (sosData) {
      sosData.name = name;
      sosData.phone = phone;
      sosData.email = email;
      sosData.bloodGroup = bloodGroup;
      sosData.medicalHistory = medicalHistory;
      sosData.emergencyContacts = emergencyContacts;
      await sosData.save();
      return res.json({ message: "Emergency info updated!" });
    }

    const newSos = new SOS({
      userId,
      name,
      phone,
      email,
      bloodGroup,
      medicalHistory,
      emergencyContacts,
    });
    await newSos.save();
    return res.json({ message: "Emergency info saved!" });
  } catch (error) {
    console.error("Error saving SOS data:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getSosProfile = async (req, res) => {
  try {
    const sosData = await SOS.findOne({ userId: req.params.userId });
    if (!sosData) {
      return res.status(404).json({ message: "No emergency contacts found" });
    }
    res.json(sosData);
  } catch (error) {
    console.error("Error fetching SOS data:", error);
    res.status(500).json({ error: error.message });
  }
};

const sendSosAlert = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    if (!process.env.FAST2SMS_API_KEY) {
      console.error("Missing Fast2SMS API key");
      return res.status(500).json({ error: "Fast2SMS configuration is incomplete" });
    }

    const sosData = await SOS.findOne({ userId });
    if (!sosData) {
      return res.status(404).json({ message: "No emergency contacts found" });
    }

    if (!sosData.emergencyContacts || sosData.emergencyContacts.length === 0) {
      return res.status(400).json({ message: "No emergency contacts configured" });
    }

    const emergencyMessage = `SOS ALERT! ${sosData.name} needs urgent help. Contact: ${sosData.phone}`;
    const phoneNumbers = sosData.emergencyContacts.map((contact) => contact.phone).join(",");

    const response = await axios.post(
      "https://www.fast2sms.com/dev/bulkV2",
      {
        route: "q",
        message: emergencyMessage,
        language: "english",
        numbers: phoneNumbers,
      },
      {
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
        },
      }
    );

    if (response.data.return === true) {
      return res.json({ message: "SOS Alert Sent Successfully!" });
    }

    return res.status(502).json({
      error: "Failed to send SOS alert",
      details: response.data.message || "Fast2SMS request did not succeed",
    });
  } catch (error) {
    console.error("Error processing SOS alert:", {
      error: error.message,
      response: error.response?.data,
    });
    res.status(500).json({
      error: "Failed to send SOS alert",
      details: error.response?.data?.message || error.message,
    });
  }
};

module.exports = { upsertSosProfile, getSosProfile, sendSosAlert };
