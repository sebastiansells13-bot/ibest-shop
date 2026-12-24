// Adds the dollar sign to a price typed in the CMS as a plain number.
// "449" → "$449"; anything else ("$449", "2 for $30") stays as typed.
function formatPrice(value) {
  const text = String(value ?? "").trim();
  return /^\d[\d,]*(\.\d{1,2})?$/.test(text) ? `$${text}` : text;
}

module.exports = { formatPrice };
