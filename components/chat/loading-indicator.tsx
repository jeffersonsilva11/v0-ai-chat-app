'use client'

export function LoadingIndicator() {
  return (
    <div className="flex items-center gap-2 p-3 bg-secondary text-secondary-foreground rounded-lg rounded-bl-none max-w-xs">
      <div className="flex gap-1">
        <span className="w-2 h-2 rounded-full bg-current animate-bounce" />
        <span className="w-2 h-2 rounded-full bg-current animate-bounce delay-100" />
        <span className="w-2 h-2 rounded-full bg-current animate-bounce delay-200" />
      </div>
      <span className="text-sm">Thinking...</span>
    </div>
  )
}
