const express = require("express");
const { getFirstAidItems } = require("../controllers/firstAidController");

const router = express.Router();

router.get("/", getFirstAidItems);

module.exports = router;
