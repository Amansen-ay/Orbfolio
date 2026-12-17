import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, KeyRound, Loader2 } from "lucide-react";
import { changePassword } from "@/shared/api/user";
import { errorMessage } from "@/shared/api/errorMessage";
import { SettingsCard } from "./SettingsCard";
import { PasswordInput } from "./PasswordInput";

const MIN_LENGTH = 8;

/** Same rules the server checks. */
function newPasswordProblem(password: string) {
  if (password.length < MIN_LENGTH) return `Use at least ${MIN_LENGTH} characters.`;
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) return "Use a mix of letters and numbers.";
  return undefined;
}

export function PasswordSection() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const mutation = useMutation({
    mutationFn: () => changePassword(current, next),
    onSuccess: () => {
      setCurrent("");
      setNext("");
      setConfirm("");
      setShowErrors(false);
    },
  });

  const errors = {
    current: current ? undefined : "Enter your current password.",
    next: newPasswordProblem(next),
    confirm: confirm === next ? undefined : "The passwords don't match.",
  };
  const hasErrors = Boolean(errors.current || errors.next || errors.confirm);

  function change(setter: (value: string) => void) {
    return (value: string) => {
      if (mutation.isSuccess || mutation.isError) mutation.reset();
      setter(value);
    };
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (hasErrors) {
      setShowErrors(true);
      return;
    }
    mutation.mutate();
  }

  return (
    <SettingsCard icon={KeyRound} title="Password" description="Use a password you don't use anywhere else.">
      <form onSubmit={submit} noValidate className="flex max-w-md flex-col gap-4">
        <PasswordInput
          id="current-password"
          label="Current password"
          autoComplete="current-password"
          value={current}
          onChange={change(setCurrent)}
          error={showErrors ? errors.current : undefined}
        />
        <PasswordInput
          id="new-password"
          label="New password"
          autoComplete="new-password"
          value={next}
          onChange={change(setNext)}
          error={showErrors ? errors.next : undefined}
          hint={`At least ${MIN_LENGTH} characters, with letters and numbers.`}
        />
        <PasswordInput
          id="confirm-password"
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={change(setConfirm)}
          error={showErrors ? errors.confirm : undefined}
        />

        {mutation.isError && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
            {errorMessage(mutation.error, "Couldn't change your password. Please try again.")}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={mutation.isPending || (!current && !next && !confirm)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {mutation.isPending && <Loader2 size={15} className="animate-spin" />}
            {mutation.isPending ? "Updating..." : "Update password"}
          </button>
          {mutation.isSuccess && (
            <span role="status" className="inline-flex items-center gap-1 text-sm font-medium text-green-700">
              <Check size={15} aria-hidden />
              Password updated
            </span>
          )}
        </div>
      </form>
    </SettingsCard>
  );
}
