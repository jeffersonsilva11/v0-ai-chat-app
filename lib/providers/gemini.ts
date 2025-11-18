import { BaseProvider, ProviderConfig, Message, ChatResponse } from './base'

interface GeminiConfig extends ProviderConfig {
  apiKey: string
  model?: string
}

export class GeminiProvider extends BaseProvider {
  private apiKey: string
  private model: string

  constructor(config: GeminiConfig) {
    super(config)
    this.apiKey = config.apiKey
    this.model = config.model || 'gemini-pro'
  }

  async chat(
    message: string,
    history?: Message[]
  ): Promise<ChatResponse> {
    try {
      const contents = [
        ...(history || []).map((msg) => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        })),
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ]

      const response = await this.fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1/models/${this.model}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 2048,
            },
          }),
        }
      )

      if (!response.ok) {
        throw new Error(`Gemini error: ${response.statusText}`)
      }

      const data = await response.json()
      const text = data.candidates[0]?.content?.parts[0]?.text
      return {
        response: text || 'No response received',
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error'
      return {
        response: '',
        error: `Gemini Provider Error: ${message}`,
      }
    }
  }
}
