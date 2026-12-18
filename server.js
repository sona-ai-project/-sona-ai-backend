
const express = require("express");
const OpenAI = require("openai");

const app = express();

app.use(express.json({ limit: "1mb" }));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.json({
    status: "online",
    name: "SONA AI",
    message: "SONA AI Backend is running!"
  });
});

app.post("/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "AI service is not configured."
      });
    }

    const safeHistory = Array.isArray(history)
      ? history
          .filter(item =>
            item &&
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string"
          )
          .slice(-10)
          .map(item => ({
            role: item.role,
            content: item.content.slice(0, 4000)
          }))
      : [];

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions:
        "You are SONA AI, a helpful AI assistant. " +
        "Speak Bengali or English according to the user's language. " +
        "Be friendly, accurate and helpful.",
      input: [
        ...safeHistory,
        {
          role: "user",
          content: message.trim()
        }
      ]
    });

    res.json({
      success: true,
      reply: response.output_text
    });

  } catch (error) {
    console.error("SONA AI Error:", error.message);

    res.status(500).json({
      success: false,
      error: "SONA AI could not process your request."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`SONA AI running on port ${PORT}`);
});

