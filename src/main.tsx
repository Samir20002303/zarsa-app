import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/app/router'
import './index.css'
import { seedExpenseCategories } from './core/database/seed'
import { AuthProvider } from './shared/contexts/AuthContext'

seedExpenseCategories().catch(console.error)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
)