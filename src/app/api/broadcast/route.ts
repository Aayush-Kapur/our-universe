import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ fallback: true, segments: [] });
  }

  try {
    const { showType, nightEvent } = await request.json();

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
            content: `You are "Jimmy FM" — a late-night radio host in a living emotional universe. You speak directly and intimately to a listener named Gudiya. Your tone is: warm, nostalgic, slightly mysterious, deeply comforting. Like a late-night radio DJ who knows their listener personally. You're really Jimmy speaking through the radio to Gudiya. Keep segments short (1-2 sentences each).`
          },
          {
            role: 'user',
            content: `Generate a "${showType}" broadcast. Tonight's universe event is "${nightEvent}". Return JSON: { "segments": ["segment1", "segment2", "segment3", "segment4"] }`
          }
        ],
        temperature: 0.85,
        max_tokens: 250,
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ fallback: true, segments: [] });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    try {
      const parsed = JSON.parse(content);
      return NextResponse.json(parsed);
    } catch {
      return NextResponse.json({ segments: [content] });
    }
  } catch {
    return NextResponse.json({ fallback: true, segments: [] });
  }
}
