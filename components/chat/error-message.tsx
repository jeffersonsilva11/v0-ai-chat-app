'use client'

import { AlertCircle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ErrorMessageProps {
  error: string
  onDismiss?: () => void
}

export function ErrorMessage({ error, onDismiss }: ErrorMessageProps) {
  return (
    <div className="flex items-start gap-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
      <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-medium">Error</p>
        <p className="text-xs text-destructive/80">{error}</p>
      </div>
      {onDismiss && (
        <Button
          size="sm"
          variant="ghost"
          onClick={onDismiss}
          className="h-6 w-6 p-0"
        >
          <X size={16} />
        </Button>
      )}
    </div>
  )
}
