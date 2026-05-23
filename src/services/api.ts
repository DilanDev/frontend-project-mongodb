import axios from 'axios'
import type {
  Estudiante, Curso, Matricula,
  PromedioCarrera, TopEstudiante, CursoRiesgo
} from '../types'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
})

// ── Estudiantes ──────────────────────────────────────────────────
export const getEstudiantes  = ()     => api.get<Estudiante[]>('/estudiantes/')
export const getEstudiante   = (id: string) => api.get<Estudiante>(`/estudiantes/${id}`)
export const createEstudiante = (data: Estudiante) => api.post('/estudiantes/', data)
export const updateEstudiante = (id: string, data: Partial<Estudiante>) => api.put(`/estudiantes/${id}`, data)
export const deleteEstudiante = (id: string) => api.delete(`/estudiantes/${id}`)

// ── Cursos ───────────────────────────────────────────────────────
export const getCursos  = ()          => api.get<Curso[]>('/cursos/')
export const getCurso   = (id: string)  => api.get<Curso>(`/cursos/${id}`)
export const createCurso = (data: Curso) => api.post('/cursos/', data)
export const updateCurso = (id: string, data: Partial<Curso>) => api.put(`/cursos/${id}`, data)
export const deleteCurso = (id: string) => api.delete(`/cursos/${id}`)

// ── Matrículas ───────────────────────────────────────────────────
export const getMatriculas  = ()           => api.get<Matricula[]>('/matriculas/')
export const getMatricula   = (id: string)   => api.get<Matricula>(`/matriculas/${id}`)
export const createMatricula = (data: Matricula) => api.post('/matriculas/', data)
export const updateMatricula = (id: string, data: Partial<Matricula>) => api.put(`/matriculas/${id}`, data)
export const deleteMatricula = (id: string) => api.delete(`/matriculas/${id}`)

// ── Reportes ─────────────────────────────────────────────────────
export const getPromedioCarrera = () => api.get<PromedioCarrera[]>('/reportes/promedio-por-carrera')
export const getTopEstudiantes  = () => api.get<TopEstudiante[]>('/reportes/top-estudiantes')
export const getCursosRiesgo    = () => api.get<CursoRiesgo[]>('/reportes/cursos-en-riesgo')