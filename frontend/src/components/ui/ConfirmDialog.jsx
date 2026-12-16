import { FaExclamationTriangle } from "react-icons/fa";
import Modal from "./Modal";
import Button from "./Button";

/**
 * Reusable confirmation dialog for destructive actions such as deleting records.
 */
function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  message = "Are you sure you want to delete this item? This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button
            variant="outline"
            size="medium"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant="danger"
            size="medium"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
          <FaExclamationTriangle size={16} />
        </div>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {message}
        </p>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
