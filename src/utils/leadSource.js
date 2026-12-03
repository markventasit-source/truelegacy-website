/**
 * Lead-source attribution + succession submission-gate helpers.
 *
 * captureLeadSource()  — persists ?type= / ?utm_source= for the `source` field.
 * captureUtmParams()   — persists all four UTM params for `lead_source_details`.
 * hasSubmittedSuccession() / markSuccessionSubmitted() — gate the report view.
 */

const SESSION_KEY    = "tl_lead_source";
const UTM_KEY        = "tl_utm_params";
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
 *   (any other)     → "succession-tool"  (UTM params go to lead_source_details only)
 */
export const captureLeadSource = () => {
  if (sessionStorage.getItem(SESSION_KEY)) return;

  const params = new URLSearchParams(window.location.search);
  const type = params.get("type")?.trim();

  // Always use succession-tool as the base source.
  // utm_source is captured separately via captureUtmParams() for lead_source_details.
  if (type) {
    sessionStorage.setItem(SESSION_KEY, `${DEFAULT_SOURCE}-${type}`);
  } else {
    sessionStorage.setItem(SESSION_KEY, DEFAULT_SOURCE);
  }
};

/** Returns the captured lead source, always a "succession-tool" prefixed value. */
export const getLeadSource = () =>
  sessionStorage.getItem(SESSION_KEY) || DEFAULT_SOURCE;

/** Clear the stored source (e.g. on logout). */
export const clearLeadSource = () => sessionStorage.removeItem(SESSION_KEY);

/* ─── UTM parameter capture ─────────────────────────────────────────────── */

const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

/**
 * Read UTM params from the current URL and persist to sessionStorage.
 * Only writes on the first call per session that actually finds UTM params —
 * so navigating away (which drops the params) never overwrites the originals.
 */
export const captureUtmParams = () => {
  if (sessionStorage.getItem(UTM_KEY)) return;

  const params = new URLSearchParams(window.location.search);
  const captured = {};

  for (const field of UTM_FIELDS) {
    const value = params.get(field)?.trim();
    if (value) captured[field] = value;
  }

  if (Object.keys(captured).length > 0) {
    sessionStorage.setItem(UTM_KEY, JSON.stringify(captured));
  }
};

/**
 * Returns the stored UTM params as an object, e.g.:
 *   { utm_source: "google", utm_campaign: "succession_qr" }
 * Returns null if nothing was captured.
 */
export const getUtmParams = () => {
  try {
    const raw = sessionStorage.getItem(UTM_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * Returns UTM params as a formatted string for `lead_source_details`, e.g.:
 *   "utm_source=google | utm_campaign=succession_qr | utm_content=hero_btn"
 * Returns empty string if nothing was captured.
 */
export const getUtmParamsString = () => {
  const utm = getUtmParams();
  if (!utm) return "";
  return Object.entries(utm)
    .map(([k, v]) => `${k}=${v}`)
    .join(" | ");
};

/** Clear stored UTM params (e.g. on logout). */
export const clearUtmParams = () => sessionStorage.removeItem(UTM_KEY);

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
