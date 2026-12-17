import axios from "axios";

/**
 * Why a request failed, in terms a screen can explain:
 * - offline: this device has no internet connection
 * - unreachable: online, but our server didn't answer (down, restarting, blocked)
 * - server: our server answered with an error (5xx)
 * - expired: the sign-in is no longer valid (401); the app signs out and says so on the login page
 * - other: anything else (a 4xx about the request itself)
 */
export type RequestProblem = "offline" | "unreachable" | "server" | "expired" | "other";

export function requestProblem(error: unknown): RequestProblem {
  if (typeof navigator !== "undefined" && !navigator.onLine) return "offline";
  if (!axios.isAxiosError(error)) return "other";
  if (!error.response) return "unreachable";
  if (error.response.status === 401) return "expired";
  if (error.response.status >= 500) return "server";
  return "other";
}

/** Worth trying again on its own: connection trouble and server errors, never a rejected request. */
export function isRetryable(error: unknown): boolean {
  const problem = requestProblem(error);
  return problem === "offline" || problem === "unreachable" || problem === "server";
}

/** One short sentence for inline error messages: what went wrong and what to do. */
export function problemSentence(error: unknown): string {
  switch (requestProblem(error)) {
    case "offline":
      return "You're offline. It will load once you reconnect.";
    case "unreachable":
      return "Our servers aren't responding right now. Try again in a moment.";
    case "server":
      return "Something went wrong on our side. Try again in a moment.";
    case "expired":
      return "Your session has ended. Sign in again to continue.";
    default:
      return "Please try again.";
  }
}
