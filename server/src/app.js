const express = require("express");
const cors = require("cors");

const firstAidRoutes = require("./routes/firstAidRoutes");
const sosRoutes = require("./routes/sosRoutes");
const chatRoutes = require("./routes/chatRoutes");
const hospitalRoutes = require("./routes/hospitalRoutes");

const app = express();

app.use(express.json());
app.use(cors());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/first-aid", firstAidRoutes);
app.use("/api/sos", sosRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api", hospitalRoutes);

module.exports = { app };
