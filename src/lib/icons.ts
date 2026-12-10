const iconClasses: Record<string, string> = {
  arrow_back: "bi-arrow-left",
  arrow_forward: "bi-arrow-right",
  arrow_outward: "bi-arrow-up-right",
  arrow_upward: "bi-arrow-up",
  brightness_auto: "bi-display",
  check_circle: "bi-check-circle",
  close: "bi-x-lg",
  content_copy: "bi-copy",
  dark_mode: "bi-moon-stars",
  error: "bi-exclamation-circle",
  info: "bi-info-circle",
  light_mode: "bi-sun",
  location_on: "bi-geo-alt-fill",
  lock: "bi-lock",
  mail: "bi-envelope",
  payments: "bi-cash-coin",
  person: "bi-person",
  photo_camera: "bi-camera",
  play_circle: "bi-play-circle",
  print: "bi-printer",
  receipt_long: "bi-receipt",
  share: "bi-share",
  verified_user: "bi-shield-check",
  visibility: "bi-eye",
  visibility_off: "bi-eye-slash",
};

export function iconClassFor(symbol: string): string {
  return iconClasses[symbol] || "bi-question-circle";
}
