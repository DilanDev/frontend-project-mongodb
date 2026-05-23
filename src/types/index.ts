export interface Estudiante {
  id?: string
  nombre: string
  codigo: string
  carrera: string
  email: string
  fecha_ingreso: string
}

export interface Evaluacion {
  nombre: string
  porcentaje: number
}

export interface Curso {
  id?: string
  nombre: string
  creditos: number
  docente: string
  semestre: string
  evaluaciones: Evaluacion[]
}

export interface Matricula {
  id?: string
  id_estudiante: string
  id_curso: string
  semestre: string
  nota_parcial: number | null
  nota_final: number | null
}

export interface PromedioCarrera {
  carrera: string
  promedio: number
  total_estudiantes: number
}

export interface TopEstudiante {
  nombre: string
  carrera: string
  promedio: number
  cursos_aprobados: number
}

export interface CursoRiesgo {
  curso: string
  semestre: string
  estudiantes_en_riesgo: number
}