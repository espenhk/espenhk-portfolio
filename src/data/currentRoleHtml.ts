interface RoleJob { role: string; company: string }

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// JSON.stringify for use inside a <script>: `<` is escaped so a value cannot close the tag.
const jsonString = (s: string) => JSON.stringify(s).replace(/</g, '\\u003c');

/** Fills the role placeholders in index.html, escaped for the context each sits in. */
export function fillCurrentRole(html: string, job: RoleJob): string {
  return html
    .split('%CURRENT_ROLE_SENTENCE_HTML%').join(escapeHtml(`${job.role} at ${job.company}`))
    .split('%CURRENT_ROLE_JSON%').join(jsonString(job.role))
    .split('%CURRENT_COMPANY_JSON%').join(jsonString(job.company));
}
