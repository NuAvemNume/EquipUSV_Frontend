import type { FormEventHandler } from "react";
import { Button, Field, Icon } from "../ui";

interface RegisterFormProps {
  error: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

export default function RegisterForm({ error, onSubmit }: RegisterFormProps) {
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      <Field label="Institutional email" name="email" type="email" placeholder="name@usv.ro" required />
      {error && (
        <div className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700" role="alert">
          <Icon name="alert" className="size-5 shrink-0" />{error}
        </div>
      )}
      <Field label="University ID number" name="id" placeholder="e.g. 20241234" required />
      <Field label="Password" name="password" type="password" placeholder="At least 8 characters" minLength={8} required />
      <Button className="w-full" type="submit">Create account <Icon name="arrow" /></Button>
    </form>
  );
}
