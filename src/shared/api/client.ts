import { API_BASE_URL } from '@/shared/config/api'
import type { ProblemDetail, ValidationProblem } from '@/shared/types/auction'

export class ApiError extends Error {
  status: number
  body: ProblemDetail | ValidationProblem

  constructor(status: number, body: ProblemDetail | ValidationProblem) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }

  get isValidation(): boolean {
    return this.status === 422
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!response.ok) {
    let body: ProblemDetail | ValidationProblem
    try {
      body = (await response.json()) as ProblemDetail | ValidationProblem
    } catch {
      body = {
        code: 'unknown_error',
        title: 'Ошибка',
        message: `HTTP ${response.status}`,
      }
    }
    throw new ApiError(response.status, body)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
