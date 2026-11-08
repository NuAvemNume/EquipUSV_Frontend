import type { FormEventHandler } from "react";
import { Button, Field, Icon } from "../ui";

interface LoginFormProps {
  error: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onForgotPassword: () => void;
}

export default function LoginForm({ error, onSubmit, onForgotPassword }: LoginFormProps) {
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      <Field label="Institutional email" name="email" type="email" placeholder="name@usv.ro" required />
      {error && (
        <div className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700" role="alert">
          <Icon name="alert" className="size-5 shrink-0" />{error}
        </div>
      )}
      <Field label="Password" name="password" type="password" placeholder="At least 8 characters" minLength={8} required />
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-slate-600"><input type="checkbox" className="accent-teal-700" /> Remember me</label>
        <button type="button" onClick={onForgotPassword} className="font-semibold text-teal-700 hover:underline">Forgot password?</button>
      </div>
      <Button className="w-full" type="submit">Sign in <Icon name="arrow" /></Button>
    </form>
  );
}
