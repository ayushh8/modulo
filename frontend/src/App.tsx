import { AppProvider } from "./components/context/AppContext"
import { AppLayout } from "./components/Layout/AppLayout"
import HeroSectionOne from "./pages/Hero/Hero"
import { Routes, Route, BrowserRouter, Navigate, useLocation } from "react-router-dom"
import Dashboard from "./pages/Dashboard"
import ChatPage from "./pages/ChatPage"
import { ProtectedRoute } from "./components/common/ProtectedRoute"
import SignInPage from "./pages/SignIn"
import SignUpPage from "./pages/SignUp"
import { ClerkLoaded, ClerkLoading } from "@clerk/clerk-react"

function AppContent() {
  const location = useLocation()

  const isChatRoute = /^\/[^/]+\/chat$/.test(location.pathname)

  const routes = (
    <Routes>
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />
      <Route path="/" element={<HeroSectionOne />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/:chatId/chat"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )

  return isChatRoute ? routes : <AppLayout>{routes}</AppLayout>
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="min-h-screen bg-white dark:bg-gray-900">
          <ClerkLoading>
            <div>Loading...</div>
          </ClerkLoading>
          <ClerkLoaded>
            <AppContent />
          </ClerkLoaded>
        </div>
      </AppProvider>
    </BrowserRouter>
  )
}
