/** Allowed Google Workspace domain for Stickybit (case-insensitive). */
export const SN15_EMAIL_SUFFIX = "@sn15.ai";

/**
 * Returns true if `email` is allowed to use Stickybit (ends with @sn15.ai).
 * Trims whitespace and compares case-insensitively.
 */
export function isSn15ApprovedEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return normalized.endsWith(SN15_EMAIL_SUFFIX);
}
