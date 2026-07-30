import clsx from 'clsx'
import { forwardRef } from 'react'
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

interface FieldProps {
  label: string
  error?: string
  hint?: string
  className?: string
}

export const TextField = forwardRef<
  HTMLInputElement,
  FieldProps & InputHTMLAttributes<HTMLInputElement>
>(function TextField({ label, error, hint, className, id, ...rest }, ref) {
  const inputId = id ?? rest.name
  return (
    <label className={clsx('field', className)} htmlFor={inputId}>
      <span className="field__label">{label}</span>
      <input
        ref={ref}
        id={inputId}
        className={clsx('field__control', error && 'field__control--error')}
        {...rest}
      />
      {hint && !error ? <span className="field__hint">{hint}</span> : null}
      {error ? <span className="field__error">{error}</span> : null}
    </label>
  )
})

export const SelectField = forwardRef<
  HTMLSelectElement,
  FieldProps & SelectHTMLAttributes<HTMLSelectElement>
>(function SelectField({ label, error, hint, className, id, children, ...rest }, ref) {
  const inputId = id ?? rest.name
  return (
    <label className={clsx('field', className)} htmlFor={inputId}>
      <span className="field__label">{label}</span>
      <select
        ref={ref}
        id={inputId}
        className={clsx('field__control', error && 'field__control--error')}
        {...rest}
      >
        {children}
      </select>
      {hint && !error ? <span className="field__hint">{hint}</span> : null}
      {error ? <span className="field__error">{error}</span> : null}
    </label>
  )
})

export const TextareaField = forwardRef<
  HTMLTextAreaElement,
  FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextareaField({ label, error, hint, className, id, ...rest }, ref) {
  const inputId = id ?? rest.name
  return (
    <label className={clsx('field', className)} htmlFor={inputId}>
      <span className="field__label">{label}</span>
      <textarea
        ref={ref}
        id={inputId}
        className={clsx('field__control', error && 'field__control--error')}
        {...rest}
      />
      {hint && !error ? <span className="field__hint">{hint}</span> : null}
      {error ? <span className="field__error">{error}</span> : null}
    </label>
  )
})
