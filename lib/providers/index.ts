import { N8NProvider } from './n8n'
import { OpenAIProvider } from './openai'
import { GeminiProvider } from './gemini'
import { GrokProvider } from './grok'
import { AIProviderConfig } from '@/lib/store'
import type { ChatResponse, Message } from './types'

export function createProvider(config: AIProviderConfig) {
  switch (config.provider) {
    case 'n8n':
      if (!config.n8nWebhook) throw new Error('N8N webhook URL is required')
      return new N8NProvider({
        webhookUrl: config.n8nWebhook,
        headers: config.headers,
        timeout: config.timeout,
      })

    case 'openai':
      if (!config.openaiApiKey) throw new Error('OpenAI API key is required')
      return new OpenAIProvider({
        apiKey: config.openaiApiKey,
        model: config.openaiModel,
        timeout: config.timeout,
      })

    case 'gemini':
      if (!config.geminiApiKey) throw new Error('Gemini API key is required')
      return new GeminiProvider({
        apiKey: config.geminiApiKey,
        model: config.geminiModel,
        timeout: config.timeout,
      })

    case 'grok':
      if (!config.grokApiKey) throw new Error('Grok API key is required')
      return new GrokProvider({
        apiKey: config.grokApiKey,
        timeout: config.timeout,
      })

    default:
      throw new Error(`Unknown provider: ${config.provider}`)
  }
}

export async function chatWithProvider(
  config: AIProviderConfig,
  message: string,
  history?: Message[],
  imageData?: string
): Promise<ChatResponse> {
  const provider = createProvider(config)
  return provider.chat(message, history, imageData)
}

export type { ChatResponse, Message }
