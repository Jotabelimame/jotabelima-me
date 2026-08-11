import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Report } from './pages/Report'
import { MapPage } from './pages/MapPage'
import { Track } from './pages/Track'
import { Detail } from './pages/Detail'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="registrar" element={<Report />} />
          <Route path="mapa" element={<MapPage />} />
          <Route path="acompanhar" element={<Track />} />
          <Route path="ocorrencia/:id" element={<Detail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
