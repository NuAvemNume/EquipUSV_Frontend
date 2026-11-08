import type { FormEvent } from "react";
import { Button, Field, ModalShell } from "../ui";

interface PasswordResetModalProps {
  onClose: () => void;
  onSubmit: () => void;
}

export default function PasswordResetModal({ onClose, onSubmit }: PasswordResetModalProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <ModalShell title="Reset your password" eyebrow="Account recovery" onClose={onClose}>
      <form className="p-6" onSubmit={handleSubmit}>
        <p className="mb-5 text-sm leading-6 text-slate-500">Enter your institutional email and we’ll send a secure reset link valid for 30 minutes.</p>
        <Field label="Institutional email" name="email" type="email" placeholder="name@usv.ro" required />
        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Send reset link</Button>
        </div>
      </form>
    </ModalShell>
  );
}
