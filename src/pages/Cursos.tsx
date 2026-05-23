import { useEffect, useState } from 'react'
import {
  Table, Button, Form, Input, Select, InputNumber,
  Card, Space, Popconfirm, Tag, Statistic, Row, Col,
  Typography, message, Divider
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  BookOutlined, UserOutlined, CalendarOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { getCursos, createCurso, updateCurso, deleteCurso } from '../services/api'
import type { Curso, Evaluacion } from '../types'

const { Title, Text } = Typography
const { Option } = Select

const SEMESTRES = ['2024-1', '2024-2', '2025-1', '2025-2', '2026-1']

const CREDITO_COLOR: Record<number, string> = {
  2: 'green', 3: 'blue', 4: 'purple'
}

export default function Cursos() {
  const [cursos, setCursos]         = useState<Curso[]>([])
  const [loading, setLoading]       = useState(false)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [busqueda, setBusqueda]     = useState('')
  const [form]                      = Form.useForm()
  const [msgApi, contextHolder]     = message.useMessage()

  useEffect(() => { cargar() }, [])

  async function cargar() {
    setLoading(true)
    try {
      const res = await getCursos()
      setCursos(res.data)
    } catch {
      msgApi.error('Error al cargar cursos')
    } finally {
      setLoading(false)
    }
  }

  async function guardar(values: any) {
    const total = values.evaluaciones.reduce((s: number, e: Evaluacion) => s + e.porcentaje, 0)
    if (total !== 100) {
      msgApi.error(`Los porcentajes deben sumar 100% (actual: ${total}%)`); return
    }
    try {
      if (editandoId) {
        await updateCurso(editandoId, values)
        msgApi.success('Curso actualizado')
      } else {
        await createCurso(values)
        msgApi.success('Curso creado')
      }
      form.resetFields()
      setEditandoId(null)
      cargar()
    } catch {
      msgApi.error('Error al guardar')
    }
  }

  function editar(c: Curso) {
    form.setFieldsValue(c)
    setEditandoId(c.id!)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function eliminar(id: string) {
    try {
      await deleteCurso(id)
      msgApi.success('Curso eliminado')
      cargar()
    } catch {
      msgApi.error('Error al eliminar')
    }
  }

  const filtrados = cursos.filter(c =>
    c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.docente.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.semestre.includes(busqueda)
  )

  const columns: ColumnsType<Curso> = [
    {
      title: 'Nombre', dataIndex: 'nombre',
      render: v => <Text strong style={{ color: '#f1f5f9' }}>{v}</Text>
    },
    {
      title: 'Docente', dataIndex: 'docente',
      render: v => (
        <Space>
          <UserOutlined style={{ color: '#64748b' }} />
          <Text style={{ color: '#94a3b8' }}>{v}</Text>
        </Space>
      )
    },
    {
      title: 'Semestre', dataIndex: 'semestre', width: 110,
      render: v => (
        <Space>
          <CalendarOutlined style={{ color: '#64748b' }} />
          <span className="mono" style={{ color: '#60a5fa', fontSize: 12 }}>{v}</span>
        </Space>
      )
    },
    {
      title: 'Créditos', dataIndex: 'creditos', width: 90, align: 'center',
      render: v => <Tag color={CREDITO_COLOR[v] ?? 'default'}>{v} cr.</Tag>
    },
    {
      title: 'Evaluaciones', dataIndex: 'evaluaciones',
      render: (evs: Evaluacion[]) => (
        <Space size={4} wrap>
          {evs.map((ev, i) => (
            <Tag key={i} style={{
              fontSize: 11,
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.2)',
              color: '#93c5fd'
            }}>
              {ev.nombre} {ev.porcentaje}%
            </Tag>
          ))}
        </Space>
      )
    },
    {
      title: 'Acciones', width: 100, align: 'center',
      render: (_, record) => (
        <Space>
          <Button
            size="small" type="text" icon={<EditOutlined />}
            style={{ color: '#fbbf24' }}
            onClick={() => editar(record)}
          />
          <Popconfirm
            title="¿Eliminar este curso?"
            okText="Sí" cancelText="No"
            onConfirm={() => eliminar(record.id!)}
          >
            <Button size="small" type="text" icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div className="fade-up">
      {contextHolder}

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ color: '#f1f5f9', margin: 0 }}>
          <BookOutlined style={{ marginRight: 10, color: '#3b82f6' }} />
          Cursos
        </Title>
        <Text style={{ color: '#64748b' }}>Gestión del catálogo de cursos</Text>
      </div>

      {/* Stats */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Total cursos</span>}
              value={cursos.length}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Docentes</span>}
              value={[...new Set(cursos.map(c => c.docente))].length}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#8b5cf6' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Semestre actual</span>}
              value={cursos.filter(c => c.semestre === '2026-1').length}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#10b981' }}
              suffix="cursos"
            />
          </Card>
        </Col>
      </Row>

      {/* Formulario */}
      <Card
        bordered={false}
        style={{ marginBottom: 24 }}
        title={
          <Space>
            <PlusOutlined style={{ color: '#3b82f6' }} />
            <span style={{ color: '#f1f5f9' }}>
              {editandoId ? 'Editar Curso' : 'Nuevo Curso'}
            </span>
          </Space>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={guardar}
          initialValues={{
            creditos: 3,
            semestre: '2026-1',
            evaluaciones: [
              { nombre: 'Parcial 1',    porcentaje: 30 },
              { nombre: 'Parcial 2',    porcentaje: 30 },
              { nombre: 'Examen Final', porcentaje: 40 },
            ]
          }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="nombre" label="Nombre del curso"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input placeholder="Ej: Bases de Datos I" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="docente" label="Docente"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input placeholder="Ej: Dr. García" />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item name="semestre" label="Semestre"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Select>
                  {SEMESTRES.map(s => <Option key={s} value={s}>{s}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item name="creditos" label="Créditos"
                rules={[{ required: true, message: 'Requerido' }]}>
                <InputNumber min={1} max={6} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left" style={{ color: '#64748b', fontSize: 13 }}>
            📝 Evaluaciones (deben sumar 100%)
          </Divider>

          <Form.List name="evaluaciones">
            {(fields) => (
              <Row gutter={16}>
                {fields.map(({ key, name }) => (
                  <Col span={8} key={key}>
                    <Card
                      size="small"
                      bordered={false}
                      style={{ background: 'rgba(255,255,255,0.03)' }}
                    >
                      <Form.Item name={[name, 'nombre']} label="Nombre"
                        rules={[{ required: true, message: 'Requerido' }]}>
                        <Input placeholder="Ej: Parcial 1" />
                      </Form.Item>
                      <Form.Item name={[name, 'porcentaje']} label="Porcentaje"
                        rules={[{ required: true, message: 'Requerido' }]}>
                        <InputNumber
                          min={0} max={100} style={{ width: '100%' }}
                          formatter={v => `${v}%`}
                          parser={v => Number(v?.replace('%', ''))}
                        />
                      </Form.Item>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </Form.List>

          <Space style={{ marginTop: 16 }}>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
              {editandoId ? 'Actualizar' : 'Guardar curso'}
            </Button>
            {editandoId && (
              <Button onClick={() => { form.resetFields(); setEditandoId(null) }}>
                Cancelar
              </Button>
            )}
          </Space>
        </Form>
      </Card>

      {/* Tabla */}
      <Card bordered={false}>
        <Input.Search
          placeholder="Buscar por nombre, docente o semestre..."
          style={{ marginBottom: 16, maxWidth: 400 }}
          onChange={e => setBusqueda(e.target.value)}
          allowClear
        />
        <Table
          columns={columns}
          dataSource={filtrados}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showTotal: t => `${t} cursos` }}
          size="middle"
        />
      </Card>
    </div>
  )
}