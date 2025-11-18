import { BaseProvider, ProviderConfig, Message, ChatResponse } from './base'

interface GrokConfig extends ProviderConfig {
  apiKey: string
}

export class GrokProvider extends BaseProvider {
  private apiKey: string

  constructor(config: GrokConfig) {
    super(config)
    this.apiKey = config.apiKey
  }

  async chat(
    message: string,
    history?: Message[]
  ): Promise<ChatResponse> {
    try {
      const messages: Array<{ role: string; content: string }> = [
        ...(history || []).map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
        { role: 'user', content: message },
      ]

      const response = await this.fetchWithTimeout(
        'https://api.x.ai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: 'grok-beta',
            messages,
            temperature: 0.7,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(`Grok error: ${response.statusText}`)
      }

      const data = await response.json()
      return {
        response: data.choices[0]?.message?.content || 'No response received',
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error'
      return {
        response: '',
        error: `Grok Provider Error: ${message}`,
      }
    }
  }
}
