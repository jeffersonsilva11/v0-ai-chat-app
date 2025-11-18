'use client'

import { useState, useRef } from 'react'
import { useChatStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { X, Upload } from 'lucide-react'

interface SettingsModalProps {
  onClose: () => void
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const { branding, aiConfig, updateBranding, updateAIConfig } = useChatStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [brandingForm, setBrandingForm] = useState({
    companyName: branding.companyName,
    primaryColor: branding.primaryColor,
    secondaryColor: branding.secondaryColor,
    backgroundColor: branding.backgroundColor,
    textColor: branding.textColor,
  })

  const [aiForm, setAiForm] = useState({
    provider: aiConfig.provider,
    n8nWebhook: aiConfig.n8nWebhook || '',
    n8nHeaders: JSON.stringify(aiConfig.headers || {}, null, 2),
    openaiApiKey: aiConfig.openaiApiKey || '',
    openaiModel: aiConfig.openaiModel || 'gpt-4',
    geminiApiKey: aiConfig.geminiApiKey || '',
    geminiModel: aiConfig.geminiModel || 'gemini-pro',
    grokApiKey: aiConfig.grokApiKey || '',
    timeout: aiConfig.timeout || 30000,
  })

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result as string
      updateBranding({ logoUrl: base64 })
    }
    reader.readAsDataURL(file)
  }

  const handleBrandingSave = () => {
    updateBranding({
      companyName: brandingForm.companyName,
      primaryColor: brandingForm.primaryColor,
      secondaryColor: brandingForm.secondaryColor,
      backgroundColor: brandingForm.backgroundColor,
      textColor: brandingForm.textColor,
    })
  }

  const handleAISave = () => {
    try {
      // Only parse headers if provider is N8N
      let headers = {}
      if (aiForm.provider === 'n8n' && aiForm.n8nHeaders.trim()) {
        headers = JSON.parse(aiForm.n8nHeaders)
      }

      updateAIConfig({
        provider: aiForm.provider as any,
        n8nWebhook: aiForm.n8nWebhook,
        headers,
        openaiApiKey: aiForm.openaiApiKey,
        openaiModel: aiForm.openaiModel,
        geminiApiKey: aiForm.geminiApiKey,
        geminiModel: aiForm.geminiModel,
        grokApiKey: aiForm.grokApiKey,
        timeout: aiForm.timeout,
      })
    } catch (error) {
      alert('Invalid JSON in headers')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">Settings</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-secondary rounded"
            >
              <X size={20} />
            </button>
          </div>

          <Tabs defaultValue="branding" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="branding">Branding</TabsTrigger>
              <TabsTrigger value="ai">AI Provider</TabsTrigger>
            </TabsList>

            {/* Branding Tab */}
            <TabsContent value="branding" className="space-y-6">
              {/* Logo Upload */}
              <div>
                <Label className="block mb-2">Company Logo</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <div className="flex gap-3">
                  {branding.logoUrl && (
                    <img
                      src={branding.logoUrl || "/placeholder.svg"}
                      alt="Logo"
                      className="w-16 h-16 rounded-lg object-cover border border-border"
                    />
                  )}
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-2"
                  >
                    <Upload size={16} />
                    Upload Logo
                  </Button>
                </div>
              </div>

              {/* Company Name */}
              <div>
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  value={brandingForm.companyName}
                  onChange={(e) =>
                    setBrandingForm({
                      ...brandingForm,
                      companyName: e.target.value,
                    })
                  }
                  placeholder="My AI Company"
                />
              </div>

              {/* Color Customization */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    key: 'primaryColor',
                    label: 'Primary Color',
                    description: 'Buttons, links, highlights',
                  },
                  {
                    key: 'secondaryColor',
                    label: 'Secondary Color',
                    description: 'Hover states, accents',
                  },
                  {
                    key: 'backgroundColor',
                    label: 'Background Color',
                    description: 'Main background',
                  },
                  {
                    key: 'textColor',
                    label: 'Text Color',
                    description: 'Primary text',
                  },
                ].map((color) => (
                  <div key={color.key}>
                    <Label>{color.label}</Label>
                    <p className="text-xs text-muted-foreground mb-2">
                      {color.description}
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={
                          brandingForm[
                            color.key as keyof typeof brandingForm
                          ]
                        }
                        onChange={(e) =>
                          setBrandingForm({
                            ...brandingForm,
                            [color.key]: e.target.value,
                          })
                        }
                        className="w-12 h-10 rounded cursor-pointer"
                      />
                      <Input
                        value={
                          brandingForm[
                            color.key as keyof typeof brandingForm
                          ]
                        }
                        onChange={(e) =>
                          setBrandingForm({
                            ...brandingForm,
                            [color.key]: e.target.value,
                          })
                        }
                        placeholder="#000000"
                        className="flex-1 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <Button onClick={handleBrandingSave} className="w-full">
                Save Branding
              </Button>
            </TabsContent>

            {/* AI Provider Tab */}
            <TabsContent value="ai" className="space-y-6">
              {/* Provider Selection */}
              <div>
                <Label htmlFor="provider">AI Provider</Label>
                <select
                  id="provider"
                  value={aiForm.provider}
                  onChange={(e) =>
                    setAiForm({ ...aiForm, provider: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground"
                >
                  <option value="n8n">N8N Webhook</option>
                  <option value="openai">OpenAI</option>
                  <option value="gemini">Google Gemini</option>
                  <option value="grok">Grok (xAI)</option>
                </select>
              </div>

              {/* N8N Configuration */}
              {aiForm.provider === 'n8n' && (
                <>
                  <div>
                    <Label htmlFor="n8nWebhook">Webhook URL</Label>
                    <Input
                      id="n8nWebhook"
                      type="url"
                      value={aiForm.n8nWebhook}
                      onChange={(e) =>
                        setAiForm({ ...aiForm, n8nWebhook: e.target.value })
                      }
                      placeholder="https://your-instance.com/webhook/chat"
                    />
                  </div>

                  <div>
                    <Label htmlFor="n8nHeaders">Custom Headers (JSON)</Label>
                    <textarea
                      id="n8nHeaders"
                      value={aiForm.n8nHeaders}
                      onChange={(e) =>
                        setAiForm({ ...aiForm, n8nHeaders: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm font-mono h-24"
                      placeholder='{"Authorization": "Bearer token"}'
                    />
                  </div>
                </>
              )}

              {/* OpenAI Configuration */}
              {aiForm.provider === 'openai' && (
                <>
                  <div>
                    <Label htmlFor="openaiApiKey">API Key</Label>
                    <Input
                      id="openaiApiKey"
                      type="password"
                      value={aiForm.openaiApiKey}
                      onChange={(e) =>
                        setAiForm({ ...aiForm, openaiApiKey: e.target.value })
                      }
                      placeholder="sk-..."
                    />
                  </div>

                  <div>
                    <Label htmlFor="openaiModel">Model</Label>
                    <Input
                      id="openaiModel"
                      value={aiForm.openaiModel}
                      onChange={(e) =>
                        setAiForm({ ...aiForm, openaiModel: e.target.value })
                      }
                      placeholder="gpt-4"
                    />
                  </div>
                </>
              )}

              {/* Gemini Configuration */}
              {aiForm.provider === 'gemini' && (
                <>
                  <div>
                    <Label htmlFor="geminiApiKey">API Key</Label>
                    <Input
                      id="geminiApiKey"
                      type="password"
                      value={aiForm.geminiApiKey}
                      onChange={(e) =>
                        setAiForm({ ...aiForm, geminiApiKey: e.target.value })
                      }
                      placeholder="AIzaSy..."
                    />
                  </div>

                  <div>
                    <Label htmlFor="geminiModel">Model</Label>
                    <Input
                      id="geminiModel"
                      value={aiForm.geminiModel}
                      onChange={(e) =>
                        setAiForm({ ...aiForm, geminiModel: e.target.value })
                      }
                      placeholder="gemini-pro"
                    />
                  </div>
                </>
              )}

              {/* Grok Configuration */}
              {aiForm.provider === 'grok' && (
                <div>
                  <Label htmlFor="grokApiKey">API Key</Label>
                  <Input
                    id="grokApiKey"
                    type="password"
                    value={aiForm.grokApiKey}
                    onChange={(e) =>
                      setAiForm({ ...aiForm, grokApiKey: e.target.value })
                    }
                    placeholder="xai-..."
                  />
                </div>
              )}

              {/* Timeout Setting */}
              <div>
                <Label htmlFor="timeout">Timeout (ms)</Label>
                <Input
                  id="timeout"
                  type="number"
                  value={aiForm.timeout}
                  onChange={(e) =>
                    setAiForm({
                      ...aiForm,
                      timeout: parseInt(e.target.value),
                    })
                  }
                  placeholder="30000"
                />
              </div>

              <Button onClick={handleAISave} className="w-full">
                Save AI Configuration
              </Button>
            </TabsContent>
          </Tabs>
        </div>
      </Card>
    </div>
  )
}
