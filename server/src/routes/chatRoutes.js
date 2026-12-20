const express = require("express");
const { chatWithMedicalAdvisor } = require("../controllers/chatController");

const router = express.Router();

router.post("/", chatWithMedicalAdvisor);

module.exports = router;
