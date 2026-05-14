// isme demo bhi hai aur openai se bhi connect krne ka code bhi hai
// baadme apne model + web scrape jod denge

const Question = require('../models/questionsModel');

// using bullmq for job queue (if needed later)
// const { Queue } = require('bullmq');
const { client: redis } = require('../config/redis');

// Creating a queue instance
// const interviewQueue = new Queue('interview-questions', redis);

const getDemoInterview = (role = 'Software Engineer', level = 'mid', duration = 30) => {
  return {
    interviewQuestions: [
      {
        question: 'Tell me about a time you faced a difficult technical problem and how you solved it.',
        type: 'behavioral',
        category: 'general',
        difficulty: 'medium',
        suggested_points: [
          'Context: what was the problem?',
          'Action: what steps did you take?',
          'Result: what was the outcome and impact?'
        ]
      },
      {
        question: 'Design a simple, highly available URL shortening service. Describe the main components and trade-offs.',
        type: 'system-design',
        category: 'architecture',
        difficulty: 'hard',
        suggested_points: [
          'API layer, storage choices (SQL/NoSQL), caching',
          'Scalability and partitioning strategy',
          'Data consistency and availability trade-offs'
        ]
      },
      {
        question: 'Write a function to detect if a linked list has a cycle. Explain complexity.',
        type: 'coding',
        category: 'algorithm',
        difficulty: 'easy',
        suggested_points: [
          'Use Floyd’s tortoise and hare algorithm',
          'O(n) time, O(1) space'
        ]
      }
    ],
    role,
    level,
    duration,
    tips: [
      'Speak clearly and structure answers using STAR (Situation, Task, Action, Result)',
      'When asked design questions, call out assumptions and constraints first',
      'For coding, discuss your approach before writing code'
    ],
    started_at: new Date().toISOString()
  };
};

function shuffleArray(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function enrichQuestionWithAI(questionText, context = {}) {
  if (!questionText) return [];

  const apiKey = process.env.OPENAI_ROUTER_KEY || process.env.OPENAI_API_KEY || process.env.OPENAI_KEY;
  if (!apiKey) return [];

  try {
    const OpenAI = require('openai');
    const clientOptions = { apiKey };
    if (process.env.OPENAI_ROUTER_KEY) {
      clientOptions.baseURL = 'https://openrouter.ai/api/v1';
    }
    const client = new OpenAI(clientOptions);

    const prompt = `Generate exactly 3 concise suggested answer points for this interview question.\n\nQuestion: ${questionText}\nRole: ${context.role || 'Software Engineer'}\nLevel: ${context.level || 'mid'}\nType: ${context.type || 'technical'}\n\nReturn ONLY valid JSON array of strings like ["point1","point2","point3"].`;

    const completion = await client.chat.completions.create({
      model: process.env.AI_MODEL || 'deepseek/deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 250,
    });

    const message = completion?.choices?.[0]?.message;
    const content = message?.content || '';
    const jsonStart = content.indexOf('[');
    const jsonEnd = content.lastIndexOf(']');
    if (jsonStart === -1 || jsonEnd === -1 || jsonEnd <= jsonStart) return [];

    const parsed = JSON.parse(content.slice(jsonStart, jsonEnd + 1));
    if (!Array.isArray(parsed)) return [];
    return parsed.map((p) => String(p).trim()).filter(Boolean).slice(0, 3);
  } catch (err) {
    console.warn('Failed to enrich question with AI', err?.message || err);
    return [];
  }
}

function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}




function cleanInterviewResponse(rawContent) {
  if (!rawContent) return null;

  // Remove markdown fences
  let clean = rawContent.replace(/```(json)?/g, '').trim();

  let parsed = null;
  try {
    parsed = JSON.parse(clean);

    if (parsed && parsed.interviewQuestions && Array.isArray(parsed.interviewQuestions)) {
      parsed.interviewQuestions = parsed.interviewQuestions.map(q => {
        if (!q.category) {
          if (q.type === 'behavioral') q.category = 'general';
          else if (q.type === 'coding') q.category = 'algorithm';
          else if (q.type === 'system-design') q.category = 'architecture';
          else q.category = 'general';
        }

        // Trim strings just in case
        q.question = q.question?.trim();
        q.type = q.type?.trim();
        q.difficulty = q.difficulty?.trim();
        if (q.suggested_points && Array.isArray(q.suggested_points)) {
          q.suggested_points = q.suggested_points.map(p => p.trim());
        }

        return q;
      });
    }
  } catch (e) {
    console.warn('Failed to parse AI output, returning raw', e);
    parsed = null;
  }

  return parsed;
}

// to save generated questions to DB
async function saveInterviewQuestions(parsedQuestions, meta = {}) {
  if (!parsedQuestions || !parsedQuestions.interviewQuestions) return;

  const questionsToSave = parsedQuestions.interviewQuestions.map(q => ({
    question: q.question,
    type: q.type,
    category: q.category || 'general',
    difficulty: q.difficulty || 'medium',
    suggested_points: q.suggested_points || [],
    role: meta.role || 'Software Engineer',
    level: meta.level || 'mid',
    duration: meta.duration || 30,
    created_at: new Date()
  }));

  try {
    const inserted = await Question.insertMany(questionsToSave);
    console.log(`Saved ${inserted.length} interview questions to DB`);
    return inserted;
  } catch (err) {
    console.error('Error saving questions to DB', err);
    return null;
  }
}


async function analyzeInterview(req, res) {
  try {
    // Accept both interview-style params and the job-based fields from the Next route
    const body = req.body || {};
    const role = body.role || body.jobPosition || 'Software Engineer';
    const level = body.level || 'mid';
    const transcript = body.transcript;
    const jobPosition = body.jobPosition || role;
    const jobDescription = body.jobDescription || body.description || '';
    const duration = body.duration || '30';
    const type = body.type || 'technical';
    const requestedCount = Number(body.questionCount);
    const targetQuestionCount = Number.isFinite(requestedCount)
      ? Math.min(15, Math.max(5, Math.floor(requestedCount)))
      : 15;

    // 0) Prefer admin-added custom questions from DB for direct practice flow.
    // This makes newly added admin questions immediately usable in interviews.
    try {
      const normalizedLevel = String(level || 'mid').toLowerCase();
      const normalizedType = String(type || '').toLowerCase() === 'hr' ? 'behavioral' : String(type || '').toLowerCase();
      const targetRole = String(jobPosition || role || '').trim();
      const questionLimit = targetQuestionCount;

      if (targetRole) {
        const roleRegex = new RegExp(`^${escapeRegex(targetRole)}$`, 'i');
        const baseFilter = {
          role: roleRegex,
          level: normalizedLevel,
        };

        let dbQuestions = await Question.find(
          normalizedType ? { ...baseFilter, type: normalizedType } : baseFilter
        )
          .sort({ createdAt: -1 })
          .limit(100)
          .lean();

        // Relax type filter if nothing matched so role+level admin questions are still usable.
        if ((!dbQuestions || dbQuestions.length === 0) && normalizedType) {
          dbQuestions = await Question.find(baseFilter)
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();
        }

        if (dbQuestions && dbQuestions.length > 0) {
          const selected = shuffleArray(dbQuestions).slice(0, questionLimit);

          const enriched = await Promise.all(
            selected.map(async (q) => {
              let suggested = Array.isArray(q.suggested_points) ? q.suggested_points.filter(Boolean) : [];
              if (suggested.length === 0) {
                suggested = await enrichQuestionWithAI(q.question, {
                  role: q.role || targetRole,
                  level: q.level || normalizedLevel,
                  type: q.type || normalizedType,
                });
                if (suggested.length > 0) {
                  try {
                    await Question.updateOne({ _id: q._id }, { $set: { suggested_points: suggested } });
                  } catch (saveErr) {
                    console.warn('Could not persist AI suggested_points for admin question', saveErr?.message || saveErr);
                  }
                }
              }

              return {
                question: q.question,
                type: q.type || normalizedType || 'technical',
                category: q.category || 'general',
                difficulty: q.difficulty || 'medium',
                suggested_points: suggested,
              };
            })
          );

          const parsed = {
            interviewQuestions: enriched,
          };

          return res.json({
            ok: true,
            data: {
              model: 'admin-db',
              parsed,
              role: targetRole,
              level: normalizedLevel,
              duration,
              source: 'custom-questions',
            },
          });
        }
      }
    } catch (dbErr) {
      console.warn('analyzeInterview: admin DB question lookup failed, continuing to AI flow', dbErr);
    }

    // --- REDIS CACHE: use a stable key derived from the request inputs ---
    const cacheKey = `aiInterview:${jobPosition || ''}::${jobDescription || ''}::${level || ''}::${duration || ''}::${type || ''}::${targetQuestionCount}`;
    const CACHE_TTL = 15 * 60; // 15 minutes in seconds

    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        console.log('analyzeInterview: cache hit', cacheKey);
        const parsed = JSON.parse(cached);
        return res.json({ ok: true, data: parsed });
      }
    } catch (redisErr) {
      console.warn('analyzeInterview: redis get failed', redisErr);
      // proceed without cache
    }


    try {
      const LIMIT = 6;
      const WINDOW = 5 * 60; // seconds
      const clientId = (req.user && req.user.id) ? `user:${req.user.id}` : `ip:${req.ip || req.headers['x-forwarded-for'] || 'unknown'}`;
      const limiterKey = `rate:aiInterview:${clientId}`;

      const current = await redis.incr(limiterKey);
      if (current === 1) {
        // first request - set expiry
        try { await redis.expire(limiterKey, WINDOW); } catch (e) { /* ignore */ }
      }

      if (current > LIMIT) {
        // Over limit
        return res.status(429).json({ ok: false, error: 'wait for sometime before generating another set of questions' });
      }
    } catch (rateErr) {
      console.warn('analyzeInterview: rate limiter failed', rateErr);
      // If rate limiter fails, we don't block the request; continue
    }

    console.log(body);
    console.log(process.env.OPENAI_ROUTER_KEY)

    const FINAL_PROMPT = `You are an expert technical interviewer.

Generate a list of structured interview questions in **strict JSON format only**.
Do not include explanations, markdown, or code fences.

Inputs:
- Role: ${jobPosition}
- Level: ${level}
- Job Description: ${jobDescription}
- Interview Type: ${type} (technical, HR, behavioral, coding, system-design)
- Duration: ${duration}
- Number of Questions Required: exactly ${targetQuestionCount}

Output Format:
{
  "interviewQuestions": [
    {
      "question": "string",
      "type": "technical | behavioral | coding | system-design",
      "category": "string (optional, e.g. redis, docker, hr)",
      "difficulty": "easy | medium | hard",
      "suggested_points": ["point1", "point2", "point3"]
    }
  ]
}

Guidelines:
- Match difficulty and number of questions to interview duration.
- Cover both technical depth and behavioral aspects if applicable.
- Use "suggested_points" to highlight what a good answer should cover.
- Return exactly ${targetQuestionCount} items inside "interviewQuestions".
- Keep JSON strictly parseable with no extra text outside the JSON.
`

    // abhi ye useful hain, par naya wala prompt for vapi ai (json format)
    // const FINAL_PROMPT = `You are an expert technical interviewer.

    // Based on the following inputs, generate a well-structured list of high-quality interview questions:
    // Job Title: ${jobPosition}
    // Job Description: ${jobDescription}
    // Interview Duration: ${duration}
    // Interview Type: ${type}

    // Your task:
    // Analyze the job description to identify key responsibilities, required skills, and expected experience.
    // Generate a list of interview questions depending on interview duration.
    // Adjust the number and depth of questions to match the interview duration.
    // Ensure the questions match the tone and structure of a real-life ${type} interview.
    // Format your response in JSON with an array named "interviewQuestions", each item containing { question, type }.
    // The goal is to create a structured, relevant, and time-optimized interview plan for a ${jobPosition} role.`;

    
    const OpenAI = require('openai');
    const apiKey = process.env.OPENAI_ROUTER_KEY || process.env.OPENAI_API_KEY || process.env.OPENAI_KEY;

    if (apiKey) {
      try {
        const clientOptions = { apiKey };
        // If using OpenRouter, set the baseURL
        if (process.env.OPENAI_ROUTER_KEY) {
          clientOptions.baseURL = 'https://openrouter.ai/api/v1';
        }

        const client = new OpenAI(clientOptions);

        const completion = await client.chat.completions.create({
          model: process.env.AI_MODEL || 'deepseek/deepseek-chat',
          messages: [
            { role: 'user', content: FINAL_PROMPT }
          ],
          // optional: adjust max tokens / temperature via env
          temperature: Number(process.env.AI_TEMPERATURE || 0.2),
          max_tokens: Number(process.env.AI_MAX_TOKENS || 1200)
        });

        // OpenRouter/OpenAI returns choices with message.content (or message)
        const message = completion && completion.choices && completion.choices[0] && (completion.choices[0].message || completion.choices[0]);
        const content = message && (message.content || message.text || message);

        const cleanParsed = cleanInterviewResponse(content) 
        // || { interviewQuestions: getDemoInterview(role, level, duration).interviewQuestions };

        const normalizedParsed = {
          interviewQuestions: shuffleArray(
            Array.isArray(cleanParsed?.interviewQuestions) ? cleanParsed.interviewQuestions : []
          ).slice(0, targetQuestionCount),
        };

        // === If parsing failed, fallback to demo ===
        if (!cleanParsed || normalizedParsed.interviewQuestions.length === 0) {
          const demo = getDemoInterview(role, level, duration);
          const wrapped = { interviewQuestions: demo.interviewQuestions };

          await saveInterviewQuestions(wrapped, { role, level, duration });

          if (transcript) {
            demo.user_transcript = transcript;
            demo.evaluation = {
              clarity: 78,
              structure: 72,
              technical_depth: 70,
              overall: 73,
            };
          }

          return res.json({ ok: true, data: demo });
        }

        // response is sent first regrdless of db saving ===
        const response = {
          model: completion.model || process.env.AI_MODEL || 'unknown',
          raw: content,
          parsed: normalizedParsed,
        };

        // cache the successful parsed response
        try {
          await redis.set(cacheKey, JSON.stringify(response), { EX: CACHE_TTL });
        } catch (redisErr) {
          console.warn('analyzeInterview: redis set failed', redisErr);
        }

        if (transcript) {
          response.user_transcript = transcript;
          response.evaluation = {
            clarity: 78,
            structure: 72,
            technical_depth: 70,
            overall: 73,
          };
        }

        // Save in background
        saveInterviewQuestions(normalizedParsed, { role, level, duration }).catch(
          (err) => console.error('DB save failed:', err)
        );

        return res.json({ ok: true, data: response });
      } catch (modelErr) {
        console.error('Model call error:', modelErr);
        // falls through to demo
      }
    }
      // === Try HF local proxy (fallback) before Gemini ===
      try {
        // Call local HuggingFace/GLM service which expects { company, title }
        const hfUrl = process.env.HF_LOCAL_URL || 'http://localhost:5000/api/generate-questions-hf';
        const hfBody = { company: jobDescription || jobPosition || 'unknown', title: jobPosition || 'Unknown' };
        const hfRes = await fetch(hfUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(hfBody)
        });

        if (hfRes && hfRes.ok) {
          const hfJson = await hfRes.json();
          // expected hfJson.data.interviewQuestions
          if (hfJson && hfJson.data && Array.isArray(hfJson.data.interviewQuestions)) {
            const cleanParsed = {
              interviewQuestions: shuffleArray(
                Array.isArray(hfJson.data.interviewQuestions) ? hfJson.data.interviewQuestions : []
              ).slice(0, targetQuestionCount),
            };
            const response = {
              model: hfJson.model || 'hf-local',
              raw: hfJson,
              parsed: cleanParsed,
            };

            // cache the HF response
            try {
              await redis.set(cacheKey, JSON.stringify(response), { EX: CACHE_TTL });
            } catch (redisErr) {
              console.warn('analyzeInterview: redis set failed (hf)', redisErr);
            }

            if (transcript) {
              response.user_transcript = transcript;
              response.evaluation = { clarity: 78, structure: 72, technical_depth: 70, overall: 73 };
            }

            // save questions in background
            saveInterviewQuestions(cleanParsed, { role, level, duration }).catch(err => console.error('DB save failed:', err));

            return res.json({ ok: true, data: response });
          }
        } else {
          // non-ok hf response, log for debugging
          const text = await hfRes.text().catch(() => '');
          console.warn('HF local service returned non-OK', hfRes && hfRes.status, text);
        }
      } catch (hfErr) {
        console.warn('HF local service call failed, falling back to Gemini', hfErr);
      }

      // === Try Gemini if openrouter fails ===
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        // let geminiModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash-latest';
        // // if (!geminiModel.startsWith('models/')) geminiModel = `models/${geminiModel}`;

        // // const url = `https://generativelanguage.googleapis.com/v1beta2/${geminiModel}:generateText?key=${geminiKey}`;

        // // const gemRes = await fetch(url, {
        // //   method: 'POST',
        // //   headers: { 'Content-Type': 'application/json' },
        // //   body: JSON.stringify({
        // //     prompt: { text: FINAL_PROMPT },
        // //     temperature: Number(process.env.AI_TEMPERATURE || 0.2),
        // //     maxOutputTokens: Number(process.env.AI_MAX_TOKENS || 1200)
        // //   })
        // // });

        // const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiKey}`;
        let geminiModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
      
      // Ensure we don't double-add 'models/' prefix if user env var has it
      // The API endpoint expects: .../v1beta/models/{modelId}:generateContent
      const modelId = geminiModel.replace(/^models\//, ''); 

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${geminiKey}`;

    
    const payload = {
      contents: [{
        parts: [{
          text: FINAL_PROMPT
        }]
      }],
      
      generationConfig: {
        responseMimeType: "application/json",
        temperature: Number(process.env.AI_TEMPERATURE || 0.2),
        maxOutputTokens: Number(process.env.AI_MAX_TOKENS || 2048) }
    };

    const gemRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

        if (!gemRes.ok) {
          const text = await gemRes.text().catch(() => '');
          console.error('Gemini API error', gemRes.status, text);
          throw new Error('Gemini API failed');
        }

        const gemJson = await gemRes.json();
        const jsonText = gemJson.candidates[0].content.parts[0].text;
        const interviewData = JSON.parse(jsonText);

            const cleanParsed = {
              ...interviewData,
              interviewQuestions: shuffleArray(
                Array.isArray(interviewData?.interviewQuestions) ? interviewData.interviewQuestions : []
              ).slice(0, targetQuestionCount),
            };
        if (cleanParsed) {
          const response = {
            model: process.env.GEMINI_MODEL || geminiModel,
            raw: content,
            parsed: cleanParsed,
          };

          // cache gemini parsed response
          try {
            await redis.set(cacheKey, JSON.stringify(response), { EX: CACHE_TTL });
          } catch (redisErr) {
            console.warn('analyzeInterview: redis set failed', redisErr);
          }

          if (transcript) {
            response.user_transcript = transcript;
            response.evaluation = {
              clarity: 78,
              structure: 72,
              technical_depth: 70,
              overall: 73,
            };
          }

          // Save in background
          saveInterviewQuestions(cleanParsed, { role, level, duration }).catch(
            (err) => console.error('DB save failed:', err)
          );

          return res.json({ ok: true, data: response });
        }
      } catch (gemErr) {
        console.error('Gemini call error:', gemErr);
      }
    }

    
    const demo = getDemoInterview(role, level, duration);
    
    

    if (transcript) {
      demo.user_transcript = transcript;
      demo.evaluation = {
        clarity: 78,
        structure: 72,
        technical_depth: 70,
        overall: 73,
      };
    }

    return res.json({ ok: true, data: demo });
  } catch (err) {
    console.error('analyzeInterview error:', err);
    return res
      .status(500)
      .json({ ok: false, error: 'Internal server error' });
  }
}
module.exports = {
  analyzeInterview
};
