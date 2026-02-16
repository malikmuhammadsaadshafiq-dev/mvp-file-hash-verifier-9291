'use client'

import { Copy, Check, Trash2, FileText } from 'lucide-react'
import { useState } from 'react'
import { cn, formatBytes, formatDate, truncateHash } from '@/lib/utils'

interface HashRecord {
  id: string
  fileName: string
  fileSize: number
  md5: string
  sha1: string
  sha256: string
  date: string
  status: 'verified' | 'mismatch' | 'pending'
}

interface HashResultCardProps {
  record: HashRecord
  onDelete: (id: string) => void
}

export function HashResultCard({ record, onDelete }: HashResultCardProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const copyToClipboard = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }

  const statusColors = {
    verified: 'bg-success/10 text-success border-success/20',
    mismatch: 'bg-error/10 text-error border-error/20',
    pending: 'bg-warning/10 text-warning border-warning/20',
  }

  return (
    <div className="bg-bg-raised border border-border-default rounded-lg p-4 hover:border-border-strong transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-bg-overlay">
            <FileText className="w-4 h-4 text-text-secondary" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-text-primary truncate max-w-[180px] sm:max-w-[240px]">
              {record.fileName}
            </h3>
            <p className="text-xs text-text-tertiary">
              {formatBytes(record.fileSize)} • {formatDate(record.date)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn(
            'px-2 py-1 rounded text-xs font-medium border',
            statusColors[record.status]
          )}>
            {record.status}
          </span>
          <button
            onClick={() => onDelete(record.id)}
            className="p-1.5 rounded hover:bg-error/10 hover:text-error transition-colors opacity-0 group-hover:opacity-100"
            aria-label="Delete record"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {[
          { label: 'MD5', value: record.md5, field: 'md5' },
          { label: 'SHA-1', value: record.sha1, field: 'sha1' },
          { label: 'SHA-256', value: record.sha256, field: 'sha256' },
        ].map((hash) => (
          <div key={hash.field} className="flex items-center justify-between gap-2 bg-bg-base rounded px-2 py-1.5">
            <span className="text-xs font-medium text-text-tertiary w-12">{hash.label}</span>
            <code className="text-xs text-text-secondary font-mono truncate flex-1">
              {truncateHash(hash.value, 12)}
            </code>
            <button
              onClick={() => copyToClipboard(hash.value, hash.field + record.id)}
              className="p-1 rounded hover:bg-bg-hover transition-colors"
              aria-label={`Copy ${hash.label}`}
            >
              {copiedField === hash.field + record.id ? (
                <Check className="w-3.5 h-3.5 text-success" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-text-tertiary" />
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}