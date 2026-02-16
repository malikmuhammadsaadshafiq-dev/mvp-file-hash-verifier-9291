'use client'

import { useState, useRef } from 'react'
import { Upload, File, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileDropZoneProps {
  onFileSelect: (file: File) => void
  loading?: boolean
  currentFile?: File | null
  onClear?: () => void
}

export function FileDropZone({ onFileSelect, loading, currentFile, onClear }: FileDropZoneProps) {
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0])
    }
  }

  if (currentFile) {
    return (
      <div className="w-full p-16 rounded-8 border border-dashed border-border-strong bg-raised flex flex-col items-center justify-center gap-12">
        <div className="flex items-center gap-12 p-12 pr-16 rounded-6 bg-overlay border border-border-default">
          <File className="w-20 h-20 text-accent" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">{currentFile.name}</p>
            <p className="text-xs text-text-secondary">{(currentFile.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          {onClear && (
            <button
              onClick={onClear}
              className="p-6 rounded-4 hover:bg-bg-hover transition-colors duration-150"
              aria-label="Remove file"
            >
              <X className="w-16 h-16 text-text-secondary" />
            </button>
          )}
        </div>
        {loading && (
          <div className="flex items-center gap-8 text-text-secondary">
            <div className="w-16 h-16 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Calculating hashes...</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'w-full p-32 rounded-8 border-2 border-dashed transition-all duration-150 flex flex-col items-center justify-center gap-16 cursor-pointer',
        dragActive 
          ? 'border-accent bg-accent/10' 
          : 'border-border-default bg-raised hover:border-border-strong hover:bg-bg-hover'
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleChange}
        aria-label="File input"
      />
      <div className={cn(
        'w-48 h-48 rounded-12 flex items-center justify-center transition-colors duration-150',
        dragActive ? 'bg-accent/20' : 'bg-overlay'
      )}>
        <Upload className={cn(
          'w-24 h-24 transition-colors duration-150',
          dragActive ? 'text-accent' : 'text-text-secondary'
        )} />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-text-primary">
          Drop file here or click to browse
        </p>
        <p className="text-xs text-text-secondary mt-4">
          Supports any file type up to 2GB
        </p>
      </div>
    </div>
  )
}