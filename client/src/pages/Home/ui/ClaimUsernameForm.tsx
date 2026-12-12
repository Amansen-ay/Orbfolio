import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PUBLIC_DOMAIN } from "@/shared/config/site";

type ClaimUsernameFormProps = {
  dark?: boolean;
};

export function ClaimUsernameForm({ dark = false }: ClaimUsernameFormProps) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const clean = username.trim().toLowerCase();
    navigate(clean ? `/register?username=${encodeURIComponent(clean)}` : "/register");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`
        flex w-full max-w-md items-center gap-2 rounded-full p-1.5 pl-5
        ${dark
          ? "border border-zinc-700 bg-zinc-800/80"
          : "border border-orange-200 bg-white shadow-[0_12px_40px_rgba(251,146,60,0.15)]"}
      `}
    >
      <span className={`shrink-0 text-sm font-medium ${dark ? "text-zinc-400" : "text-zinc-400"}`}>
        {PUBLIC_DOMAIN}/
      </span>

      <input
        value={username}
        onChange={(event) => setUsername(event.target.value.replace(/[^a-zA-Z0-9_.-]/g, ""))}
        placeholder="yourname"
        aria-label="Choose your username"
        maxLength={30}
        className={`
          min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none
          ${dark ? "text-white placeholder:text-zinc-500" : "text-zinc-900 placeholder:text-zinc-300"}
        `}
      />

      <button
        type="submit"
        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:brightness-110"
      >
        Claim it <ArrowRight size={16} />
      </button>
    </form>
  );
}
