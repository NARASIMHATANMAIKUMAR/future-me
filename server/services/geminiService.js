const { GoogleGenerativeAI } = require("@google/generative-ai");
const prompts = require("../prompts/futureSelfPrompt");

// Retrieve configuration variables
const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

if (!apiKey) {
  console.error("WARNING: GEMINI_API_KEY is not defined in the environment variables!");
}

const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Generate Future Self Profile and Letter
 * @param {Object} userData - Form data
 * @returns {Promise<Object>} Generated JSON response
 */
async function generateFutureSelf(userData) {
  try {
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: prompts.SYSTEM_PROMPT,
    });

    const promptText = prompts.getGenerationPrompt(userData);

    // Call Gemini API with JSON mode configuration
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: promptText }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const responseText = result.response.text();
    
    // Parse response JSON
    try {
      return JSON.parse(responseText);
    } catch (parseError) {
      console.error("Gemini response parsing failed. Raw response:", responseText);
      // Attempt to clean JSON formatting in case the model ignored directions
      const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(cleaned);
    }
  } catch (error) {
    console.error("Error in geminiService.generateFutureSelf:", error);
    throw error;
  }
}

/**
 * Perform a chat turn in character
 * @param {Array} history - Previous messages in { role, text } format
 * @param {string} userMessage - New user question
 * @param {Object} profileContext - The user profile and future self definition
 * @returns {Promise<string>} Future self response text
 */
async function chatWithFutureSelf(history, userMessage, profileContext) {
  try {
    const systemPrompt = prompts.getChatSystemPrompt(profileContext);
    
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: systemPrompt,
    });

    // Filter history to start with user message (Gemini SDK requires first role to be 'user')
    const firstUserIndex = history.findIndex((msg) => msg.sender === "user");
    const validHistory = firstUserIndex !== -1 ? history.slice(firstUserIndex) : [];

    // Map history to SDK format
    // Gemini SDK requires history structure: { role: 'user'|'model', parts: [{ text: '...' }] }
    const formattedHistory = validHistory.map((msg) => {
      return {
        role: msg.sender === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      };
    });

    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: {
        temperature: 0.7,
      },
    });

    const result = await chat.sendMessage(userMessage);
    return result.response.text();
  } catch (error) {
    console.error("Error in geminiService.chatWithFutureSelf:", error);
    throw error;
  }
}

module.exports = {
  generateFutureSelf,
  chatWithFutureSelf,
};
