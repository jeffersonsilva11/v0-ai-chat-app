'use client'

import { useState } from 'react'
import { useChatStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, Settings, Trash2, Menu, X } from 'lucide-react'
import { ConversationManager } from './conversation-manager'

interface SidebarProps {
  onSettingsClick: () => void
  isMobile?: boolean
}

export function Sidebar({ onSettingsClick, isMobile = false }: SidebarProps) {
  const {
    conversations,
    currentConversationId,
    createConversation,
    clearAllConversations,
    setCurrentConversation,
    branding,
  } = useChatStore()

  const [isOpen, setIsOpen] = useState(!isMobile)

  if (isMobile && !isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-secondary hover:bg-secondary/80"
      >
        <Menu size={20} />
      </button>
    )
  }

  return (
    <>
      {isMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setIsOpen(false)}
        />
      )}
      <div
        className={`${
          isMobile ? 'fixed left-0 top-0 h-full z-40' : ''
        } w-64 bg-card border-r border-border flex flex-col transition-all duration-200`}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            {branding.logoUrl && (
              <img
                src={branding.logoUrl || "/placeholder.svg"}
                alt={branding.companyName}
                className="w-8 h-8 rounded-lg object-cover"
              />
            )}
            <span className="font-semibold truncate text-sm">
              {branding.companyName}
            </span>
          </div>
          {isMobile && (
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-secondary rounded"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* New Conversation Button */}
        <Button
          onClick={createConversation}
          className="m-4 w-[calc(100%-2rem)] gap-2"
          size="sm"
        >
          <Plus size={16} />
          New Chat
        </Button>

        {/* Conversation Manager */}
        <div className="flex-1 min-h-0">
          <ConversationManager
            onSelectConversation={(id) => {
              setCurrentConversation(id)
              if (isMobile) setIsOpen(false)
            }}
            currentConversationId={currentConversationId}
          />
        </div>

        {/* Footer */}
        <div className="border-t border-border p-3 space-y-2">
          <Button
            onClick={onSettingsClick}
            variant="outline"
            className="w-full gap-2 justify-start"
            size="sm"
          >
            <Settings size={16} />
            Settings
          </Button>
          {conversations.length > 0 && (
            <Button
              onClick={clearAllConversations}
              variant="outline"
              className="w-full text-destructive hover:text-destructive"
              size="sm"
            >
              Clear All
            </Button>
          )}
        </div>
      </div>
    </>
  )
}
