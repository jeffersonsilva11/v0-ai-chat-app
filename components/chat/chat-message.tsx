'use client'

import { useState } from 'react'
import { Message } from '@/lib/store'
import ReactMarkdown from 'react-markdown'
import { StreamingText } from './streaming-text'
import { Copy, Check } from 'lucide-react'

interface ChatMessageProps {
  message: Message
  isStreaming?: boolean
}

export function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const isUser = message.role === 'user'

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xl px-4 py-3 rounded-lg ${
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-none'
            : 'bg-secondary text-secondary-foreground rounded-bl-none'
        }`}
      >
        {message.type === 'image' && message.image && (
          <img
            src={message.image || "/placeholder.svg"}
            alt="Message image"
            className="rounded mb-2 max-w-sm max-h-64 object-cover"
          />
        )}

        {message.type === 'audio' && message.image && (
          <audio
            controls
            src={message.image}
            className="mb-2 w-full max-w-sm"
          />
        )}

        {message.type === 'text' && (
          <div className="prose prose-sm dark:prose-invert max-w-none text-sm">
            {isStreaming ? (
              <StreamingText content={message.content} speed={15} />
            ) : (
              <MarkdownRenderer content={message.content} />
            )}

            {!isStreaming && message.role === 'assistant' && (
              <button
                onClick={() => handleCopy(message.content, message.id)}
                className="ml-2 p-1 hover:bg-primary/20 rounded transition-colors inline-flex items-center gap-1"
                title="Copy message"
              >
                {copiedId === message.id ? (
                  <Check size={14} />
                ) : (
                  <Copy size={14} />
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function MarkdownRenderer({ content }: { content: string }) {
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null)

  return (
    <ReactMarkdown
      components={{
        p: ({ children }) => <p className="mb-2">{children}</p>,
        h1: ({ children }) => <h1 className="text-lg font-bold mb-2">{children}</h1>,
        h2: ({ children }) => <h2 className="text-base font-bold mb-2">{children}</h2>,
        h3: ({ children }) => <h3 className="text-sm font-bold mb-2">{children}</h3>,
        ul: ({ children }) => (
          <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>
        ),
        li: ({ children }) => <li>{children}</li>,
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:opacity-80 break-all"
          >
            {children}
          </a>
        ),
        code: ({ inline, className, children, ...props }: any) => {
          const match = /language-(\w+)/.exec(className || '')
          const id = `code-${Math.random()}`

          if (!inline && match) {
            return (
              <div className="relative my-2 rounded overflow-hidden bg-slate-900">
                <div className="flex items-center justify-between bg-slate-800 px-3 py-2 border-b border-slate-700">
                  <span className="text-xs font-mono text-slate-300">
                    {match[1]}
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        String(children).replace(/\n$/, '')
                      )
                      setCopiedCodeId(id)
                      setTimeout(() => setCopiedCodeId(null), 2000)
                    }}
                    className="p-1 hover:bg-slate-700 rounded transition-colors"
                  >
                    {copiedCodeId === id ? (
                      <Check size={14} className="text-green-400" />
                    ) : (
                      <Copy size={14} className="text-slate-300" />
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto p-3 text-sm font-mono text-slate-100 leading-relaxed">
                  <code>{String(children).replace(/\n$/, '')}</code>
                </pre>
              </div>
            )
          }

          return (
            <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">
              {children}
            </code>
          )
        },
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-primary pl-3 py-1 my-2 italic text-muted-foreground">
            {children}
          </blockquote>
        ),
        hr: () => <hr className="my-3 border-border" />,
        table: ({ children }) => (
          <div className="overflow-x-auto my-2">
            <table className="border-collapse border border-border">{children}</table>
          </div>
        ),
        thead: ({ children }) => (
          <thead className="bg-muted">{children}</thead>
        ),
        tbody: ({ children }) => <tbody>{children}</tbody>,
        tr: ({ children }) => <tr className="border border-border">{children}</tr>,
        td: ({ children }) => (
          <td className="border border-border px-2 py-1">{children}</td>
        ),
        th: ({ children }) => (
          <th className="border border-border px-2 py-1 text-left">{children}</th>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  )
}
