// One place to turn any request failure into a message for the UI.
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  const data = error?.response?.data;

  if (typeof data?.message === "string") return data.message;
  if (typeof data?.error === "string") return data.error; // 404 and 500 handlers use { error }
  if (error?.code === "ECONNABORTED") return "The request timed out. Please try again.";
  if (error?.request && !error?.response) return "Cannot reach the server. Check your connection.";
  return fallback;
}

// Field-level errors from your validators: { email: "...", password: "..." }
export function getFieldErrors(error) {
  const details = error?.response?.data?.error;
  return details && typeof details === "object" ? details : {};
}