import { useEffect, useState } from 'react'
import {
  Table, Button, Form, Input, Select, InputNumber,
  Card, Space, Popconfirm, Tag, Statistic, Row, Col,
  Typography, message
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  FileTextOutlined, CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { getMatriculas, createMatricula, updateMatricula, deleteMatricula, getEstudiantes, getCursos } from '../services/api'
import type { Matricula, Estudiante, Curso } from '../types'

const { Title, Text } = Typography
const { Option } = Select

const SEMESTRES = ['2024-1', '2024-2', '2025-1', '2025-2', '2026-1']

export default function Matriculas() {
  const [matriculas, setMatriculas]   = useState<Matricula[]>([])
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([])
  const [cursos, setCursos]           = useState<Curso[]>([])
  const [loading, setLoading]         = useState(false)
  const [editandoId, setEditandoId]   = useState<string | null>(null)
  const [busqueda, setBusqueda]       = useState('')
  const [form]                        = Form.useForm()
  const [msgApi, contextHolder]       = message.useMessage()

  useEffect(() => { cargarTodo() }, [])

  async function cargarTodo() {
    setLoading(true)
    try {
      const [mRes, eRes, cRes] = await Promise.all([
        getMatriculas(), getEstudiantes(), getCursos()
      ])
      setMatriculas(mRes.data)
      setEstudiantes(eRes.data)
      setCursos(cRes.data)
    } catch {
      msgApi.error('Error al cargar datos')
    } finally {
      setLoading(false)
    }
  }

  async function guardar(values: any) {
    try {
      if (editandoId) {
        await updateMatricula(editandoId, {
          nota_parcial: values.nota_parcial,
          nota_final:   values.nota_final
        })
        msgApi.success('Matrícula actualizada')
      } else {
        await createMatricula(values)
        msgApi.success('Matrícula creada')
      }
      form.resetFields()
      setEditandoId(null)
      cargarTodo()
    } catch {
      msgApi.error('Error al guardar')
    }
  }

  function editar(m: Matricula) {
    form.setFieldsValue(m)
    setEditandoId(m.id!)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function eliminar(id: string) {
    try {
      await deleteMatricula(id)
      msgApi.success('Matrícula eliminada')
      cargarTodo()
    } catch {
      msgApi.error('Error al eliminar')
    }
  }

  const nombreEstudiante = (id: string) =>
    estudiantes.find(e => e.id === id)?.nombre ?? id

  const nombreCurso = (id: string) =>
    cursos.find(c => c.id === id)?.nombre ?? id

  function estadoNota(nota: number | null) {
    if (nota === null) return (
      <Tag icon={<ClockCircleOutlined />} color="default">Pendiente</Tag>
    )
    if (nota >= 3.0) return (
      <Tag icon={<CheckCircleOutlined />} color="success">Aprobado</Tag>
    )
    return (
      <Tag icon={<CloseCircleOutlined />} color="error">Reprobado</Tag>
    )
  }

  function colorNota(nota: number | null) {
    if (nota === null) return '#64748b'
    return nota >= 3.0 ? '#34d399' : '#f87171'
  }

  const filtrados = matriculas.filter(m =>
    nombreEstudiante(m.id_estudiante).toLowerCase().includes(busqueda.toLowerCase()) ||
    nombreCurso(m.id_curso).toLowerCase().includes(busqueda.toLowerCase()) ||
    m.semestre.includes(busqueda)
  )

  const aprobadas  = matriculas.filter(m => m.nota_final !== null && m.nota_final >= 3.0).length
  const reprobadas = matriculas.filter(m => m.nota_final !== null && m.nota_final < 3.0).length
  const pendientes = matriculas.filter(m => m.nota_final === null).length

  const columns: ColumnsType<Matricula> = [
    {
      title: 'Estudiante', dataIndex: 'id_estudiante',
      render: v => <Text strong style={{ color: '#f1f5f9' }}>{nombreEstudiante(v)}</Text>
    },
    {
      title: 'Curso', dataIndex: 'id_curso',
      render: v => <Text style={{ color: '#94a3b8' }}>{nombreCurso(v)}</Text>
    },
    {
      title: 'Semestre', dataIndex: 'semestre', width: 100,
      render: v => <span className="mono" style={{ color: '#60a5fa', fontSize: 12 }}>{v}</span>
    },
    {
      title: 'Nota Parcial', dataIndex: 'nota_parcial', width: 120, align: 'center',
      render: v => (
        <Text strong style={{ color: colorNota(v), fontFamily: 'JetBrains Mono' }}>
          {v ?? '—'}
        </Text>
      )
    },
    {
      title: 'Nota Final', dataIndex: 'nota_final', width: 110, align: 'center',
      render: v => (
        <Text strong style={{ color: colorNota(v), fontFamily: 'JetBrains Mono' }}>
          {v ?? '—'}
        </Text>
      )
    },
    {
      title: 'Estado', dataIndex: 'nota_final', width: 120, align: 'center',
      render: v => estadoNota(v)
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
            title="¿Eliminar esta matrícula?"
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
          <FileTextOutlined style={{ marginRight: 10, color: '#3b82f6' }} />
          Matrículas
        </Title>
        <Text style={{ color: '#64748b' }}>Registro de matrículas y notas</Text>
      </div>

      {/* Stats */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Total</span>}
              value={matriculas.length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Aprobadas</span>}
              value={aprobadas}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Reprobadas</span>}
              value={reprobadas}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#ef4444' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Pendientes</span>}
              value={pendientes}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#f59e0b' }}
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
              {editandoId ? 'Editar Notas' : 'Nueva Matrícula'}
            </span>
          </Space>
        }
      >
        <Form form={form} layout="vertical" onFinish={guardar}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="id_estudiante" label="Estudiante"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Select
                  showSearch disabled={!!editandoId}
                  placeholder="Selecciona estudiante"
                  filterOption={(input, option) =>
                    String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {estudiantes.map(e => (
                    <Option key={e.id} value={e.id}>
                      {e.nombre} — {e.codigo}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="id_curso" label="Curso"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Select
                  showSearch disabled={!!editandoId}
                  placeholder="Selecciona curso"
                  filterOption={(input, option) =>
                    String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {cursos.map(c => (
                    <Option key={c.id} value={c.id}>{c.nombre}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="semestre" label="Semestre"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Select disabled={!!editandoId} placeholder="Selecciona semestre">
                  {SEMESTRES.map(s => <Option key={s} value={s}>{s}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="nota_parcial" label="Nota Parcial">
                <InputNumber
                  min={0} max={5} step={0.1}
                  style={{ width: '100%' }}
                  placeholder="0.0 — 5.0"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="nota_final" label="Nota Final">
                <InputNumber
                  min={0} max={5} step={0.1}
                  style={{ width: '100%' }}
                  placeholder="0.0 — 5.0"
                />
              </Form.Item>
            </Col>
          </Row>
          <Space>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
              {editandoId ? 'Actualizar' : 'Guardar matrícula'}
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
          placeholder="Buscar por estudiante, curso o semestre..."
          style={{ marginBottom: 16, maxWidth: 400 }}
          onChange={e => setBusqueda(e.target.value)}
          allowClear
        />
        <Table
          columns={columns}
          dataSource={filtrados}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showTotal: t => `${t} matrículas` }}
          size="middle"
        />
      </Card>
    </div>
  )
}