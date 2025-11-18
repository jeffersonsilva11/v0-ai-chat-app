'use client'

import { useEffect, useRef, useState } from 'react'
import { useChatStore } from '@/lib/store'
import { ChatMessage } from './chat-message'
import { ScrollArea } from '@/components/ui/scroll-area'

export function ChatArea() {
  const conversation = useChatStore((state) =>
    state.getCurrentConversation()
  )
  const scrollRef = useRef<HTMLDivElement>(null)
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(
    null
  )

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      const { scrollHeight } = scrollRef.current
      scrollRef.current.scrollTop = scrollHeight
    }
  }, [conversation?.messages])

  // Auto-clear streaming state after delay
  useEffect(() => {
    if (streamingMessageId) {
      const timer = setTimeout(() => {
        setStreamingMessageId(null)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [streamingMessageId])

  return (
    <ScrollArea className="flex-1 bg-background">
      <div
        ref={scrollRef}
        className="p-4 md:p-6 space-y-4 max-w-4xl mx-auto w-full"
      >
        {!conversation?.messages || conversation.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <div className="mb-4 p-3 rounded-full bg-primary/10">
              <div className="text-4xl">💬</div>
            </div>
            <h2 className="text-2xl font-semibold mb-2">Start a Conversation</h2>
            <p className="text-muted-foreground max-w-sm">
              Send a message to begin chatting with AI. You can share text,
              images, and audio files.
            </p>
          </div>
        ) : (
          conversation.messages.map((message, index) => (
            <ChatMessage
              key={message.id}
              message={message}
              isStreaming={
                streamingMessageId === message.id && index === conversation.messages.length - 1
              }
            />
          ))
        )}
      </div>
    </ScrollArea>
  )
}
