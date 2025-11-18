import { NextRequest, NextResponse } from 'next/server'
import { chatWithProvider } from '@/lib/providers'
import { AIProviderConfig } from '@/lib/store'

export async function POST(request: NextRequest) {
  try {
    const { message, config } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    if (!config || !config.provider) {
      return NextResponse.json(
        { error: 'Provider configuration is required' },
        { status: 400 }
      )
    }

    const result = await chatWithProvider(config as AIProviderConfig, message)

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }

    return NextResponse.json({ response: result.response })
  } catch (error) {
    console.error('Chat API error:', error)
    const message =
      error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
