// routes/interview.js
const express = require("express");
const fetch = require("node-fetch"); // if Node 18+ you can remove this and use global fetch
const router = express.Router();
require("dotenv").config();

const VAPI_BASE = "https://api.vapi.ai";
const VAPI_KEY = process.env.VAPI_API_KEY;

// A STRICT system prompt that instructs the assistant to NOT take initiative.
// You can edit wording, but keep it explicit and short.
const STRICT_SYSTEM_PROMPT = `
You are a professional technical interviewer. Ask exactly the question found in the variable {{question_text}}.
After the candidate answers, do NOT ask follow-up questions by yourself. Wait for the system to send the next instruction.
If you need to give short feedback, keep it under 30 words.
`;

// helper: safely extract assistant text from vapi response
function extractAssistantText(vjson) {
  if (!vjson) return "";
  // vjson.output may be array of objects with content (string or {text:..}) or vjson.outputText
  if (Array.isArray(vjson.output) && vjson.output.length) {
    return vjson.output
      .map(o => {
        if (typeof o.content === "string") return o.content;
        if (o.content && typeof o.content.text === "string") return o.content.text;
        return "";
      })
      .filter(Boolean)
      .join("\n")
      .trim();
  }
  if (typeof vjson.outputText === "string") return vjson.outputText.trim();
  return "";
}

// POST /api/interview/chat
// Accepts body: { assistantId, input /*string*/, assistantOverrides? }
// input values we expect:
//   "ask" -> server should ask the assistant to speak the current question_text variable
//   "user_answer: <answer>" -> send candidate answer to assistant
router.post("/chat", async (req, res) => {
  try {
    const { assistantId, input, assistantOverrides } = req.body || {};

    if (!assistantId) return res.status(400).json({ error: "assistantId required" });
    if (!input || typeof input !== "string") return res.status(400).json({ error: "input (string) required" });

    // Build a controlled payload to Vapi. We include a system message to guard behavior.
   const payload = {
      assistantId,
      input, // send a simple string when calling chat endpoint
      // only include assistantOverrides if provided
      ...(assistantOverrides ? { assistantOverrides } : {})
    };

    const vapiRes = await fetch(`${VAPI_BASE}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${VAPI_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    // ensure we always have absolute URL (error earlier "Only absolute URLs are supported" came from missing base)
    const vjson = await vapiRes.json();

    if (!vapiRes.ok) {
      console.error("Vapi API error:", vjson);
      // return the provider's details in 'details' for debugging in dev only
      return res.status(500).json({ error: "Vapi call failed", details: vjson });
    }

    // Extract assistant text (concise)
    const assistantText = extractAssistantText(vjson);

    // Respond with vapi's raw body and a convenience field 'assistantText'
    return res.json({
      ok: true,
      vapi: vjson,
      assistantText
    });
  } catch (err) {
    console.error("start-vapi-chat error", err);
    return res.status(500).json({ error: String(err) });
  }
});

module.exports = router;
