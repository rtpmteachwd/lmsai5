import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

let zaiInstance: any = null;

async function getZAIInstance() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Text input is required' },
        { status: 400 }
      );
    }

    const zai = await getZAIInstance();

    const systemPrompt = `You are a helpful communication assistant for students with speech difficulties. 
Your task is to suggest 4-6 different ways to complete or improve the user's message.
Provide varied suggestions including:
1. A direct completion of their message
2. A more formal version
3. A more casual/friendly version
4. A version with additional helpful details
5. A question format if appropriate
6. A grateful/appreciative version if appropriate

Keep suggestions natural, appropriate for educational settings, and helpful for students with speech impairments.
Return suggestions in JSON format with "text" and "context" fields.`;

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: `User's incomplete message: "${text}"\n\nGenerate 4-6 suggestions for completing or improving this message. Return as JSON array with "text" and "context" fields. Example: [{"text": "suggestion here", "context": "type"}]`,
        },
      ],
      thinking: { type: 'disabled' },
    });

    let responseText = completion.choices[0]?.message?.content || '';

    // Try to extract JSON from the response
    let suggestions: Array<{ text: string; context: string }> = [];
    
    try {
      // Try to parse directly
      suggestions = JSON.parse(responseText);
    } catch (e) {
      // If direct parse fails, try to extract JSON from markdown code blocks
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          suggestions = JSON.parse(jsonMatch[0]);
        } catch (e2) {
          // If still fails, create fallback suggestions based on the text
          suggestions = [
            { text: text, context: 'Original' },
            { text: `${text} Please let me know if you need anything else.`, context: 'Complete' },
            { text: `Thank you. ${text}`, context: 'Polite' },
          ];
        }
      } else {
        // Final fallback
        suggestions = [
          { text: text, context: 'Original' },
          { text: `${text} Please let me know if you need anything else.`, context: 'Complete' },
          { text: `Thank you. ${text}`, context: 'Polite' },
        ];
      }
    }

    return NextResponse.json({
      success: true,
      suggestions: suggestions,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('LLM prediction error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate suggestions' 
      },
      { status: 500 }
    );
  }
}
