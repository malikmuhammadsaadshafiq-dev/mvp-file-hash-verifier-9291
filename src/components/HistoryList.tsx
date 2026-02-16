'use client'

import { useState } from 'react'
import { Trash2, FileText, Calendar, HardDrive, Copy, Check } from 'lucide-react'
import { cn, formatBytes, HashRecord } from '@/lib/utils'

interface HistoryListProps {
  items: HashRecord[]
  onDelete: (id: string) => void
  deletingIds: Set<string>
}

export function HistoryList({ items, onDelete, deletingIds }: HistoryListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyHash = async (hash: string, id: string) => {
    await navigator.clipboard.writeText(hash)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-48 px-16 text-center">
        <div className="w-48 h-48 rounded-12 bg-overlay flex items-center justify-center mb-16">
          <FileText className="w-24 h-24 text-text-tertiary" />
        </div>
        <h3 className="text-sm font-medium text-text-primary mb-4">No hash history</h3>
        <p className="text-xs text-text-secondary max-w-xs">
          Drop a file above to calculate its hashes. Your verification history will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            'group p-12 rounded-8 bg-raised border border-border-default transition-all duration-150',
            deletingIds.has(item.id) && 'animate-fade-out opacity-0'
          )}
        >
          <div className="flex items-start justify-between gap-12 mb-12">
            <div className="flex items-center gap-10 min-w-0">
              <div className="w-32 h-32 rounded-6 bg-overlay flex items-center justify-center flex-shrink-0">
                <FileText className="w-16 h-16 text-accent" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-medium text-text-primary truncate">{item.filename}</h4>
                <div className="flex items-center gap-12 mt-4 text-xs text-text-secondary">
                  <span className="flex items-center gap-4">
                    <HardDrive className="w-12 h-12" />
                    {formatBytes(item.size)}
                  </span>
                  <span className="flex items-center gap-4">
                    <Calendar className="w-12 h-12" />
                    {new Date(item.date).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => onDelete(item.id)}
              className="p-8 rounded-6 text-text-secondary hover:text-error hover:bg-error/10 transition-colors duration-150 opacity-0 group-hover:opacity-100"
              aria-label="Delete record"
            >
              <Trash2 className="w-16 h-16" />
            </button>
          </div>
          
          <div className="space-y-8">
            <div className="flex items-center gap-8">
              <span className="text-xs font-medium text-text-tertiary w-16">MD5</span>
              <code className="flex-1 text-xs font-mono text-text-secondary truncate">{item.md5}</code>
              <button
                onClick={() => copyHash(item.md5, `${item.id}-md5`)}
                className="p-6 rounded-4 text-text-tertiary hover:text-accent transition-colors duration-150"
              >
                {copiedId === `${item.id}-md5` ? <Check className="w-12 h-12" /> : <Copy className="w-12 h-12" />}
              </button>
            </div>
            <div className="flex items-center gap-8">
              <span className="text-xs font-medium text-text-tertiary w-16">SHA1</span>
              <code className="flex-1 text-xs font-mono text-text-secondary truncate">{item.sha1}</code>
              <button
                onClick={() => copyHash(item.sha1, `${item.id}-sha1`)}
                className="p-6 rounded-4 text-text-tertiary hover:text-accent transition-colors duration-150"
              >
                {copiedId === `${item.id}-sha1` ? <Check className="w-12 h-12" /> : <Copy className="w-12 h-12" />}
              </button>
            </div>
            <div className="flex items-center gap-8">
              <span className="text-xs font-medium text-text-tertiary w-16">SHA256</span>
              <code className="flex-1 text-xs font-mono text-text-secondary truncate">{item.sha256}</code>
              <button
                onClick={() => copyHash(item.sha256, `${item.id}-sha256`)}
                className="p-6 rounded-4 text-text-tertiary hover:text-accent transition-colors duration-150"
              >
                {copiedId === `${item.id}-sha256` ? <Check className="w-12 h-12" /> : <Copy className="w-12 h-12" />}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}