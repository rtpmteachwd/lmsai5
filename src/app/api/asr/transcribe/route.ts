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
    const { audioData, format } = body;

    if (!audioData) {
      return NextResponse.json(
        { error: 'Audio data is required' },
        { status: 400 }
      );
    }

    const startTime = Date.now();
    const zai = await getZAIInstance();

    const response = await zai.audio.asr.create({
      file_base64: audioData,
    });

    const processingTime = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      transcription: response.text,
      wordCount: response.text ? response.text.split(/\s+/).length : 0,
      processingTime,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('ASR transcription error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to transcribe audio' 
      },
      { status: 500 }
    );
  }
}
