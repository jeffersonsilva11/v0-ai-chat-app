import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  type: 'text' | 'image' | 'audio'
  image?: string
  timestamp: number
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}

export interface BrandingConfig {
  companyName: string
  logoUrl?: string
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  textColor: string
}

export interface AIProviderConfig {
  provider: 'n8n' | 'openai' | 'gemini' | 'grok'
  n8nWebhook?: string
  openaiApiKey?: string
  openaiModel?: string
  geminiApiKey?: string
  geminiModel?: string
  grokApiKey?: string
  grokModel?: string
  headers?: Record<string, string>
  timeout?: number
}

interface ChatStore {
  conversations: Conversation[]
  currentConversationId: string | null
  branding: BrandingConfig
  aiConfig: AIProviderConfig
  darkMode: boolean

  createConversation: () => void
  deleteConversation: (id: string) => void
  clearAllConversations: () => void
  setCurrentConversation: (id: string) => void
  addMessage: (message: Message) => void
  updateBranding: (branding: Partial<BrandingConfig>) => void
  updateAIConfig: (config: Partial<AIProviderConfig>) => void
  toggleDarkMode: () => void

  getCurrentConversation: () => Conversation | null
}

const defaultBranding: BrandingConfig = {
  companyName: 'AI Chat',
  primaryColor: '#7c3aed',
  secondaryColor: '#1f2937',
  backgroundColor: '#0f172a',
  textColor: '#f5f5f5',
}

const defaultAIConfig: AIProviderConfig = {
  provider: 'n8n',
  timeout: 30000,
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      conversations: [],
      currentConversationId: null,
      branding: defaultBranding,
      aiConfig: defaultAIConfig,
      darkMode: true,

      createConversation: () => {
        const newConversation: Conversation = {
          id: Date.now().toString(),
          title: 'New Conversation',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        set((state) => ({
          conversations: [newConversation, ...state.conversations],
          currentConversationId: newConversation.id,
        }))
      },

      deleteConversation: (id: string) => {
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
          currentConversationId:
            state.currentConversationId === id ? null : state.currentConversationId,
        }))
      },

      clearAllConversations: () => {
        set({
          conversations: [],
          currentConversationId: null,
        })
      },

      setCurrentConversation: (id: string) => {
        set({ currentConversationId: id })
      },

      addMessage: (message: Message) => {
        set((state) => {
          const conversations = state.conversations.map((c) => {
            if (c.id === state.currentConversationId) {
              const updatedConversation = {
                ...c,
                messages: [...c.messages, message],
                updatedAt: Date.now(),
              }
              if (c.messages.length === 0 && message.role === 'user') {
                updatedConversation.title = message.content.substring(0, 50)
              }
              return updatedConversation
            }
            return c
          })
          return { conversations }
        })
      },

      updateBranding: (branding: Partial<BrandingConfig>) => {
        set((state) => ({
          branding: { ...state.branding, ...branding },
        }))
      },

      updateAIConfig: (config: Partial<AIProviderConfig>) => {
        set((state) => ({
          aiConfig: { ...state.aiConfig, ...config },
        }))
      },

      toggleDarkMode: () => {
        set((state) => ({
          darkMode: !state.darkMode,
        }))
      },

      getCurrentConversation: () => {
        const { conversations, currentConversationId } = get()
        return conversations.find((c) => c.id === currentConversationId) || null
      },
    }),
    {
      name: 'chat-store',
      version: 1,
    }
  )
)
