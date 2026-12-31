import { useEffect, useRef, type ReactNode } from 'react'

/** Asks before something that cannot be undone. Cancel has the focus, so a stray Enter does no harm. */
export function Confirm({ title, children, action, onConfirm, onCancel }: { title: string; children: ReactNode; action: string; onConfirm(): void; onCancel(): void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current!.showModal(), [])
  return (
    <dialog className="popup" ref={dialog} role="alertdialog" aria-label={title} onClose={onCancel}>
      <h2>{title}</h2>
      {children}
      <p className="actions">
        <button className="button" autoFocus onClick={() => dialog.current!.close()}>Cancelar</button>
        <button className="danger" onClick={() => { onConfirm(); dialog.current!.close() }}>{action}</button>
      </p>
    </dialog>
  )
}
