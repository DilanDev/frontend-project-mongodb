import { useEffect, useState } from 'react'
import {
  Table, Button, Form, Input, Select, DatePicker,
  Card, Space, Popconfirm, Tag, Statistic, Row, Col, Typography, message
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  UserOutlined, TeamOutlined, BookOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { getEstudiantes, createEstudiante, updateEstudiante, deleteEstudiante } from '../services/api'
import type { Estudiante } from '../types'

const { Title, Text } = Typography
const { Option } = Select

const CARRERAS = [
  'Ingeniería de Sistemas', 'Ingeniería Industrial',
  'Administración', 'Contaduría', 'Derecho'
]

const CARRERA_COLORS: Record<string, string> = {
  'Ingeniería de Sistemas':  'blue',
  'Ingeniería Industrial':   'cyan',
  'Administración':          'purple',
  'Contaduría':              'green',
  'Derecho':                 'orange',
}

export default function Estudiantes() {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([])
  const [loading, setLoading]         = useState(false)
  const [editandoId, setEditandoId]   = useState<string | null>(null)
  const [busqueda, setBusqueda]       = useState('')
  const [form]                        = Form.useForm()
  const [msgApi, contextHolder]       = message.useMessage()

  useEffect(() => { cargar() }, [])

  async function cargar() {
    setLoading(true)
    try {
      const res = await getEstudiantes()
      setEstudiantes(res.data)
    } catch {
      msgApi.error('Error al cargar estudiantes')
    } finally {
      setLoading(false)
    }
  }

  async function guardar(values: any) {
    try {
      const datos: Estudiante = {
        ...values,
        fecha_ingreso: values.fecha_ingreso
      }
      if (editandoId) {
        await updateEstudiante(editandoId, datos)
        msgApi.success('Estudiante actualizado')
      } else {
        await createEstudiante(datos)
        msgApi.success('Estudiante creado')
      }
      form.resetFields()
      setEditandoId(null)
      cargar()
    } catch {
      msgApi.error('Error al guardar')
    }
  }

  function editar(e: Estudiante) {
    form.setFieldsValue({
      ...e,
      fecha_ingreso: e.fecha_ingreso
    })
    setEditandoId(e.id!)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function eliminar(id: string) {
    try {
      await deleteEstudiante(id)
      msgApi.success('Estudiante eliminado')
      cargar()
    } catch {
      msgApi.error('Error al eliminar')
    }
  }

  function cancelar() {
    form.resetFields()
    setEditandoId(null)
  }

  const filtrados = estudiantes.filter(e =>
    e.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    e.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
    e.carrera.toLowerCase().includes(busqueda.toLowerCase())
  )

  const columns: ColumnsType<Estudiante> = [
    {
      title: 'Código', dataIndex: 'codigo', width: 110,
      render: v => <span className="mono" style={{ color: '#60a5fa', fontSize: 12 }}>{v}</span>
    },
    {
      title: 'Nombre', dataIndex: 'nombre',
      render: v => <Text strong style={{ color: '#f1f5f9' }}>{v}</Text>
    },
    {
      title: 'Carrera', dataIndex: 'carrera',
      render: v => <Tag color={CARRERA_COLORS[v] ?? 'default'}>{v}</Tag>
    },
    {
      title: 'Email', dataIndex: 'email',
      render: v => <Text style={{ color: '#94a3b8', fontSize: 13 }}>{v}</Text>
    },
    {
      title: 'Ingreso', dataIndex: 'fecha_ingreso', width: 110,
      render: v => <span className="mono" style={{ color: '#64748b', fontSize: 12 }}>{v}</span>
    },
    {
      title: 'Acciones', width: 130, align: 'center',
      render: (_, record) => (
        <Space>
          <Button
            size="small" type="text" icon={<EditOutlined />}
            style={{ color: '#fbbf24' }}
            onClick={() => editar(record)}
          />
          <Popconfirm
            title="¿Eliminar estudiante?"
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
          <TeamOutlined style={{ marginRight: 10, color: '#3b82f6' }} />
          Estudiantes
        </Title>
        <Text style={{ color: '#64748b' }}>Gestión del registro estudiantil</Text>
      </div>

      {/* Stats */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Total estudiantes</span>}
              value={estudiantes.length}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Carreras activas</span>}
              value={[...new Set(estudiantes.map(e => e.carrera))].length}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#8b5cf6' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title={<span style={{ color: '#64748b' }}>Ing. Sistemas</span>}
              value={estudiantes.filter(e => e.carrera === 'Ingeniería de Sistemas').length}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#10b981' }}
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
              {editandoId ? 'Editar Estudiante' : 'Nuevo Estudiante'}
            </span>
          </Space>
        }
      >
        <Form form={form} layout="vertical" onFinish={guardar}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="nombre" label="Nombre completo"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input placeholder="Ej: Carlos García" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="codigo" label="Código"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input placeholder="EST0001" className="mono" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="carrera" label="Carrera"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Select placeholder="Selecciona carrera">
                  {CARRERAS.map(c => <Option key={c} value={c}>{c}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="email" label="Email"
                rules={[{ required: true, type: 'email', message: 'Email inválido' }]}>
                <Input placeholder="correo@universidad.edu.co" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="fecha_ingreso" label="Fecha de ingreso"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input type="date" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Space>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
              {editandoId ? 'Actualizar' : 'Guardar estudiante'}
            </Button>
            {editandoId && (
              <Button onClick={cancelar}>Cancelar</Button>
            )}
          </Space>
        </Form>
      </Card>

      {/* Tabla */}
      <Card bordered={false}>
        <Input.Search
          placeholder="Buscar por nombre, código o carrera..."
          style={{ marginBottom: 16, maxWidth: 400 }}
          onChange={e => setBusqueda(e.target.value)}
          allowClear
        />
        <Table
          columns={columns}
          dataSource={filtrados}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showTotal: t => `${t} estudiantes` }}
          size="middle"
        />
      </Card>
    </div>
  )
}