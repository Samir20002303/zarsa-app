import { Outlet } from 'react-router-dom'
import { AuthProvider } from '@/shared/contexts/AuthContext'

export function RootLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  )
}