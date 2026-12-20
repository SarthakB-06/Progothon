const express = require("express");
const {
  upsertSosProfile,
  getSosProfile,
  sendSosAlert,
} = require("../controllers/sosController");

const router = express.Router();

router.post("/", upsertSosProfile);
router.get("/:userId", getSosProfile);
router.post("/alert", sendSosAlert);

module.exports = router;
