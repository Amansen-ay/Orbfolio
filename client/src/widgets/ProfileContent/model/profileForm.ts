import { Country, State } from "country-state-city";
import { isReservedUsername } from "@/shared/config/site";
import type { ProfileFields } from "@/shared/api/user";

// Same limits the server checks.
export const MAX_DISPLAY_NAME = 50;
export const MAX_BIO = 160;
export const MIN_USERNAME = 3;
export const MAX_USERNAME = 30;
export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export type CurrentUser = {
  firstName?: string;
  lastName?: string;
  email?: string;
  username?: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  country?: string;
  state?: string;
  dateOfBirth?: string;
  isPublic?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ProfileForm = {
  displayName: string;
  username: string;
  bio: string;
  /** ISO codes, as the location pickers use them. Saved as names, like onboarding does. */
  countryCode: string;
  stateCode: string;
  dateOfBirth: Date | null;
};

export type ProfileErrors = Partial<Record<keyof ProfileForm, string>>;

/** The birthday stored at UTC midnight, as a local calendar date. */
function birthdayFromServer(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function formFromUser(user: CurrentUser): ProfileForm {
  const country = user.country ? Country.getAllCountries().find((item) => item.name === user.country) : undefined;
  const state =
    country && user.state ? State.getStatesOfCountry(country.isoCode).find((item) => item.name === user.state) : undefined;
  return {
    displayName: user.displayName ?? "",
    username: user.username ?? "",
    bio: user.bio ?? "",
    countryCode: country?.isoCode ?? "",
    stateCode: state?.isoCode ?? "",
    dateOfBirth: birthdayFromServer(user.dateOfBirth),
  };
}

function sameDay(a: Date | null, b: Date | null) {
  if (!a || !b) return a === b;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function changedKeys(form: ProfileForm, saved: ProfileForm) {
  return (Object.keys(form) as (keyof ProfileForm)[]).filter((key) =>
    key === "dateOfBirth" ? !sameDay(form.dateOfBirth, saved.dateOfBirth) : form[key] !== saved[key]
  );
}

/** The youngest allowed birthday: users must be 13 or older. */
export function youngestBirthday() {
  const now = new Date();
  return new Date(now.getFullYear() - 13, now.getMonth(), now.getDate());
}

export function validate(form: ProfileForm): ProfileErrors {
  const errors: ProfileErrors = {};
  const username = form.username.trim();

  if (!form.displayName.trim()) errors.displayName = "Add the name people will see on your page.";
  else if (form.displayName.length > MAX_DISPLAY_NAME) errors.displayName = `Keep it under ${MAX_DISPLAY_NAME} characters.`;

  if (username.length < MIN_USERNAME || username.length > MAX_USERNAME) {
    errors.username = `Use ${MIN_USERNAME} to ${MAX_USERNAME} characters.`;
  } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.username = "Use only letters, numbers and underscores.";
  } else if (isReservedUsername(username)) {
    errors.username = "That username isn't available. Please choose another one.";
  }

  if (form.bio.length > MAX_BIO) errors.bio = `Keep it under ${MAX_BIO} characters.`;

  if (form.countryCode && !form.stateCode && State.getStatesOfCountry(form.countryCode).length > 0) {
    errors.stateCode = "Pick your state too, or clear the location.";
  }

  if (form.dateOfBirth && form.dateOfBirth > youngestBirthday()) {
    errors.dateOfBirth = "You must be at least 13 years old.";
  }

  return errors;
}

/** Only the changed fields, in the shape the server stores. */
export function fieldsToSave(form: ProfileForm, saved: ProfileForm): ProfileFields {
  const fields: ProfileFields = {};
  for (const key of changedKeys(form, saved)) {
    if (key === "displayName") fields.displayName = form.displayName.trim();
    if (key === "username") fields.username = form.username.trim().toLowerCase();
    if (key === "bio") fields.bio = form.bio.trim();
    if (key === "countryCode" || key === "stateCode") {
      fields.country = form.countryCode ? (Country.getCountryByCode(form.countryCode)?.name ?? "") : "";
      fields.state =
        form.countryCode && form.stateCode ? (State.getStateByCodeAndCountry(form.stateCode, form.countryCode)?.name ?? "") : "";
    }
    if (key === "dateOfBirth" && form.dateOfBirth) {
      const day = form.dateOfBirth;
      fields.dateOfBirth = new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())).toISOString();
    }
  }
  return fields;
}

export function locationLabel(form: ProfileForm) {
  const country = form.countryCode ? Country.getCountryByCode(form.countryCode)?.name : undefined;
  const state = form.countryCode && form.stateCode ? State.getStateByCodeAndCountry(form.stateCode, form.countryCode)?.name : undefined;
  return [state, country].filter(Boolean).join(", ");
}
