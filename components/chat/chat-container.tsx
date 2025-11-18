'use client'

import { useEffect, useState } from 'react'
import { useChatStore } from '@/lib/store'
import { Sidebar } from './sidebar'
import { ChatArea } from './chat-area'
import { ChatInput } from './chat-input'
import { SettingsModal } from './settings-modal'

export function ChatContainer() {
  const [showSettings, setShowSettings] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { currentConversationId, createConversation } = useChatStore()

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  // Create initial conversation if none exists
  useEffect(() => {
    if (!currentConversationId && mounted) {
      createConversation()
    }
  }, [currentConversationId, mounted, createConversation])

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="space-y-3 text-center">
          <div className="flex justify-center gap-1">
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce delay-100" />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce delay-200" />
          </div>
          <p className="text-sm text-muted-foreground">Loading chat...</p>
        </div>
      </div>
    )
  }

  if (!currentConversationId) {
    return null
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar - hidden on mobile */}
      <div className="hidden md:flex">
        <Sidebar onSettingsClick={() => setShowSettings(true)} />
      </div>

      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <Sidebar isMobile onSettingsClick={() => setShowSettings(true)} />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <ChatArea />
        <ChatInput />
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  )
}
