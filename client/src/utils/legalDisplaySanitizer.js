/**
 * Client-side display sanitizer for Terms & Conditions and Privacy Policy CMS HTML.
 * Removes unverified medical/doctor consultation wording without mutating CMS records
 * and preserves all [OWNER INPUT REQUIRED] placeholders, legal clauses, payment/order terms.
 */
export function sanitizeLegalHtmlForDisplay(html = '') {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/Direct Doctor\s*&\s*Support Line/gi, 'Customer Support Line')
    .replace(/Doctor Callback Requests/gi, 'Customer Support Callback Requests')
    .replace(/conducting requested doctor callbacks/gi, 'responding to customer product support callbacks')
    .replace(/request an Ayurvedic doctor consultation/gi, 'submit a customer product support inquiry or callback request')
    .replace(/primary Ayurvedic health concern\s*\([^)]*\)/gi, 'primary product inquiry topic')
    .replace(/schedule a personalized guidance call/gi, 'schedule a customer support callback')
    .replace(/Ayurvedic practitioner,\s*registered medical doctor,\s*or qualified physician/gi, 'qualified healthcare professional')
    .replace(/\bAyurvedic proprietary medicines\b/gi, 'Ayurvedic and herbal formulations')
    .replace(/\bAyurvedic medicines\b/gi, 'Ayurvedic and herbal formulations')
    .replace(/in strict compliance with Good Manufacturing Practices \(GMP\) and relevant licensing authorities/gi, 'by third-party manufacturing partners operating under applicable Indian manufacturing licences')
    .replace(/\bDoctor\s*&\s*Support\b/gi, 'Customer Support');
}
