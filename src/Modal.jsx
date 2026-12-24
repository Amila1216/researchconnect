import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export function Modal({ title, children, close }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className="rc-modal"
      aria-labelledby="rc-modal-title"
      ref={ref}
      onCancel={close}
      onClick={(event) => {
        if (event.target === ref.current) close()
      }}
    >
      <div>
        <header>
          <h2 id="rc-modal-title">{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        <i className="rc-line" />
        {children}
      </div>
    </dialog>
  )
}
