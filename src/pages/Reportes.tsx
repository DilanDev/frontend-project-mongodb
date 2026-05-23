import { useEffect, useState } from 'react'
import {
  Card, Row, Col, Typography, Statistic, Table, Tag,
  Space, Spin, Alert
} from 'antd'
import {
  BarChartOutlined, TrophyOutlined, WarningOutlined,
  RiseOutlined, TeamOutlined, BookOutlined
} from '@ant-design/icons'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
  RadialBarChart, RadialBar
} from 'recharts'
import type { ColumnsType } from 'antd/es/table'
import { getPromedioCarrera, getTopEstudiantes, getCursosRiesgo } from '../services/api'
import type { PromedioCarrera, TopEstudiante, CursoRiesgo } from '../types'

const { Title, Text } = Typography

const COLORES = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444']

const MEDALLAS = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣']

export default function Reportes() {
  const [promedios, setPromedios] = useState<PromedioCarrera[]>([])
  const [top, setTop]             = useState<TopEstudiante[]>([])
  const [riesgo, setRiesgo]       = useState<CursoRiesgo[]>([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')

  useEffect(() => { cargar() }, [])

  async function cargar() {
    setLoading(true)
    try {
      const [pRes, tRes, rRes] = await Promise.all([
        getPromedioCarrera(), getTopEstudiantes(), getCursosRiesgo()
      ])
      setPromedios(pRes.data)
      setTop(tRes.data)
      setRiesgo(rRes.data)
    } catch {
      setError('Error al cargar reportes')
    } finally {
      setLoading(false)
    }
  }

  const colsPromedios: ColumnsType<PromedioCarrera> = [
    {
      title: '#', width: 50, align: 'center',
      render: (_, __, i) => <Text style={{ color: '#64748b' }}>{i + 1}</Text>
    },
    {
      title: 'Carrera', dataIndex: 'carrera',
      render: v => <Text strong style={{ color: '#f1f5f9' }}>{v}</Text>
    },
    {
      title: 'Promedio', dataIndex: 'promedio', width: 100, align: 'center',
      render: v => (
        <Tag color={v >= 3.5 ? 'success' : v >= 3.0 ? 'blue' : 'warning'}>
          {v.toFixed(2)}
        </Tag>
      )
    },
    {
      title: 'Matrículas', dataIndex: 'total_estudiantes', width: 110, align: 'center',
      render: v => <span className="mono" style={{ color: '#60a5fa' }}>{v}</span>
    }
  ]

  const colsRiesgo: ColumnsType<CursoRiesgo> = [
    {
      title: 'Curso', dataIndex: 'curso',
      render: v => <Text strong style={{ color: '#f1f5f9' }}>{v}</Text>
    },
    {
      title: 'Semestre', dataIndex: 'semestre', width: 100,
      render: v => <span className="mono" style={{ color: '#60a5fa', fontSize: 12 }}>{v}</span>
    },
    {
      title: 'En riesgo', dataIndex: 'estudiantes_en_riesgo', width: 110, align: 'center',
      render: v => <Tag color="error">{v} estudiantes</Tag>
    }
  ]

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
      <Spin size="large" tip="Cargando reportes..." />
    </div>
  )

  if (error) return (
    <Alert type="error" message={error} style={{ maxWidth: 400, margin: '40px auto' }} />
  )

  const promedioGeneral = promedios.length
    ? (promedios.reduce((s, p) => s + p.promedio, 0) / promedios.length).toFixed(2)
    : '0'

  const totalEnRiesgo = riesgo.reduce((s, r) => s + r.estudiantes_en_riesgo, 0)

  return (
    <div className="fade-up">

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ color: '#f1f5f9', margin: 0 }}>
          <BarChartOutlined style={{ marginRight: 10, color: '#3b82f6' }} />
          Reportes y Estadísticas
        </Title>
        <Text style={{ color: '#64748b' }}>Consultas con pipeline de agregación MongoDB</Text>
      </div>

      {/* Stats generales */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Promedio general</span>}
              value={promedioGeneral}
              prefix={<RiseOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Mejor estudiante</span>}
              value={top[0]?.promedio.toFixed(2) ?? '—'}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#f59e0b' }}
              suffix={top[0] ? `· ${top[0].nombre.split(' ')[0]}` : ''}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Estudiantes en riesgo</span>}
              value={totalEnRiesgo}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#ef4444' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Consulta 1 — Promedio por carrera */}
      <Card
        bordered={false}
        style={{ marginBottom: 24 }}
        title={
          <Space>
            <BarChartOutlined style={{ color: '#3b82f6' }} />
            <span style={{ color: '#f1f5f9' }}>Promedio de notas por carrera</span>
            <Tag color="blue" style={{ fontSize: 11 }}>
              $lookup → $group → $sort → $project
            </Tag>
          </Space>
        }
      >
        <Row gutter={24}>
          <Col span={14}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={promedios} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="carrera" angle={-20} textAnchor="end"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <YAxis domain={[0, 5]} tickCount={6} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                  labelStyle={{ color: '#f1f5f9' }}
                  formatter={(v: number) => [v.toFixed(2), 'Promedio']}
                />
                <Bar dataKey="promedio" radius={[6, 6, 0, 0]}>
                  {promedios.map((_, i) => (
                    <Cell key={i} fill={COLORES[i % COLORES.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Col>
          <Col span={10}>
            <Table
              columns={colsPromedios}
              dataSource={promedios}
              rowKey="carrera"
              pagination={false}
              size="small"
            />
          </Col>
        </Row>
      </Card>

      {/* Consulta 2 — Top 5 estudiantes */}
      <Card
        bordered={false}
        style={{ marginBottom: 24 }}
        title={
          <Space>
            <TrophyOutlined style={{ color: '#f59e0b' }} />
            <span style={{ color: '#f1f5f9' }}>Top 5 estudiantes con mejor promedio</span>
            <Tag color="gold" style={{ fontSize: 11 }}>
              $match → $group → $sort → $limit → $lookup
            </Tag>
          </Space>
        }
      >
        <Row gutter={24}>
          <Col span={10}>
            <ResponsiveContainer width="100%" height={280}>
              <RadialBarChart
                innerRadius="20%"
                outerRadius="90%"
                data={top.map((e, i) => ({
                  name: e.nombre.split(' ')[0],
                  promedio: e.promedio,
                  fill: COLORES[i]
                }))}
              >
                <RadialBar dataKey="promedio" label={{ fill: '#94a3b8', fontSize: 11 }} />
                <Legend
                  formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>}
                />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                  formatter={(v: number) => [v.toFixed(2), 'Promedio']}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </Col>
          <Col span={14}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {top.map((e, i) => (
                <Card
                  key={i} bordered={false} size="small"
                  style={{ background: 'rgba(255,255,255,0.03)' }}
                >
                  <Row align="middle" gutter={12}>
                    <Col>
                      <span style={{ fontSize: 24 }}>{MEDALLAS[i]}</span>
                    </Col>
                    <Col flex={1}>
                      <Text strong style={{ color: '#f1f5f9', display: 'block' }}>{e.nombre}</Text>
                      <Text style={{ color: '#64748b', fontSize: 12 }}>{e.carrera}</Text>
                    </Col>
                    <Col>
                      <Statistic
                        value={e.promedio}
                        precision={2}
                        valueStyle={{ color: COLORES[i], fontSize: 20 }}
                      />
                      <Text style={{ color: '#64748b', fontSize: 11 }}>
                        {e.cursos_aprobados} cursos
                      </Text>
                    </Col>
                  </Row>
                </Card>
              ))}
            </div>
          </Col>
        </Row>
      </Card>

      {/* Consulta 3 — Cursos en riesgo */}
      <Card
        bordered={false}
        title={
          <Space>
            <WarningOutlined style={{ color: '#ef4444' }} />
            <span style={{ color: '#f1f5f9' }}>Cursos con más estudiantes en riesgo</span>
            <Tag color="error" style={{ fontSize: 11 }}>
              $match → $group → $sort → $lookup → $project
            </Tag>
          </Space>
        }
      >
        <Row gutter={24}>
          <Col span={12}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={riesgo.slice(0, 5)}
                  dataKey="estudiantes_en_riesgo"
                  nameKey="curso"
                  cx="50%" cy="50%"
                  outerRadius={100}
                  label={({ name, percent }) =>
                    `${name.length > 12 ? name.slice(0, 12) + '…' : name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={{ stroke: '#475569' }}
                >
                  {riesgo.slice(0, 5).map((_, i) => (
                    <Cell key={i} fill={COLORES[i % COLORES.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                  formatter={(v: number) => [v, 'Estudiantes en riesgo']}
                />
                <Legend
                  formatter={v => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </Col>
          <Col span={12}>
            <Table
              columns={colsRiesgo}
              dataSource={riesgo.slice(0, 10)}
              rowKey={(r) => `${r.curso}-${r.semestre}`}
              pagination={false}
              size="small"
            />
          </Col>
        </Row>
      </Card>

    </div>
  )
}