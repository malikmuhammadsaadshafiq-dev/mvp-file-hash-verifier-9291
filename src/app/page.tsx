'use client'

import { useState, useEffect, useMemo } from 'react'
import { SparkMD5 } from 'spark-md5'
import { 
  Shield, 
  Settings, 
  LayoutDashboard, 
  Home, 
  Search, 
  Download,
  Moon,
  Sun,
  User,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock
} from 'lucide-react'
import { FileUploader } from '@/components/FileUploader'
import { HashResultCard } from '@/components/HashResultCard'
import { ComparisonTool } from '@/components/ComparisonTool'
import { cn, formatBytes } from '@/lib/utils'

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

interface Toast {
  id: string
  message: string
  type: 'success' | 'error'
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'settings'>('home')
  const [items, setItems] = useState<HashRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'size'>('date')
  const [darkMode, setDarkMode] = useState(true)
  const [userName, setUserName] = useState('Security Analyst')
  const [toasts, setToasts] = useState<Toast[]>([])
  
  const [currentFile, setCurrentFile] = useState<File | null>(null)
  const [currentHashes, setCurrentHashes] = useState<{md5: string, sha1: string, sha256: string} | null>(null)
  const [isHashing, setIsHashing] = useState(false)
  const [hashProgress, setHashProgress] = useState(0)

  // Initial data load
  useEffect(() => {
    const timer = setTimeout(() => {
      const initialData: HashRecord[] = [
        { id: '1', fileName: 'ubuntu-22.04.3-desktop-amd64.iso', fileSize: 3827042304, md5: 'd79c0bfa27d45a3e5f5e7b8c9d0a1b2c', sha1: 'a1b2c3d4e5f6789012345678901234567890abcd', sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', date: '2024-03-15T10:30:00', status: 'verified' },
        { id: '2', fileName: 'node-v20.11.0-linux-x64.tar.xz', fileSize: 47185920, md5: 'f8e2d5c4b3a190876543210987654321', sha1: 'b2c3d4e5f6789012345678901234567890abcde1', sha256: '7f83b1657ff1fc53b92dc18148a1d65dfc9d1b8f8c5c5c5c5c5c5c5c5c5c5c5c5', date: '2024-03-14T16:45:00', status: 'verified' },
        { id: '3', fileName: 'contract-final-signed.pdf', fileSize: 2457600, md5: 'c9d8e7f6a5b4c3d2e1f0a1b2c3d4e5f6', sha1: 'c3d4e5f6789012345678901234567890abcdef12', sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', date: '2024-03-14T09:15:00', status: 'verified' },
        { id: '4', fileName: 'database-backup-2024-03-15.sql.gz', fileSize: 163577856, md5: 'a1b2c3d4e5f678901234567890123456', sha1: 'd4e5f6789012345678901234567890abcdef1234', sha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', date: '2024-03-13T22:00:00', status: 'verified' },
        { id: '5', fileName: 'firmware-update-v2.3.bin', fileSize: 8601600, md5: 'deadbeef1234567890abcdef12345678', sha1: 'e5f6789012345678901234567890abcdef123456', sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b', date: '2024-03-13T14:30:00', status: 'mismatch' },
        { id: '6', fileName: 'presentation-q4-2023.pptx', fileSize: 13107200, md5: 'b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0', sha1: 'f6789012345678901234567890abcdef12345678', sha256: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35', date: '2024-03-12T11:20:00', status: 'verified' },
        { id: '7', fileName: 'source-code-release-1.0.zip', fileSize: 32505856, md5: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8', sha1: '789012345678901234567890abcdef1234567890', sha256: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce', date: '2024-03-12T08:45:00', status: 'verified' },
        { id: '8', fileName: 'financial-report-2023.xlsx', fileSize: 1887436, md5: 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9', sha1: '89012345678901234567890abcdef12345678901', sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a', date: '2024-03-11T16:00:00', status: 'verified' },
        { id: '9', fileName: 'image-assets-bundle.tar', fileSize: 47388672, md5: 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0', sha1: '9012345678901234567890abcdef123456789012', sha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d', date: '2024-03-11T10:30:00', status: 'verified' },
        { id: '10', fileName: 'security-patch-critical.exe', fileSize: 2202009, md5: 'f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1', sha1: '012345678901234567890abcdef1234567890123', sha256: 'e7f6c011776f8ad7a1342999b5f8a6f1b0e5c8e5e5c8e5c8e5c8e5c8e5c8e5c8', date: '2024-03-10T19:15:00', status: 'pending' },
        { id: '11', fileName: 'docker-image-alpine-latest.tar', fileSize: 19629342, md5: 'a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2', sha1: '12345678901234567890abcdef12345678901234', sha256: '7902699be42c8a8e46fbbb372172f8bab89e6f7c7c7c7c7c7c7c7c7c7c7c7c7c', date: '2024-03-10T13:45:00', status: 'verified' },
        { id: '12', fileName: 'ssl-certificate-bundle.crt', fileSize: 4096, md5: 'b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3', sha1: '2345678901234567890abcdef123456789012345', sha256: '2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fbbf7e3c6', date: '2024-03-09T09:00:00', status: 'verified' },
        { id: '13', fileName: 'mobile-app-release.apk', fileSize: 25480396, md5: 'c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4', sha1: '345678901234567890abcdef1234567890123456', sha256: '19581e27de7ced00ff1ce50b2047e7a567c76b1cbaebabe5e97d5f463c5c3d6', date: '2024-03-09T15:20:00', status: 'verified' },
        { id: '14', fileName: 'configuration-backup.json', fileSize: 12288, md5: 'd0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5', sha1: '45678901234567890abcdef12345678901234567', sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8b', date: '2024-03-08T11:00:00', status: 'verified' },
        { id: '15', fileName: 'video-tutorial-4k.mp4', fileSize: 1288490188, md5: 'e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6', sha1: '5678901234567890abcdef123456789012345678', sha256: '6b51d431df5d7f141cbececcf79edf3dd861c3b4069f0b11661a3eefacbba918', date: '2024-03-08T08:30:00', status: 'verified' },
      ]
      setItems(initialData)
      setLoading(false)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('hashHistory')
    if (saved) {
      try {
        setItems(JSON.parse(saved))
      } catch {}
    }
    const savedDark = localStorage.getItem('darkMode')
    if (savedDark) setDarkMode(savedDark === 'true')
    const savedName = localStorage.getItem('userName')
    if (savedName) setUserName(savedName)
  }, [])

  useEffect(() => {
    localStorage.setItem('hashHistory', JSON.stringify(items))
  }, [items])

  useEffect(() => {
    localStorage.setItem('darkMode', String(darkMode))
    document.documentElement.classList.toggle('dark', darkMode)
    document.documentElement.classList.toggle('light', !darkMode)
  }, [darkMode])

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString(36).substr(2, 9)
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }

  const calculateHashes = async (file: File) => {
    setCurrentFile(file)
    setIsHashing(true)
    setHashProgress(0)
    
    try {
      const arrayBuffer = await file.arrayBuffer()
      
      // Calculate MD5 using SparkMD5
      const spark = new SparkMD5.ArrayBuffer()
      spark.append(arrayBuffer)
      const md5 = spark.end()
      setHashProgress(33)
      
      // Calculate SHA-1 using Web Crypto API
      const sha1Buffer = await crypto.subtle.digest('SHA-1', arrayBuffer)
      const sha1 = Array.from(new Uint8Array(sha1Buffer)).map(b => b.toString(16).padStart(2, '0')).join('')
      setHashProgress(66)
      
      // Calculate SHA-256 using Web Crypto API
      const sha256Buffer = await crypto.subtle.digest('SHA-256', arrayBuffer)
      const sha256 = Array.from(new Uint8Array(sha256Buffer)).map(b => b.toString(16).padStart(2, '0')).join('')
      setHashProgress(100)
      
      const hashes = { md5, sha1, sha256 }
      setCurrentHashes(hashes)
      
      // Add to history
      const newRecord: HashRecord = {
        id: Math.random().toString(36).substr(2, 9),
        fileName: file.name,
        fileSize: file.size,
        md5,
        sha1,
        sha256,
        date: new Date().toISOString(),
        status: 'pending'
      }
      setItems(prev => [newRecord, ...prev])
      addToast('File hashed successfully', 'success')
    } catch (error) {
      addToast('Failed to hash file', 'error')
    } finally {
      setIsHashing(false)
    }
  }

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id))
    addToast('Record deleted', 'success')
  }

  const clearHistory = () => {
    setItems([])
    addToast('History cleared', 'success')
  }

  const exportData = () => {
    const data = JSON.stringify(items, null, 2)
    navigator.clipboard.writeText(data)
    addToast('Data copied to clipboard', 'success')
  }

  const filteredItems = useMemo(() => {
    let filtered = items.filter(item => 
      item.fileName.toLowerCase().includes(searchQuery.toLowerCase())
    )
    
    filtered.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime()
      if (sortBy === 'name') return a.fileName.localeCompare(b.fileName)
      if (sortBy === 'size') return b.fileSize - a.fileSize
      return 0
    })
    
    return filtered
  }, [items, searchQuery, sortBy])

  const stats = useMemo(() => {
    const total = items.length
    const verified = items.filter(i => i.status === 'verified').length
    const mismatches = items.filter(i => i.status === 'mismatch').length
    const pending = items.filter(i => i.status === 'pending').length
    const totalSize = items.reduce((acc, i) => acc + i.fileSize, 0)
    return { total, verified, mismatches, pending, totalSize }
  }, [items])

  const SkeletonCard = () => (
    <div className="bg-bg-raised border border-border-default rounded-lg p-4 animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded bg-bg-overlay" />
        <div className="flex-1">
          <div className="h-4 bg-bg-overlay rounded w-3/4 mb-2" />
          <div className="h-3 bg-bg-overlay rounded w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-8 bg-bg-base rounded" />
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-bg-base">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 h-12 border-b border-border-default bg-bg-base/80 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto h-full px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent" />
            <span className="font-semibold text-text-primary">HashVerifier</span>
          </div>
          
          <div className="flex items-center gap-1">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  'flex items-center gap-2 px-3 h-8 rounded-md text-sm font-medium transition-colors',
                  activeTab === tab.id 
                    ? 'bg-accent/10 text-accent' 
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                )}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-[1200px] mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Hero Section */}
            <div className="mb-8">
              <h1 className="text-2xl font-semibold text-text-primary mb-2">File Integrity Checker</h1>
              <p className="text-text-secondary">Generate MD5, SHA-1, and SHA-256 hashes locally in your browser. Your files never leave your device.</p>
            </div>

            {/* Upload Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <FileUploader onFileSelect={calculateHashes} isLoading={isHashing} />
                
                {isHashing && (
                  <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-text-primary">Calculating hashes...</span>
                      <span className="text-sm text-text-secondary">{hashProgress}%</span>
                    </div>
                    <div className="h-2 bg-bg-overlay rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-accent transition-all duration-300"
                        style={{ width: `${hashProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {currentHashes && currentFile && (
                  <div className="bg-bg-raised border border-border-default rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-text-primary">Current File</h3>
                      <span className="text-xs text-text-tertiary">{formatBytes(currentFile.size)}</span>
                    </div>
                    <p className="text-sm text-text-secondary truncate">{currentFile.name}</p>
                    <div className="space-y-2 pt-2 border-t border-border-default">
                      {[
                        { label: 'MD5', value: currentHashes.md5 },
                        { label: 'SHA-1', value: currentHashes.sha1 },
                        { label: 'SHA-256', value: currentHashes.sha256 },
                      ].map(hash => (
                        <div key={hash.label} className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-text-tertiary w-12">{hash.label}</span>
                          <code className="flex-1 font-mono text-text-secondary truncate">{hash.value}</code>
                          <button
                            onClick={() => navigator.clipboard.writeText(hash.value)}
                            className="p-1 hover:bg-bg-hover rounded text-text-tertiary hover:text-text-primary"
                          >
                            <Download className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <ComparisonTool targetHash={currentHashes?.sha256} algorithm="sha256" />
            </div>

            {/* History Section */}
            <div className="mt-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h2 className="text-lg font-semibold text-text-primary">Recent Hashes</h2>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                    <input
                      type="text"
                      placeholder="Search files..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-8 pl-9 pr-3 rounded-md bg-bg-raised border border-border-default text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none w-full sm:w-64"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="h-8 px-2 rounded-md bg-bg-raised border border-border-default text-sm text-text-primary focus:border-accent focus:outline-none"
                  >
                    <option value="date">Sort by Date</option>
                    <option value="name">Sort by Name</option>
                    <option value="size">Sort by Size</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-12 h-12 rounded-full bg-bg-raised flex items-center justify-center mb-4">
                    <Shield className="w-6 h-6 text-text-tertiary" />
                  </div>
                  <h3 className="text-sm font-medium text-text-primary mb-1">No hashes yet</h3>
                  <p className="text-sm text-text-secondary mb-4">Drop a file above to generate your first hash</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredItems.map(item => (
                    <HashResultCard 
                      key={item.id} 
                      record={item} 
                      onDelete={deleteItem}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-text-primary mb-2">Dashboard</h1>
              <p className="text-text-secondary">Overview of your file verification activity</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Files', value: stats.total, icon: Shield, color: 'text-accent' },
                { label: 'Verified', value: stats.verified, icon: CheckCircle2, color: 'text-success' },
                { label: 'Mismatches', value: stats.mismatches, icon: AlertCircle, color: 'text-error' },
                { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-warning' },
              ].map(stat => (
                <div key={stat.label} className="bg-bg-raised border border-border-default rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-text-secondary">{stat.label}</span>
                    <stat.icon className={cn('w-4 h-4', stat.color)} />
                  </div>
                  <p className="text-2xl font-semibold text-text-primary">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <h3 className="text-sm font-semibold text-text-primary mb-4">Storage Overview</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Total data hashed</span>
                    <span className="text-text-primary font-medium">{formatBytes(stats.totalSize)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Average file size</span>
                    <span className="text-text-primary font-medium">
                      {stats.total > 0 ? formatBytes(stats.totalSize / stats.total) : '0 B'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Verification rate</span>
                    <span className="text-text-primary font-medium">
                      {stats.total > 0 ? Math.round((stats.verified / stats.total) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <h3 className="text-sm font-semibold text-text-primary mb-4">Recent Activity</h3>
                <div className="space-y-2">
                  {items.slice(0, 5).map(item => (
                    <div key={item.id} className="flex items-center justify-between py-2 border-b border-border-default last:border-0">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          'w-2 h-2 rounded-full',
                          item.status === 'verified' ? 'bg-success' : 
                          item.status === 'mismatch' ? 'bg-error' : 'bg-warning'
                        )} />
                        <span className="text-sm text-text-primary truncate max-w-[200px]">{item.fileName}</span>
                      </div>
                      <span className="text-xs text-text-tertiary">{formatDate(item.date)}</span>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <p className="text-sm text-text-tertiary py-4 text-center">No activity yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-text-primary mb-2">Settings</h1>
              <p className="text-text-secondary">Manage your preferences and data</p>
            </div>

            <div className="space-y-6">
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-accent" />
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">Profile</h3>
                      <p className="text-xs text-text-secondary">Manage your display name</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Display Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="e.g., John Doe"
                      className="w-full h-8 px-3 rounded-md bg-bg-base border border-border-default text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon className="w-5 h-5 text-accent" /> : <Sun className="w-5 h-5 text-accent" />}
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">Appearance</h3>
                      <p className="text-xs text-text-secondary">Toggle dark mode</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className={cn(
                      'relative w-11 h-6 rounded-full transition-colors',
                      darkMode ? 'bg-accent' : 'bg-bg-overlay'
                    )}
                  >
                    <span className={cn(
                      'absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform',
                      darkMode ? 'translate-x-5' : 'translate-x-0'
                    )} />
                  </button>
                </div>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <div className="flex items-center gap-3 mb-4">
                  <Download className="w-5 h-5 text-accent" />
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">Data Management</h3>
                    <p className="text-xs text-text-secondary">Export or clear your hash history</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={exportData}
                    className="px-4 h-8 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
                  >
                    Export Data
                  </button>
                  <button
                    onClick={clearHistory}
                    disabled={items.length === 0}
                    className="px-4 h-8 rounded-md border border-error text-error text-sm font-medium hover:bg-error/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Clear History
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={cn(
              'flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium animate-in slide-in-from-bottom-2',
              toast.type === 'success' 
                ? 'bg-bg-raised border-success text-success' 
                : 'bg-bg-raised border-error text-error'
            )}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  )
}