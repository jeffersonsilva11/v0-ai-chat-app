'use client'

import { X } from 'lucide-react'

interface ImagePreviewProps {
  image: string
  onRemove: () => void
}

export function ImagePreview({ image, onRemove }: ImagePreviewProps) {
  return (
    <div className="relative inline-block">
      <img
        src={image || "/placeholder.svg"}
        alt="Preview"
        className="max-w-xs max-h-48 rounded-lg object-cover border border-border"
      />
      <button
        onClick={onRemove}
        className="absolute top-2 right-2 p-1 bg-destructive rounded-lg hover:bg-destructive/90 transition-colors"
      >
        <X size={16} className="text-white" />
      </button>
    </div>
  )
}
