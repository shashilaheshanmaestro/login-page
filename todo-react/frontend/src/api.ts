import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

export interface Todo {
  _id: string
  title: string
  description?: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateTodoPayload {
  title: string
  description?: string
}

export interface UpdateTodoPayload {
  title?: string
  description?: string
  completed?: boolean
}

const api = axios.create({
  baseURL: BASE_URL,
})

export const todoApi = {
  getAll: () => api.get<Todo[]>('/todos').then((r) => r.data),
  getOne: (id: string) => api.get<Todo>(`/todos/${id}`).then((r) => r.data),
  create: (data: CreateTodoPayload) =>
    api.post<Todo>('/todos', data).then((r) => r.data),
  update: (id: string, data: UpdateTodoPayload) =>
    api.put<Todo>(`/todos/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/todos/${id}`),
}
