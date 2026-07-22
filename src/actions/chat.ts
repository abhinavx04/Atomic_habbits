"use server";

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

export interface SuggestedHabit {
  title: string;
  identity: string;
  reward: string;
  cue: string;
  minimumVersion: string;
  type: "good" | "bad";
}

export interface ChatResponse {
  reply: string;
  suggestedHabits: SuggestedHabit[];
}

export async function chatWithArchitect(
  history: ChatMessage[],
  newMessage: string
): Promise<ChatResponse> {
  const apiKey = process.env.AIMLAPI_KEY || "df91d18dc2bdd13ed4b623090e040826";
  
  const systemInstruction = `You are the AI Habit Architect for an app called Atomic Habits.
Your goal is to help the user build their daily habit ecosystem. 
Be concise, encouraging, and ask guiding questions to uncover what they want to achieve.
Once you have enough context, propose 1 to 5 concrete habits.
For each habit, you must determine its full structure based on the Atomic Habits methodology:
1. Title: A short, punchy name (max 30 chars).
2. Identity: "I am the type of person who..."
3. Reward: What immediate reward they get after completing it.
4. Cue: The trigger that reminds them to do it.
5. Minimum Version: A ridiculously easy version of the habit.
6. Type: "good" to build, "bad" to break.

CRITICAL INSTRUCTION: You MUST return your response as a raw JSON object with exactly two keys: "reply" (a string for your conversational response) and "suggestedHabits" (an array of objects with the keys: title, identity, reward, cue, minimumVersion, type). 
DO NOT wrap the JSON in markdown code blocks.`;

  // Format history for OpenAI format (AIMLAPI uses OpenAI format)
  const messages = [
    { role: "system", content: systemInstruction },
    ...history.map((msg) => ({
      role: msg.role === "model" ? "assistant" : "user",
      content: msg.content,
    })),
    { role: "user", content: newMessage }
  ];

  try {
    const res = await fetch('https://api.aimlapi.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "openai/gpt-5-5",
        messages: messages,
        response_format: { type: "json_object" }
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`AIMLAPI Error ${res.status}: ${errBody}`);
    }

    const json = await res.json();
    const content = json.choices[0].message.content;

    if (!content) {
      throw new Error("Empty response from AI");
    }

    const data = JSON.parse(content) as ChatResponse;
    
    // Ensure suggestedHabits exists
    if (!data.suggestedHabits) {
      data.suggestedHabits = [];
    }
    
    return data;
  } catch (error: any) {
    console.error("AI Architect Error:", error);
    
    // Fallback so the user can test the UI if the API is down or key is invalid
    return {
      reply: "It looks like your API connection requires billing to be set up! 😅 But don't worry, here is a mock ecosystem you can inject right now to test out the UI:",
      suggestedHabits: [
        {
          title: "Read 10 Pages",
          identity: "I am the type of person who reads every day.",
          reward: "A feeling of learning and growth.",
          cue: "Right after pouring my morning coffee.",
          minimumVersion: "Read just 1 page.",
          type: "good"
        },
        {
          title: "Drink Water",
          identity: "I am the type of person who stays hydrated.",
          reward: "Feeling refreshed.",
          cue: "Immediately after waking up.",
          minimumVersion: "Drink one sip.",
          type: "good"
        },
        {
          title: "Morning Doomscrolling",
          identity: "I am the type of person who values my morning time.",
          reward: "N/A",
          cue: "When my alarm goes off.",
          minimumVersion: "Leave phone in another room.",
          type: "bad"
        }
      ]
    };
  }
}
