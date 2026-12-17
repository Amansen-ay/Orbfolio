import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useBlocker } from "react-router-dom";
import { Country, State } from "country-state-city";
import { AtSign, Calendar, ExternalLink, Loader2, Mail, MapPin, User as UserIcon, X } from "lucide-react";
import { Select } from "@/shared/ui/Select";
import { DatePicker } from "@/shared/ui/DatePicker";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { updateProfile, uploadAvatar } from "@/shared/api/user";
import { errorMessage } from "@/shared/api/errorMessage";
import { displayProfileUrl, publicProfileUrl, PUBLIC_DOMAIN } from "@/shared/config/site";
import {
  MAX_BIO,
  MAX_DISPLAY_NAME,
  MAX_USERNAME,
  changedKeys,
  fieldsToSave,
  formFromUser,
  locationLabel,
  validate,
  youngestBirthday,
  type CurrentUser,
  type ProfileForm,
} from "../model/profileForm";
import { AvatarField } from "./AvatarField";

const countryOptions = Country.getAllCountries().map((country) => ({ value: country.isoCode, label: country.name }));
const OLDEST_BIRTHDAY = new Date(1900, 0, 1);
const DEFAULT_MONTH = new Date(2000, 0, 1);

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-bold text-zinc-900">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  count,
  max,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  count?: number;
  max?: number;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-zinc-800">
          {label}
        </label>
        {max !== undefined && count !== undefined && (
          <span className={`text-xs tabular-nums ${count > max ? "text-red-600" : "text-zinc-400"}`}>
            {count}/{max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>
      ) : null}
    </div>
  );
}

const inputClass = (invalid: boolean) =>
  `w-full rounded-xl border bg-white px-3.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:ring-4 ${
    invalid ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-zinc-200 focus:border-orange-400 focus:ring-orange-100"
  }`;

function ReadOnlyRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
        <Icon size={15} aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="truncate text-sm font-medium text-zinc-900">{value}</p>
      </div>
    </div>
  );
}

/** The profile form for a loaded user. Remount it (new key) to reset it to freshly saved values. */
export function ProfileEditor({ user, justSaved, onSaved }: { user: CurrentUser; justSaved: boolean; onSaved: () => void }) {
  const queryClient = useQueryClient();
  const saved = useMemo(() => formFromUser(user), [user]);
  const [form, setForm] = useState<ProfileForm>(saved);
  const [avatar, setAvatar] = useState<{ file: File; url: string } | null>(null);
  const [avatarError, setAvatarError] = useState<string>();
  const [showErrors, setShowErrors] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const changed = changedKeys(form, saved);
  const isDirty = changed.length > 0 || avatar !== null;
  const errors = validate(form);
  const hasErrors = Object.keys(errors).length > 0;
  const visibleErrors = showErrors ? errors : {};

  const states = useMemo(() => (form.countryCode ? State.getStatesOfCountry(form.countryCode) : []), [form.countryCode]);
  const stateOptions = useMemo(() => states.map((state) => ({ value: state.isoCode, label: state.name })), [states]);

  // Free the preview image when it's replaced or the page closes.
  useEffect(() => {
    if (!avatar) return;
    return () => URL.revokeObjectURL(avatar.url);
  }, [avatar]);

  // Warn before closing the tab, and ask before moving to another app page, with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => isDirty && currentLocation.pathname !== nextLocation.pathname);

  const save = useMutation({
    mutationFn: async () => {
      // Photo first: if it fails, nothing else has changed yet.
      if (avatar) await uploadAvatar(avatar.file);
      const fields = fieldsToSave(form, saved);
      if (Object.keys(fields).length > 0) await updateProfile(fields);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["current-user"] });
      onSaved();
    },
  });

  function update(patch: Partial<ProfileForm>) {
    save.reset();
    setForm((current) => ({ ...current, ...patch }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (hasErrors) {
      setShowErrors(true);
      return;
    }
    save.mutate();
  }

  function discard() {
    setConfirmDiscard(false);
    setForm(saved);
    setAvatar(null);
    setAvatarError(undefined);
    setShowErrors(false);
    save.reset();
  }

  const name = form.displayName.trim() || user.displayName || "Your name";
  const location = locationLabel(form);
  const usernameChanged = changed.includes("username");
  const accountName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const memberSince = user.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : undefined;

  return (
    <form onSubmit={submit} noValidate className="stagger-in flex flex-col gap-5">
      {/* Header with actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Profile</h1>
          <p className="mt-0.5 text-sm text-zinc-500">This is what visitors see at the top of your page.</p>
        </div>
        <div className="flex items-center gap-2">
          {justSaved && !isDirty && <span className="text-sm font-medium text-green-700" role="status">Saved</span>}
          {isDirty && <span className="hidden text-sm text-zinc-500 sm:inline">Unsaved changes</span>}
          <button
            type="button"
            disabled={!isDirty || save.isPending}
            onClick={() => setConfirmDiscard(true)}
            className="h-10 rounded-xl border border-zinc-200 px-4 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Discard
          </button>
          <button
            type="submit"
            disabled={!isDirty || save.isPending}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-orange-500 px-5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {save.isPending && <Loader2 size={15} className="animate-spin" />}
            {save.isPending ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>

      {save.isError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMessage(save.error, "Couldn't save your profile. Please try again.")}
        </p>
      )}
      {showErrors && hasErrors && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          Fix the highlighted fields, then save again.
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          <Card title="Profile photo" description="A clear photo of your face or logo works best.">
            <AvatarField
              src={avatar?.url ?? user.avatar}
              name={name}
              isChanged={avatar !== null}
              error={avatarError}
              onPick={(file) => {
                setAvatarError(undefined);
                save.reset();
                setAvatar({ file, url: URL.createObjectURL(file) });
              }}
              onError={setAvatarError}
              onUndo={() => setAvatar(null)}
            />
          </Card>

          <Card title="Public details" description="Shown on your page.">
            <Field id="displayName" label="Display name" count={form.displayName.length} max={MAX_DISPLAY_NAME} error={visibleErrors.displayName}>
              <input
                id="displayName"
                value={form.displayName}
                maxLength={MAX_DISPLAY_NAME + 10}
                onChange={(event) => update({ displayName: event.target.value })}
                aria-invalid={Boolean(visibleErrors.displayName)}
                aria-describedby={visibleErrors.displayName ? "displayName-error" : undefined}
                className={`${inputClass(Boolean(visibleErrors.displayName))} h-11`}
                placeholder="Your name"
              />
            </Field>

            <Field
              id="username"
              label="Username"
              error={visibleErrors.username}
              hint={
                usernameChanged ? (
                  <span className="text-amber-700">Your page link will change. Links you've already shared with the old username will stop working.</span>
                ) : (
                  <>Your page link: {displayProfileUrl(form.username.trim().toLowerCase() || "username")}</>
                )
              }
            >
              <div
                className={`flex h-11 items-center overflow-hidden rounded-xl border bg-white transition focus-within:ring-4 ${
                  visibleErrors.username
                    ? "border-red-300 focus-within:border-red-400 focus-within:ring-red-100"
                    : "border-zinc-200 focus-within:border-orange-400 focus-within:ring-orange-100"
                }`}
              >
                <span className="flex h-full shrink-0 items-center border-r border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500">
                  {PUBLIC_DOMAIN}/
                </span>
                <input
                  id="username"
                  value={form.username}
                  maxLength={MAX_USERNAME}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(event) => update({ username: event.target.value.replace(/\s/g, "") })}
                  aria-invalid={Boolean(visibleErrors.username)}
                  aria-describedby={visibleErrors.username ? "username-error" : undefined}
                  className="h-full min-w-0 flex-1 px-3 text-sm text-zinc-900 outline-none"
                />
              </div>
            </Field>

            <Field id="bio" label="Bio" count={form.bio.length} max={MAX_BIO} error={visibleErrors.bio} hint="A line or two about you or what you do.">
              <textarea
                id="bio"
                value={form.bio}
                rows={3}
                onChange={(event) => update({ bio: event.target.value })}
                aria-invalid={Boolean(visibleErrors.bio)}
                aria-describedby={visibleErrors.bio ? "bio-error" : undefined}
                className={`${inputClass(Boolean(visibleErrors.bio))} resize-none py-2.5 leading-6`}
                placeholder="Designer and photographer based in Mumbai."
              />
            </Field>
          </Card>

          <Card title="Location" description="Shown on templates that include it. You can hide it in Appearance.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Country"
                placeholder="Select your country"
                searchPlaceholder="Search countries..."
                options={countryOptions}
                value={form.countryCode}
                onChange={(code) => update({ countryCode: code, stateCode: "" })}
              />
              <Select
                label="State"
                placeholder={form.countryCode ? "Select your state" : "Select a country first"}
                searchPlaceholder="Search states..."
                options={stateOptions}
                value={form.stateCode}
                onChange={(code) => update({ stateCode: code })}
                disabled={!form.countryCode || stateOptions.length === 0}
                emptyMessage="No states found"
                error={visibleErrors.stateCode}
              />
            </div>
            {form.countryCode && (
              <button
                type="button"
                onClick={() => update({ countryCode: "", stateCode: "" })}
                className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-zinc-500 transition hover:text-zinc-800"
              >
                <X size={14} aria-hidden />
                Clear location
              </button>
            )}
          </Card>

          <Card title="Birthday" description="Not shown on your page.">
            <DatePicker
              label="Date of birth"
              value={form.dateOfBirth}
              onChange={(date) => date && update({ dateOfBirth: date })}
              minDate={OLDEST_BIRTHDAY}
              maxDate={youngestBirthday()}
              defaultMonth={form.dateOfBirth ?? DEFAULT_MONTH}
              error={visibleErrors.dateOfBirth}
              hint="You must be at least 13 years old."
            />
          </Card>
        </div>

        {/* Summary */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-5">
          <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="h-16 bg-[linear-gradient(135deg,#fed7aa,#fb923c)]" />
            <div className="-mt-10 flex flex-col items-center px-5 pb-5 text-center">
              <div className="h-20 w-20 overflow-hidden rounded-full bg-orange-100 ring-4 ring-white">
                {avatar?.url || user.avatar ? (
                  <img src={avatar?.url ?? user.avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-xl font-bold text-orange-600">
                    {name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <p className="mt-3 max-w-full truncate text-lg font-bold text-zinc-900">{name}</p>
              <p className="max-w-full truncate text-sm text-zinc-500">@{form.username.trim().toLowerCase() || "username"}</p>
              {form.bio.trim() && <p className="mt-3 line-clamp-3 text-sm leading-6 text-zinc-600">{form.bio.trim()}</p>}
              {location && (
                <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                  <MapPin size={13} aria-hidden />
                  {location}
                </p>
              )}
              {user.username && (
                <a
                  href={publicProfileUrl(user.username)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-xl border border-orange-200 px-3 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                >
                  View my page
                  <ExternalLink size={14} aria-hidden />
                </a>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-zinc-900">Account</h2>
            <p className="mt-0.5 text-sm text-zinc-500">Private, never shown on your page.</p>
            <div className="mt-3 divide-y divide-zinc-100">
              {user.email && <ReadOnlyRow icon={Mail} label="Email" value={user.email} />}
              {accountName && <ReadOnlyRow icon={UserIcon} label="Name on account" value={accountName} />}
              {user.username && <ReadOnlyRow icon={AtSign} label="Current username" value={user.username} />}
              {memberSince && <ReadOnlyRow icon={Calendar} label="Member since" value={memberSince} />}
            </div>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        tone="danger"
        title="Discard your changes?"
        description="Your profile goes back to how it was at your last save."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        onConfirm={discard}
        onCancel={() => setConfirmDiscard(false)}
      />
      <ConfirmDialog
        open={blocker.state === "blocked"}
        title="Leave without saving?"
        description="You have unsaved changes to your profile. Save them first, or leave and lose them."
        confirmLabel="Leave without saving"
        cancelLabel="Keep editing"
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </form>
  );
}
