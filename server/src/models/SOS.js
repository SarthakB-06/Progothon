const mongoose = require("mongoose");

const sosSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  name: String,
  phone: String,
  email: String,
  bloodGroup: String,
  medicalHistory: String,
  emergencyContacts: [{ name: String, phone: String }],
});

module.exports = mongoose.model("SOS", sosSchema);
