'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, Compare } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ComparisonToolProps {
  targetHash?: string
  algorithm?: 'md5' | 'sha1' | 'sha256'
}

export function ComparisonTool({ targetHash, algorithm = 'sha256' }: ComparisonToolProps) {
  const [expectedHash, setExpectedHash] = useState('')
  const [selectedAlgo, setSelectedAlgo] = useState<'md5' | 'sha1' | 'sha256'>(algorithm)
  const [result, setResult] = useState<'match' | 'mismatch' | null>(null)
  const [isComparing, setIsComparing] = useState(false)

  const handleCompare = () => {
    if (!expectedHash || !targetHash) return
    setIsComparing(true)
    
    setTimeout(() => {
      const normalizedExpected = expectedHash.trim().toLowerCase()
      const normalizedTarget = targetHash.trim().toLowerCase()
      setResult(normalizedExpected === normalizedTarget ? 'match' : 'mismatch')
      setIsComparing(false)
    }, 300)
  }

  const clearComparison = () => {
    setExpectedHash('')
    setResult(null)
  }

  return (
    <div className="bg-bg-raised border border-border-default rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <Compare className="w-4 h-4 text-accent" />
        <h3 className="text-sm font-semibold text-text-primary">Hash Comparison</h3>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">
            Expected Hash
          </label>
          <textarea
            value={expectedHash}
            onChange={(e) => {
              setExpectedHash(e.target.value)
              if (result) setResult(null)
            }}
            placeholder="Paste expected hash here..."
            className={cn(
              'w-full h-20 px-3 py-2 rounded-md bg-bg-base border text-sm font-mono resize-none',
              'border-border-default text-text-primary placeholder:text-text-tertiary',
              'focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/20',
              result === 'match' && 'border-success/50 bg-success/5',
              result === 'mismatch' && 'border-error/50 bg-error/5'
            )}
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Algorithm
            </label>
            <select
              value={selectedAlgo}
              onChange={(e) => setSelectedAlgo(e.target.value as 'md5' | 'sha1' | 'sha256')}
              className="w-full h-8 px-2 rounded-md bg-bg-base border border-border-default text-sm text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="md5">MD5</option>
              <option value="sha1">SHA-1</option>
              <option value="sha256">SHA-256</option>
            </select>
          </div>
          
          <div className="flex gap-2 pt-5">
            <button
              onClick={clearComparison}
              disabled={!expectedHash}
              className="px-3 h-8 rounded-md text-xs font-medium text-text-secondary hover:bg-bg-hover disabled:opacity-50 transition-colors"
            >
              Clear
            </button>
            <button
              onClick={handleCompare}
              disabled={!expectedHash || !targetHash || isComparing}
              className={cn(
                'px-4 h-8 rounded-md text-xs font-medium text-white transition-all',
                'bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed',
                'shadow-[0_2px_8px_rgba(99,102,241,0.3)]'
              )}
            >
              {isComparing ? 'Checking...' : 'Compare'}
            </button>
          </div>
        </div>

        {result && (
          <div className={cn(
            'flex items-center gap-2 p-3 rounded-md mt-2',
            result === 'match' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
          )}>
            {result === 'match' ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-sm font-medium">Hash matches! File integrity verified.</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Hash mismatch detected! File may be corrupted or tampered with.</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}