const express = require("express");
const router = express.Router();
const controller = require("../controllers/futureSelfController");

// Endpoint: Generate the future self profile card, letter, and action plan
router.post("/generate-future-self", controller.generateFutureSelf);

// Endpoint: Chat in character with the generated future self
router.post("/chat", controller.chat);

// Endpoint: Reset the current timeline (clear session memory)
router.post("/reset", controller.reset);

module.exports = router;
