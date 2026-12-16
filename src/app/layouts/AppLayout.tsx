import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { uploadBackupToDrive } from '@/core/services/googleDriveBackup'



export function AppLayout() {
  // ✅ Ouvert par défaut sur desktop, fermé par défaut sur mobile
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(min-width: 1024px)').matches
  })

  useEffect(() => {
  const interval = setInterval(() => {
    const token = sessionStorage.getItem('google-drive-token')
    if (token && navigator.onLine) {
      uploadBackupToDrive(token).catch(console.error)
    }
  }, 2 * 60 * 60 * 1000) // 2 heures

  return () => clearInterval(interval)
}, [])

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* ✅ Le contenu est décalé de 16rem (64 = w-64) quand la sidebar est ouverte sur desktop */}
      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-200 ${
          sidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
        }`}
      >
          <Header onMenuClick={() => setSidebarOpen((v) => !v)} />

        <main className="flex-1 overflow-x-hidden p-3 sm:p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}