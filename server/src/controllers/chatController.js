const axios = require("axios");

const SYSTEM_PROMPT = `
You are MedAI, a professional medical advisor AI.
Keep responses short and concise, about 50 words.
Provide accurate medical advice for emergencies or general queries.
Prioritize safety, recommend professional help when needed, avoid diagnoses.
Offer step-by-step first aid, explain symptoms, suggest emergency care.
Redirect non-medical queries to professionals.
`;

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

const chatWithMedicalAdvisor = async (req, res) => {
  const { message, chatHistory } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    return res.status(500).json({ error: "Gemini API key is not configured" });
  }

  try {
    let formattedHistory = "";

    if (Array.isArray(chatHistory) && chatHistory.length > 0) {
      formattedHistory = "CONVERSATION HISTORY:\n";
      chatHistory.forEach((msg) => {
        if (msg.sender === "user") {
          formattedHistory += `Human: ${msg.text}\n`;
        } else if (msg.sender === "bot") {
          formattedHistory += `Assistant: ${msg.text}\n`;
        }
      });
      formattedHistory += "\nCURRENT CONVERSATION:\n";
    }

    const fullPrompt = `${SYSTEM_PROMPT}\n\n${formattedHistory}Human: ${message}\nAssistant:`;

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${geminiApiKey}`,
      {
        contents: [
          {
            role: "user",
            parts: [{ text: fullPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
      },
      { headers: { "Content-Type": "application/json" } }
    );

    const botResponseText = response.data.candidates[0].content.parts[0].text;
    res.json({ reply: botResponseText });
  } catch (error) {
    console.error("Error fetching response from Gemini API:", error.message);
    res.status(500).json({
      error: "Sorry, I couldn't process your request. Please try again.",
    });
  }
};

module.exports = { chatWithMedicalAdvisor };
