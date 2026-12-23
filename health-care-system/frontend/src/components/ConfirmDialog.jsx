import Modal from "./Modal";

export default function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <Modal title="Please confirm" onClose={onCancel} width={360}>
      <p className="confirm-message">{message}</p>
      <div className="form-actions">
        <button className="btn btn-outline" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn-danger" onClick={onConfirm}>
          Delete
        </button>
      </div>
    </Modal>
  );
}
