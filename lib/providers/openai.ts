import { BaseProvider, ProviderConfig, Message, ChatResponse } from './base'

interface OpenAIConfig extends ProviderConfig {
  apiKey: string
  model?: string
}

export class OpenAIProvider extends BaseProvider {
  private apiKey: string
  private model: string

  constructor(config: OpenAIConfig) {
    super(config)
    this.apiKey = config.apiKey
    this.model = config.model || 'gpt-4'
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
        'https://api.openai.com/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: this.model,
            messages,
            temperature: 0.7,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(`OpenAI error: ${response.statusText}`)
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
        error: `OpenAI Provider Error: ${message}`,
      }
    }
  }
}
