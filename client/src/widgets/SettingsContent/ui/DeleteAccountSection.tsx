import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Loader2, Trash2, TriangleAlert } from "lucide-react";
import { deleteAccount } from "@/shared/api/user";
import { errorMessage } from "@/shared/api/errorMessage";
import { useAuth } from "@/features/auth/model/AuthContext";
import { SettingsCard } from "./SettingsCard";
import { PasswordInput } from "./PasswordInput";

export function DeleteAccountSection({ username }: { username?: string }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [understood, setUnderstood] = useState(false);
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: () => deleteAccount(password),
    onSuccess: () => {
      logout();
      queryClient.clear();
      navigate("/", { replace: true });
    },
  });

  function cancel() {
    setOpen(false);
    setPassword("");
    setUnderstood(false);
    mutation.reset();
  }

  return (
    <SettingsCard
      icon={TriangleAlert}
      tone="danger"
      title="Delete account"
      description="Permanently delete your account, your page, your links and your stats."
    >
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-100 bg-red-50/50 p-4">
          <p className="min-w-0 flex-1 text-sm leading-6 text-zinc-700">
            {username ? (
              <>
                Your page at <span className="font-semibold">/{username}</span> stops working right away and the username becomes free for others.
              </>
            ) : (
              "Your account and everything in it will be removed."
            )}{" "}
            This can't be undone.
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={15} aria-hidden />
            Delete account
          </button>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (password && understood) mutation.mutate();
          }}
          className="flex max-w-md flex-col gap-4"
        >
          <PasswordInput
            id="delete-password"
            label="Enter your password to confirm"
            autoComplete="current-password"
            value={password}
            onChange={(value) => {
              mutation.reset();
              setPassword(value);
            }}
          />
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={understood}
              onChange={(event) => setUnderstood(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-red-600"
            />
            I understand my page, links and stats will be deleted forever.
          </label>

          {mutation.isError && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
              {errorMessage(mutation.error, "Couldn't delete your account. Please try again.")}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={!password || !understood || mutation.isPending}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} aria-hidden />}
              {mutation.isPending ? "Deleting..." : "Delete my account"}
            </button>
            <button
              type="button"
              onClick={cancel}
              disabled={mutation.isPending}
              className="h-10 rounded-xl px-4 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </SettingsCard>
  );
}
