import Modal from './Modal'

export default function ConfirmDialog({ open, title = 'Confirm', message, confirmText = 'Delete', onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>
            <i className="fa-solid fa-trash"></i> {confirmText}
          </button>
        </>
      }
    >
      <p style={{ color: 'var(--text-muted)' }}>{message}</p>
    </Modal>
  )
}
