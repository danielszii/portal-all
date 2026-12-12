import { RouterProvider } from 'react-router'
import { router } from './routes'
import { AuthProvider } from './contexts/AuthContext'
import VLibras from './components/VLibras'
import AccessibilityMenu from './components/AccessibilityMenu'

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <VLibras />
      <AccessibilityMenu />
    </AuthProvider>
  )
}
