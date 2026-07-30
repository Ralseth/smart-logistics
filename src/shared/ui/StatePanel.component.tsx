import { Button } from './Button.component'

interface StatePanelProps {
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ title, description, actionLabel, onAction }: StatePanelProps) {
  return (
    <div className="state-panel">
      <h3 className="state-panel__title">{title}</h3>
      {description ? <p className="state-panel__desc">{description}</p> : null}
      {actionLabel && onAction ? (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}

export function ErrorState({ title, description, actionLabel, onAction }: StatePanelProps) {
  return (
    <div className="state-panel state-panel--error">
      <h3 className="state-panel__title">{title}</h3>
      {description ? <p className="state-panel__desc">{description}</p> : null}
      {actionLabel && onAction ? (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
