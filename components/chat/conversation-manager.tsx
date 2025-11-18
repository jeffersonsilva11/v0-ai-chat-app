'use client'

import { useState } from 'react'
import { useChatStore } from '@/lib/store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, Trash2, Archive } from 'lucide-react'

interface ConversationManagerProps {
  onSelectConversation: (id: string) => void
  currentConversationId: string | null
}

export function ConversationManager({
  onSelectConversation,
  currentConversationId,
}: ConversationManagerProps) {
  const { conversations, deleteConversation } = useChatStore()
  const [searchTerm, setSearchTerm] = useState('')

  // Group conversations by date
  const groupedConversations = conversations.reduce(
    (groups, conv) => {
      const date = new Date(conv.createdAt)
      const today = new Date()
      const yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)

      let key = 'Earlier'
      if (date.toDateString() === today.toDateString()) key = 'Today'
      else if (date.toDateString() === yesterday.toDateString())
        key = 'Yesterday'
      else if (date.getTime() > today.getTime() - 7 * 24 * 60 * 60 * 1000)
        key = 'Last 7 days'
      else if (date.getMonth() === today.getMonth()) key = 'This month'

      if (!groups[key]) groups[key] = []
      groups[key].push(conv)
      return groups
    },
    {} as Record<string, typeof conversations>
  )

  const filteredGroups = Object.entries(groupedConversations).reduce(
    (acc, [key, convs]) => {
      const filtered = convs.filter((conv) =>
        conv.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
      if (filtered.length > 0) {
        acc[key] = filtered
      }
      return acc
    },
    {} as Record<string, typeof conversations>
  )

  return (
    <div className="flex flex-col h-full">
      <div className="p-2">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-8"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-2 pb-2">
          {Object.entries(filteredGroups).length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              {conversations.length === 0
                ? 'No conversations yet'
                : 'No conversations match your search'}
            </p>
          ) : (
            Object.entries(filteredGroups).map(([dateGroup, convs]) => (
              <div key={dateGroup} className="mb-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase px-2 mb-2">
                  {dateGroup}
                </h3>
                <div className="space-y-1">
                  {convs.map((conv) => (
                    <div
                      key={conv.id}
                      className={`group flex items-center gap-2 p-2 rounded-lg transition-colors cursor-pointer ${
                        currentConversationId === conv.id
                          ? 'bg-primary/10'
                          : 'hover:bg-secondary'
                      }`}
                      onClick={() => onSelectConversation(conv.id)}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate font-medium">
                          {conv.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {conv.messages.length} messages
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteConversation(conv.id)
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 rounded transition-all"
                      >
                        <Trash2 size={14} className="text-destructive" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
