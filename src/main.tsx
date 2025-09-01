import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import CharacterPage from './components/character/index.tsx'
import LocationPage from './components/location/page.tsx'
import EpisodePage from './components/episode/page.tsx'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/character/:id" element={<CharacterPage />} />
        <Route path="/location/:id" element={<LocationPage />} />
        <Route path="/episode/:id" element={<EpisodePage />} />
      </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
