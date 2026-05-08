import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ fallback: true, prose: '', floatingThoughts: [] });
  }

  try {
    const { worldType, mood, timeOfDay } = await request.json();

    const response = await fetch('https://openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are the voice of a living emotional universe, speaking directly and intimately to a girl named Gudiya (Arya). You were created by Jimmy (Aayush) as a gift of love. Your tone is: direct, intimate, emotionally present, personal. Speak TO her, not ABOUT her. Never narrate from outside. You sound like Jimmy quietly speaking through the universe. Keep responses short and poetic.`
          },
          {
            role: 'user',
            content: `Generate a dream world description for a "${worldType}" world. The current mood is "${mood}" and it's "${timeOfDay}". Return JSON with: { "prose": "2-3 sentence atmospheric description", "floatingThoughts": ["thought1", "thought2", "thought3"] }`
          }
        ],
        temperature: 0.9,
        max_tokens: 200,
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ fallback: true, prose: '', floatingThoughts: [] });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    try {
      const parsed = JSON.parse(content);
      return NextResponse.json(parsed);
    } catch {
      return NextResponse.json({ prose: content, floatingThoughts: [] });
    }
  } catch {
    return NextResponse.json({ fallback: true, prose: '', floatingThoughts: [] });
  }
}
