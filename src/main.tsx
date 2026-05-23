import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ConfigProvider, theme } from 'antd'
import esES from 'antd/locale/es_ES'
import './index.css'
import AppLayout from './components/AppLayout'
import Estudiantes from './pages/Estudiantes'
import Cursos from './pages/Cursos'
import Matriculas from './pages/Matriculas'
import Reportes from './pages/Reportes'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      locale={esES}
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#3b82f6',
          colorBgBase: '#0a0f1e',
          colorBgContainer: '#0f172a',
          colorBgElevated: '#1e293b',
          borderRadius: 10,
          fontFamily: "'Sora', sans-serif",
        },
        components: {
          Table: { headerBg: '#1e293b' },
          Card:  { paddingLG: 24 },
        }
      }}
    >
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/"           element={<Estudiantes />} />
            <Route path="/cursos"     element={<Cursos />}      />
            <Route path="/matriculas" element={<Matriculas />}  />
            <Route path="/reportes"   element={<Reportes />}    />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </ConfigProvider>
  </StrictMode>
)