import React, { useState, useEffect, useCallback } from 'react'
import { todoApi, Todo, CreateTodoPayload } from './api'
import './App.css'

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')

  const fetchTodos = useCallback(async () => {
    try {
      setError(null)
      const data = await todoApi.getAll()
      setTodos(data)
    } catch {
      setError('Failed to load todos. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTodos()
  }, [fetchTodos])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    setSubmitting(true)
    try {
      const payload: CreateTodoPayload = { title: newTitle.trim() }
      if (newDescription.trim()) payload.description = newDescription.trim()
      const todo = await todoApi.create(payload)
      setTodos((prev) => [todo, ...prev])
      setNewTitle('')
      setNewDescription('')
    } catch {
      setError('Failed to create todo.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggle = async (todo: Todo) => {
    try {
      const updated = await todoApi.update(todo._id, {
        completed: !todo.completed,
      })
      setTodos((prev) => prev.map((t) => (t._id === updated._id ? updated : t)))
    } catch {
      setError('Failed to update todo.')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await todoApi.delete(id)
      setTodos((prev) => prev.filter((t) => t._id !== id))
    } catch {
      setError('Failed to delete todo.')
    }
  }

  const startEdit = (todo: Todo) => {
    setEditingId(todo._id)
    setEditTitle(todo.title)
  }

  const handleEditSave = async (id: string) => {
    if (!editTitle.trim()) return
    try {
      const updated = await todoApi.update(id, { title: editTitle.trim() })
      setTodos((prev) => prev.map((t) => (t._id === updated._id ? updated : t)))
      setEditingId(null)
    } catch {
      setError('Failed to update todo.')
    }
  }

  const pending = todos.filter((t) => !t.completed)
  const completed = todos.filter((t) => t.completed)

  return (
    <div className="app">
      <header className="app-header">
        <h1>Todo App</h1>
        <p className="subtitle">Stay organized, stay productive</p>
      </header>

      <main className="app-main">
        <form className="todo-form" onSubmit={handleCreate}>
          <div className="form-group">
            <input
              type="text"
              className="input"
              placeholder="What needs to be done?"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              disabled={submitting}
              maxLength={200}
            />
          </div>
          <div className="form-group">
            <input
              type="text"
              className="input input-sm"
              placeholder="Description (optional)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              disabled={submitting}
              maxLength={1000}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || !newTitle.trim()}
          >
            {submitting ? 'Adding...' : 'Add Todo'}
          </button>
        </form>

        {error && (
          <div className="error-banner" role="alert">
            {error}
            <button className="dismiss-btn" onClick={() => setError(null)}>
              ×
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading todos...</div>
        ) : (
          <>
            <div className="stats">
              <span>{pending.length} pending</span>
              <span className="divider">·</span>
              <span>{completed.length} completed</span>
            </div>

            {todos.length === 0 ? (
              <div className="empty-state">
                <p>No todos yet. Add one above!</p>
              </div>
            ) : (
              <ul className="todo-list">
                {todos.map((todo) => (
                  <li
                    key={todo._id}
                    className={`todo-item${todo.completed ? ' completed' : ''}`}
                  >
                    <input
                      type="checkbox"
                      className="todo-checkbox"
                      checked={todo.completed}
                      onChange={() => handleToggle(todo)}
                    />
                    <div className="todo-content">
                      {editingId === todo._id ? (
                        <div className="edit-row">
                          <input
                            className="input edit-input"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleEditSave(todo._id)
                              if (e.key === 'Escape') setEditingId(null)
                            }}
                            autoFocus
                          />
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => handleEditSave(todo._id)}
                          >
                            Save
                          </button>
                          <button
                            className="btn btn-sm btn-ghost"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="todo-title">{todo.title}</span>
                          {todo.description && (
                            <span className="todo-description">
                              {todo.description}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    <div className="todo-actions">
                      {editingId !== todo._id && (
                        <button
                          className="btn btn-sm btn-ghost"
                          onClick={() => startEdit(todo)}
                          title="Edit"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(todo._id)}
                        title="Delete"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
