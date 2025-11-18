'use client'

import { useEffect, useState } from 'react'

interface StreamingTextProps {
  content: string
  speed?: number
}

export function StreamingText({ content, speed = 20 }: StreamingTextProps) {
  const [displayedText, setDisplayedText] = useState('')
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (displayedText.length >= content.length) {
      setIsComplete(true)
      return
    }

    const timer = setTimeout(() => {
      setDisplayedText((prev) => {
        const nextLength = Math.min(
          prev.length + Math.max(1, Math.floor(content.length / 50)),
          content.length
        )
        return content.substring(0, nextLength)
      })
    }, speed)

    return () => clearTimeout(timer)
  }, [displayedText, content, speed])

  return (
    <span>
      {displayedText}
      {!isComplete && (
        <span className="inline-block w-1 h-4 ml-1 bg-current animate-pulse" />
      )}
    </span>
  )
}
