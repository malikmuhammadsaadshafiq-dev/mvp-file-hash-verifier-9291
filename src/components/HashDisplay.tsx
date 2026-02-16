'use client'

import { useState } from 'react'
import { Copy, Check, AlertCircle, Shield } from 'lucide-react'
import { cn, formatBytes } from '@/lib/utils'

interface HashDisplayProps {
  md5: string
  sha1: string
  sha256: string
  filename: string
  size: number
}

export function HashDisplay({ md5, sha1, sha256, filename, size }: HashDisplayProps) {
  const [copied, setCopied] = useState<string | null>(null)
  const [compareInput, setCompareInput] = useState('')
  const [compareResult, setCompareResult] = useState<'match' | 'mismatch' | null>(null)
  const [compareError, setCompareError] = useState('')

  const copyToClipboard = async (text: string, type: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleCompare = (e: React.FormEvent) => {
    e.preventDefault()
    setCompareError('')
    
    if (!compareInput.trim()) {
      setCompareError('Please enter a hash to compare')
      setCompareResult(null)
      return
    }
    
    const normalizedInput = compareInput.trim().toLowerCase()
    const normalizedMd5 = md5.toLowerCase()
    const normalizedSha1 = sha1.toLowerCase()
    const normalizedSha256 = sha256.toLowerCase()
    
    if (normalizedInput === normalizedMd5 || normalizedInput === normalizedSha1 || normalizedInput === normalizedSha256) {
      setCompareResult('match')
    } else {
      setCompareResult('mismatch')
    }
  }

  const hashes = [
    { label: 'MD5', value: md5, type: 'md5' },
    { label: 'SHA-1', value: sha1, type: 'sha1' },
    { label: 'SHA-256', value: sha256, type: 'sha256' },
  ]

  return (
    <div className="w-full space-y-16">
      <div className="flex items-center gap-12 p-12 rounded-8 bg-overlay border border-border-default">
        <div className="w-40 h-40 rounded-8 bg-accent/10 flex items-center justify-center">
          <Shield className="w-20 h-20 text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-text-primary truncate">{filename}</h3>
          <p className="text-xs text-text-secondary">{formatBytes(size)} • Hashes calculated</p>
        </div>
      </div>

      <div className="space-y-12">
        {hashes.map((hash) => (
          <div key={hash.type} className="p-12 rounded-8 bg-raised border border-border-default">
            <div className="flex items-center justify-between mb-8">
              <span className="text-xs font-medium text-text-secondary uppercase tracking-wider">{hash.label}</span>
              <button
                onClick={() => copyToClipboard(hash.value, hash.type)}
                className="flex items-center gap-6 px-8 py-4 rounded-6 text-xs font-medium text-accent hover:bg-accent/10 transition-colors duration-150"
              >
                {copied === hash.type ? (
                  <><Check className="w-12 h-12" /> Copied</>
                ) : (
                  <><Copy className="w-12 h-12" /> Copy</>
                )}
              </button>
            </div>
            <code className="block text-xs font-mono text-text-primary break-all bg-base p-8 rounded-6 border border-border-default">
              {hash.value}
            </code>
          </div>
        ))}
      </div>

      <form onSubmit={handleCompare} className="pt-16 border-t border-border-default">
        <label className="block text-sm font-medium text-text-primary mb-8">
          Verify Against Known Hash
        </label>
        <div className="flex gap-8">
          <input
            type="text"
            value={compareInput}
            onChange={(e) => setCompareInput(e.target.value)}
            placeholder="Paste expected hash (MD5, SHA-1, or SHA-256)"
            className={cn(
              'flex-1 h-32 px-10 rounded-6 bg-base border text-sm transition-all duration-150',
              'placeholder:text-text-tertiary',
              compareError 
                ? 'border-error focus:border-error focus:shadow-[0_0_0_3px_oklch(from_var(--color-error)_l_c_h/0.15)]' 
                : 'border-border-default focus:border-accent focus:shadow-[0_0_0_3px_oklch(from_var(--accent)_l_c_h/0.15)]'
            )}
          />
          <button
            type="submit"
            className="h-32 px-16 rounded-6 bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors duration-150"
          >
            Compare
          </button>
        </div>
        {compareError && (
          <p className="mt-8 text-xs text-error flex items-center gap-6">
            <AlertCircle className="w-12 h-12" /> {compareError}
          </p>
        )}
        {compareResult && (
          <div className={cn(
            'mt-12 p-12 rounded-6 flex items-center gap-8 text-sm font-medium',
            compareResult === 'match' 
              ? 'bg-success/10 text-success border border-success/20' 
              : 'bg-error/10 text-error border border-error/20'
          )}>
            {compareResult === 'match' ? (
              <><Check className="w-16 h-16" /> Hash matches! File integrity verified.</>
            ) : (
              <><AlertCircle className="w-16 h-16" /> Hash mismatch detected. File may be corrupted or tampered with.</>
            )}
          </div>
        )}
      </form>
    </div>
  )
}