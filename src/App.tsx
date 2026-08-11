import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { Capture } from './pages/Capture'
import { Album } from './pages/Album'
import { ReportFinal } from './pages/ReportFinal'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="captura" element={<Capture />} />
          <Route path="album" element={<Album />} />
          <Route path="relatorio" element={<ReportFinal />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
