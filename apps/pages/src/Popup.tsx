import { useEffect, useRef } from 'react'

/** Shows a failure from anywhere in the app in the same popup. */
export const report = (message: string) => dispatchEvent(new CustomEvent('brain-error', { detail: message }))

export const messageOf = (error: unknown) => (error as Error).message.replace(/^Error invoking remote method '[^']*': (Error: )?/, '')

export function Popup({ message, onClose }: { message: string; onClose(): void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opened = useRef(0)
  useEffect(() => {
    opened.current = Date.now()
    dialog.current!.showModal()
  }, [])
  // The Enter that caused the error lands on OK the moment it gets focus, and a keyboard click has detail 0.
  const close = (event: { detail: number }) => {
    if (event.detail === 0 && Date.now() - opened.current < 400) return
    dialog.current!.close()
  }
  return (
    <dialog className="popup" ref={dialog} role="alertdialog" aria-label="Aviso" onClose={onClose}>
      <p>{message}</p>
      <button className="primary" autoFocus onClick={close}>OK</button>
    </dialog>
  )
}
