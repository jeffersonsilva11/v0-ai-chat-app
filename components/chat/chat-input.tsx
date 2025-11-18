'use client'

import { useRef, useState } from 'react'
import { useChatStore, type Message } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send, Paperclip, Mic, X } from 'lucide-react'
import { ImagePreview } from './image-preview'
import { AudioVisualizer } from './audio-visualizer'
import { ErrorMessage } from './error-message'
import { chatWithProvider } from '@/lib/providers'

export function ChatInput() {
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { addMessage, aiConfig, getCurrentConversation } = useChatStore()

  // Auto-expand textarea
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(
        textareaRef.current.scrollHeight,
        160
      ).toString() + 'px'
    }
  }

  const handleSendMessage = async () => {
    if (!message.trim() && !selectedImage) return
    if (isLoading || isRecording) return

    setError(null)
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message.trim() || (selectedImage ? '[Image sent]' : ''),
      type: selectedImage ? 'image' : 'text',
      image: selectedImage || undefined,
      timestamp: Date.now(),
    }

    addMessage(userMessage)
    setMessage('')
    setSelectedImage(null)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
    setIsLoading(true)

    try {
      // Validate AI config
      if (!aiConfig.provider) {
        throw new Error(
          'No AI provider configured. Please configure settings.'
        )
      }

      const conversation = getCurrentConversation()
      const history = conversation?.messages
        .slice(-10)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }))

      const result = await chatWithProvider(
        aiConfig,
        message.trim(),
        history,
        selectedImage || undefined
      )

      if (result.error) {
        throw new Error(result.error)
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.response,
        type: 'text',
        timestamp: Date.now(),
      }

      addMessage(assistantMessage)
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage =
        error instanceof Error ? error.message : 'An error occurred'
      setError(errorMessage)

      const errorChatMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${errorMessage}. Please check your settings and try again.`,
        type: 'text',
        timestamp: Date.now(),
      }
      addMessage(errorChatMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB')
      return
    }

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Only PNG, JPG, and WebP images are supported')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string)
      setError(null)
    }
    reader.readAsDataURL(file)
  }

  const startRecording = async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: 'audio/webm',
        })
        const reader = new FileReader()
        reader.onload = (e) => {
          const base64 = e.target?.result as string
          const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: '[Audio message]',
            type: 'audio',
            image: base64,
            timestamp: Date.now(),
          }
          addMessage(userMessage)
          setRecordingTime(0)
        }
        reader.readAsDataURL(audioBlob)
        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not access microphone'
      setError(message)
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="border-t border-border bg-card p-3 md:p-6">
      <div className="max-w-4xl mx-auto space-y-3">
        {/* Error Message */}
        {error && <ErrorMessage error={error} onDismiss={() => setError(null)} />}

        {/* Image Preview */}
        {selectedImage && (
          <div className="flex gap-2">
            <ImagePreview
              image={selectedImage}
              onRemove={() => setSelectedImage(null)}
            />
          </div>
        )}

        {/* Audio Visualizer */}
        {isRecording && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">
                Recording: {formatTime(recordingTime)}
              </p>
              <Button size="sm" variant="destructive" onClick={stopRecording}>
                Stop
              </Button>
            </div>
            <AudioVisualizer isRecording={isRecording} />
          </div>
        )}

        {/* Input Area */}
        <div className="flex gap-2 md:gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageUpload}
            className="hidden"
          />

          <div className="flex gap-1 md:gap-2">
            <Button
              size="icon"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading || isRecording}
              className="h-10 w-10"
              title="Attach image"
            >
              <Paperclip size={18} />
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={isRecording ? stopRecording : startRecording}
              className={`h-10 w-10 ${
                isRecording ? 'bg-destructive hover:bg-destructive/90' : ''
              }`}
              disabled={isLoading}
              title="Record audio"
            >
              <Mic size={18} />
            </Button>
          </div>

          <Textarea
            ref={textareaRef}
            value={message}
            onChange={handleTextareaChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.ctrlKey && !isRecording) {
                handleSendMessage()
                e.preventDefault()
              }
            }}
            placeholder="Type a message..."
            disabled={isLoading || isRecording}
            className="resize-none max-h-40 min-h-10"
            rows={1}
          />

          <Button
            size="icon"
            onClick={handleSendMessage}
            disabled={
              isLoading ||
              isRecording ||
              (!message.trim() && !selectedImage)
            }
            className="h-10 w-10 flex-shrink-0"
          >
            <Send size={18} />
          </Button>
        </div>

        {/* Character count */}
        {message && (
          <p className="text-xs text-muted-foreground text-right">
            {message.length} characters
          </p>
        )}
      </div>
    </div>
  )
}
