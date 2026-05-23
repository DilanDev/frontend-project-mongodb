import { Link, useLocation } from 'react-router-dom'

const links = [
  { to: '/',           label: 'Estudiantes', icon: '🎓' },
  { to: '/cursos',     label: 'Cursos',      icon: '📚' },
  { to: '/matriculas', label: 'Matrículas',  icon: '📋' },
  { to: '/reportes',   label: 'Reportes',    icon: '📊' },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.06]"
      style={{ background: 'rgba(10,15,30,0.85)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-8">

        {/* Logo */}
        <div className="flex items-center gap-3 mr-4">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
            <img src="/src/assets/educacion.svg" alt="Logo" className="w-4 h-4" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">Sistema Académico</p>
            <p className="text-blue-400/70 text-xs">Gestión Universitaria</p>
          </div>
        </div>

        {/* Links */}
        <div className="flex gap-1">
          {links.map(link => {
            const active = pathname === link.to
            return (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{
                  background: active ? 'rgba(59,130,246,0.15)' : 'transparent',
                  color: active ? '#60a5fa' : '#64748b',
                  borderBottom: active ? '2px solid #3b82f6' : '2px solid transparent',
                }}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            )
          })}
        </div>

        {/* Badge */}
        <div className="ml-auto">
          <span className="text-xs px-3 py-1 rounded-full font-mono"
            style={{ background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }}>
            ● API conectada
          </span>
        </div>
      </div>
    </nav>
  )
}