const mongoose = require("mongoose");

const firstAidSchema = new mongoose.Schema({
  title: String,
  description: String,
  steps: [String],
  imageUrl: String,
});

module.exports = mongoose.model("FirstAid", firstAidSchema);
