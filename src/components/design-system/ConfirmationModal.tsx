import type { ReactNode } from "react";
import Button from "./Button";
import { ModalShell } from "../ui";

interface ConfirmationModalProps {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onClose: () => void;
  onConfirm: () => void;
  destructive?: boolean;
}

export default function ConfirmationModal({
  title,
  eyebrow,
  children,
  confirmLabel,
  cancelLabel = "Go back",
  onClose,
  onConfirm,
  destructive = false,
}: ConfirmationModalProps) {
  return (
    <ModalShell title={title} eyebrow={eyebrow} onClose={onClose}>
      <div className="p-6">
        {children}
        <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button variant="secondary" onClick={onClose}>{cancelLabel}</Button>
          <Button variant={destructive ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </ModalShell>
  );
}
