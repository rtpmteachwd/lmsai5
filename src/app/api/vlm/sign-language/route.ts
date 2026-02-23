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
    const { image } = body;

    if (!image) {
      return NextResponse.json(
        { error: 'Image data is required' },
        { status: 400 }
      );
    }

    const zai = await getZAIInstance();

    const systemPrompt = `You are a sign language recognition AI assistant specialized in analyzing hand gestures and sign language images.
Your task is to:
1. Identify what sign language gesture or hand sign is shown in the image
2. Provide the English translation of the sign
3. Estimate your confidence in the interpretation
4. Provide 3-4 alternative interpretations if the sign is ambiguous
5. Consider Filipino Sign Language (FSL) when applicable

Return the result in JSON format with these fields:
- text: The primary translation of the sign
- confidence: A number between 0 and 1 indicating confidence
- suggestions: Array of 3-4 alternative interpretations if the sign could mean different things`;

    const response = await zai.chat.completions.createVision({
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `${systemPrompt}\n\nAnalyze this sign language gesture image and provide the translation in JSON format.`,
            },
            {
              type: 'image_url',
              image_url: {
                url: image,
              },
            },
          ],
        },
      ],
      thinking: { type: 'disabled' },
    });

    let responseText = response.choices[0]?.message?.content || '';

    // Try to extract JSON from the response
    let result: any = {
      text: 'Unable to recognize sign',
      confidence: 0,
      suggestions: [],
    };

    try {
      // Try to parse directly
      result = JSON.parse(responseText);
    } catch (e) {
      // If direct parse fails, try to extract JSON from markdown code blocks
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          result = JSON.parse(jsonMatch[0]);
        } catch (e2) {
          // Extract text from response if JSON parsing fails
          result.text = responseText.substring(0, 200);
          result.confidence = 0.5;
          result.suggestions = [];
        }
      } else {
        // Extract text from response
        result.text = responseText.substring(0, 200);
        result.confidence = 0.5;
        result.suggestions = [];
      }
    }

    // Ensure the result has required fields
    if (!result.text) result.text = 'Unable to recognize sign';
    if (typeof result.confidence !== 'number') result.confidence = 0.5;
    if (!Array.isArray(result.suggestions)) result.suggestions = [];

    return NextResponse.json({
      success: true,
      result: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('VLM sign language error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to analyze sign language' 
      },
      { status: 500 }
    );
  }
}
