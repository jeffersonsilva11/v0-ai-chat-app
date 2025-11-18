import { BaseProvider, ProviderConfig, Message, ChatResponse } from './base'

interface N8NConfig extends ProviderConfig {
  webhookUrl: string
  headers?: Record<string, string>
}

export class N8NProvider extends BaseProvider {
  private webhookUrl: string
  private headers: Record<string, string>

  constructor(config: N8NConfig) {
    super(config)
    this.webhookUrl = config.webhookUrl
    this.headers = config.headers || {}
  }

  async chat(
    message: string,
    history?: Message[],
    imageData?: string
  ): Promise<ChatResponse> {
    try {
      const payload = {
        mensagem: message,
        tipo: imageData ? 'image' : 'text',
        arquivo: imageData,
        historico:
          history?.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })) || [],
        metadata: {
          conversaId: new Date().getTime().toString(),
          timestamp: new Date().toISOString(),
        },
      }

      const response = await this.fetchWithTimeout(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.headers,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`N8N error: ${response.statusText}`)
      }

      const data = await response.json()
      return {
        response: data.resposta || data.response || 'No response received',
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error'
      return {
        response: '',
        error: `N8N Provider Error: ${message}`,
      }
    }
  }
}
