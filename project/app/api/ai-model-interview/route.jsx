import OpenAI from 'openai';

export async function POST(req) {
  const { jobPosition, jobDescription, duration, type } = await req.json();

  const FINAL_PROMPT = `You are an expert technical interviewer.

Based on the following inputs, generate a well-structured list of high-quality interview questions:
Job Title: ${jobPosition}
Job Description: ${jobDescription}
Interview Duration: ${duration}
Interview Type: ${type}

✍️ Your task:
Analyze the job description to identify key responsibilities, required skills, and expected experience.
Generate a list of interview questions depending on interview duration.
Adjust the number and depth of questions to match the interview duration.
Ensure the questions match the tone and structure of a real-life ${type} interview.
🧩 Format your response in JSON format with an array of questions.

Example output format:
{
  "interviewQuestions": [
    { "question": "...", "type": "Technical" },
    { "question": "...", "type": "Behavioral" }
  ]
}

* The goal is to create a structured, relevant, and time-optimized interview plan for a ${jobPosition} role.`;

  try {
    const openai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENAI_ROUTER_KEY,
    });

    const completion = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-exp:free',
      messages: [
        {
          role: 'user',
          content: FINAL_PROMPT,
        },
      ],
    });

    const result = completion.choices?.[0]?.message || null;
    console.log(result);

    return new Response(
      JSON.stringify({ message: 'AI model interview generated successfully', result }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    console.log(err);
    return new Response(
      JSON.stringify({
        message: 'Error in AI model interview generation',
        error: err?.message || String(err),
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
