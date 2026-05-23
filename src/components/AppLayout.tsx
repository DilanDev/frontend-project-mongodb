import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import {
  TeamOutlined, BookOutlined,
  FileTextOutlined, BarChartOutlined
} from '@ant-design/icons'

const { Header, Sider, Content } = Layout

const menuItems = [
  { key: '/',           icon: <TeamOutlined />,     label: 'Estudiantes' },
  { key: '/cursos',     icon: <BookOutlined />,     label: 'Cursos'      },
  { key: '/matriculas', icon: <FileTextOutlined />, label: 'Matrículas'  },
  { key: '/reportes',   icon: <BarChartOutlined />, label: 'Reportes'    },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const navigate  = useNavigate()
  const { pathname } = useLocation()

  return (
    <Layout style={{ minHeight: '100vh', background: '#0a0f1e' }}>

      {/* Sidebar */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={220}
        style={{
          background: '#0f172a',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          position: 'fixed',
          height: '100vh',
          left: 0, top: 0, bottom: 0,
          zIndex: 100,
        }}
      >
        {/* Logo */}
        <div style={{
          padding: collapsed ? '20px 8px' : '20px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          marginBottom: 8,
          transition: 'all 0.2s'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18
            }}>🏛️</div>
            {!collapsed && (
              <div>
                <p style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 13, margin: 0, lineHeight: 1.2 }}>
                  Sistema Académico
                </p>
                <p style={{ color: '#3b82f6', fontSize: 11, margin: 0 }}>
                  Gestión Universitaria
                </p>
              </div>
            )}
          </div>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ background: 'transparent', border: 'none', padding: '0 8px' }}
        />
      </Sider>

      {/* Main */}
      <Layout style={{
        marginLeft: collapsed ? 80 : 220,
        transition: 'margin-left 0.2s',
        background: '#0a0f1e',
      }}>

        {/* Header */}
        <Header style={{
          background: 'rgba(10,15,30,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          position: 'sticky',
          top: 0,
          zIndex: 99,
        }}>
          <span style={{
            fontSize: 12, padding: '4px 12px', borderRadius: 20,
            background: 'rgba(16,185,129,0.1)', color: '#34d399',
            border: '1px solid rgba(16,185,129,0.2)',
            fontFamily: 'JetBrains Mono, monospace'
          }}>
            ● API conectada
          </span>
        </Header>

        {/* Content */}
        <Content style={{ padding: '32px 24px', minHeight: 'calc(100vh - 64px)' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}