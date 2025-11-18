export interface ProviderConfig {
  timeout?: number
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatResponse {
  response: string
  error?: string
}

export abstract class BaseProvider {
  protected timeout: number

  constructor(config: ProviderConfig) {
    this.timeout = config.timeout || 30000
  }

  abstract chat(
    message: string,
    history?: Message[],
    imageData?: string
  ): Promise<ChatResponse>

  protected async fetchWithTimeout(
    url: string,
    options: RequestInit
  ): Promise<Response> {
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), this.timeout)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      })
      clearTimeout(id)
      return response
    } catch (error) {
      clearTimeout(id)
      throw error
    }
  }
}
