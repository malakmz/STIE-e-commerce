"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, X } from "lucide-react"

interface ImageUrlEditorProps {
  urls: string[]
  onChange: (urls: string[]) => void
  placeholder?: string
}

export function ImageUrlEditor({ urls, onChange, placeholder = "Enter URL" }: ImageUrlEditorProps) {
  const [inputValue, setInputValue] = useState("")

  const addUrl = () => {
    if (inputValue.trim() && !urls.includes(inputValue.trim())) {
      onChange([...urls, inputValue.trim()])
      setInputValue("")
    }
  }

  const removeUrl = (index: number) => {
    onChange(urls.filter((_, i) => i !== index))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addUrl()
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex space-x-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1"
        />
        <Button type="button" onClick={addUrl} size="sm" disabled={!inputValue.trim()}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {urls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {urls.map((url, index) => (
            <Badge key={index} variant="secondary" className="flex items-center gap-1 pr-1">
              <span className="max-w-48 truncate">{url}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 hover:bg-transparent"
                onClick={() => removeUrl(index)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}

      {urls.length === 0 && <p className="text-sm text-gray-500">No images added yet</p>}
    </div>
  )
}
