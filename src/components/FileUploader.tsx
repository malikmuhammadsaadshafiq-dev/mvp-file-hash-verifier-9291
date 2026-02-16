'use client'

import { useState, useRef } from 'react'
import { Upload, File, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileUploaderProps {
  onFileSelect: (file: File) => void
  isLoading?: boolean
}

export function FileUploader({ onFileSelect, isLoading }: FileUploaderProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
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
      const file = e.dataTransfer.files[0]
      setSelectedFile(file)
      onFileSelect(file)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedFile(file)
      onFileSelect(file)
    }
  }

  const clearFile = () => {
    setSelectedFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={cn(
        'relative border-2 border-dashed rounded-lg p-8 transition-all duration-150',
        'bg-bg-raised border-border-default',
        dragActive && 'border-accent bg-accent/5',
        selectedFile && 'border-success/50 bg-success/5',
        isLoading && 'opacity-50 pointer-events-none'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleChange}
        id="file-input"
      />
      
      {!selectedFile ? (
        <label
          htmlFor="file-input"
          className="flex flex-col items-center justify-center cursor-pointer gap-3"
        >
          <div className="p-3 rounded-full bg-bg-overlay">
            <Upload className="w-6 h-6 text-text-secondary" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-text-primary">
              Drop file here or click to browse
            </p>
            <p className="text-xs text-text-tertiary mt-1">
              Supports any file type up to 2GB
            </p>
          </div>
        </label>
      ) : (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-bg-overlay">
              <File className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary truncate max-w-[200px] sm:max-w-[300px]">
                {selectedFile.name}
              </p>
              <p className="text-xs text-text-tertiary">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          <button
            onClick={clearFile}
            className="p-2 rounded hover:bg-bg-hover transition-colors"
            aria-label="Remove file"
          >
            <X className="w-4 h-4 text-text-secondary" />
          </button>
        </div>
      )}
    </div>
  )
}