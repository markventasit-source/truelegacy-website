/**
 * Lead-source attribution + succession submission-gate helpers.
 *
 * captureLeadSource() — call once at app entry. Reads ?type= / ?utm_source=
 * from the landing URL and persists to sessionStorage so the value survives
 * client-side navigation.
 *
 * hasSubmittedSuccession() / markSuccessionSubmitted() — gate the
 * "Get Detailed Report" and "Download PDF" buttons behind the WhatsApp lead
 * capture form. Once the user submits name/email/phone the flag is set for
 * the rest of the session so they're never asked again.
 */

const SESSION_KEY    = "tl_lead_source";
const SUBMITTED_KEY  = "tl_succession_submitted";
const DEFAULT_SOURCE = "succession-tool";

/* ─── Lead source capture ───────────────────────────────────────────────── */

/**
 * Read the landing URL and persist the lead source to sessionStorage.
 * Call once at app entry (RootLayout + SuccessionLayout).
 * Does nothing if a source was already captured in this session.
 *
 *   ?type=qr        → "succession-tool-qr"
 *   ?type=event     → "succession-tool-event"
 *   ?utm_source=…   → raw utm_source value
 *   (none)          → default "succession-tool" returned by getLeadSource()
 */
export const captureLeadSource = () => {
  if (sessionStorage.getItem(SESSION_KEY)) return;

  const params = new URLSearchParams(window.location.search);
  const type      = params.get("type")?.trim();
  const utmSource = params.get("utm_source")?.trim();

  if (type) {
    sessionStorage.setItem(SESSION_KEY, `${DEFAULT_SOURCE}-${type}`);
  } else if (utmSource) {
    sessionStorage.setItem(SESSION_KEY, utmSource);
  }
};

/** Returns the captured lead source, falling back to "succession-tool". */
export const getLeadSource = () =>
  sessionStorage.getItem(SESSION_KEY) || DEFAULT_SOURCE;

/** Clear the stored source (e.g. on logout). */
export const clearLeadSource = () => sessionStorage.removeItem(SESSION_KEY);

/* ─── Succession submission gate ────────────────────────────────────────── */

/** Returns true if the user has already submitted the lead capture form. */
export const hasSubmittedSuccession = () =>
  sessionStorage.getItem(SUBMITTED_KEY) === "1";

/** Call this after a successful WhatsApp modal submission. */
export const markSuccessionSubmitted = () =>
  sessionStorage.setItem(SUBMITTED_KEY, "1");

/** Clear submission flag (e.g. on logout / data clear). */
export const clearSuccessionSubmitted = () =>
  sessionStorage.removeItem(SUBMITTED_KEY);
