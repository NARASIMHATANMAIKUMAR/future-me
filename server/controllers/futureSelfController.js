const geminiService = require("../services/geminiService");

/**
 * Validates the profile generation request parameters.
 */
function validateProfileRequest(body) {
  const errors = [];
  const requiredFields = ["name", "age", "goal", "fear", "habits", "dreamLife", "challenges"];

  for (const field of requiredFields) {
    if (!body[field] || String(body[field]).trim() === "") {
      errors.push(`Field '${field}' is required and cannot be empty.`);
    }
  }

  const ageNum = parseInt(body.age, 10);
  if (isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
    errors.push("Age must be a valid positive integer under 120.");
  }

  return errors;
}

/**
 * Controller endpoint to generate the future self timeline.
 */
async function generateFutureSelf(req, res) {
  try {
    const validationErrors = validateProfileRequest(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ success: false, errors: validationErrors });
    }

    const userData = {
      name: String(req.body.name).trim(),
      age: parseInt(req.body.age, 10),
      goal: String(req.body.goal).trim(),
      fear: String(req.body.fear).trim(),
      habits: String(req.body.habits).trim(),
      dreamLife: String(req.body.dreamLife).trim(),
      challenges: String(req.body.challenges).trim(),
      mood: req.body.mood ? String(req.body.mood).trim() : "Neutral"
    };

    // Query Gemini
    const result = await geminiService.generateFutureSelf(userData);

    // Validate result structure returned from service
    if (!result || !result.profile || !result.letter || !result.introduction) {
      throw new Error("Invalid structure returned from Gemini model.");
    }

    // Set contextual state in session
    req.session.profileContext = {
      name: userData.name,
      age: userData.age,
      goal: userData.goal,
      fear: userData.fear,
      habits: userData.habits,
      dreamLife: userData.dreamLife,
      challenges: userData.challenges,
      mood: userData.mood,
      profile: result.profile,
      letter: result.letter
    };

    // Seed chat history with the initial introduction from Future Self
    req.session.chatHistory = [
      { sender: "future", text: result.introduction }
    ];

    return res.json({
      success: true,
      profile: result.profile,
      letter: result.letter,
      introduction: result.introduction,
      habits: result.habits || [],
      actionPlan: result.actionPlan || []
    });

  } catch (error) {
    console.error("Error generating future self:", error);
    return res.status(500).json({
      success: false,
      message: "Temporal timeline generation failed. Please try again.",
      error: error.message
    });
  }
}

/**
 * Controller endpoint to chat with the generated future self.
 */
async function chat(req, res) {
  try {
    const { message } = req.body;
    
    if (!message || String(message).trim() === "") {
      return res.status(400).json({ success: false, message: "Message is required." });
    }

    // Check if profile exists in session
    if (!req.session.profileContext) {
      return res.status(400).json({
        success: false,
        message: "Neural connection lost. Please establish a timeline before chatting."
      });
    }

    const history = req.session.chatHistory || [];
    const profileContext = req.session.profileContext;

    // Send chat message to Gemini
    const reply = await geminiService.chatWithFutureSelf(history, message, profileContext);

    // Save history (user message + future reply)
    history.push({ sender: "user", text: message });
    history.push({ sender: "future", text: reply });
    req.session.chatHistory = history;

    return res.json({
      success: true,
      reply: reply
    });

  } catch (error) {
    console.error("Error in chat handler:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to transmit message through the temporal web.",
      error: error.message
    });
  }
}

/**
 * Controller endpoint to reset timeline state.
 */
async function reset(req, res) {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error destroying session:", err);
      return res.status(500).json({ success: false, message: "Failed to reset session." });
    }
    return res.json({ success: true, message: "Timeline successfully dissolved." });
  });
}

module.exports = {
  generateFutureSelf,
  chat,
  reset
};
