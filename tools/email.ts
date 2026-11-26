// The match email (inline styles so it survives every mail app).

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export type Info = { budget?: string; date?: string; place?: string; site?: string };

export function emailHtml(giver: string, receiver: string, wishlist: string, info: Info) {
  const wl = wishlist.trim()
    ? esc(wishlist.trim()).replace(/\n/g, "<br>")
    : `<em>${esc(receiver)} didn't write a wishlist, so go with your gut.</em>`;
  const row = (label: string, value?: string) =>
    value ? `<tr><td style="padding:4px 12px 4px 0;color:#7a6a58">${label}</td><td style="padding:4px 0;color:#2b2118"><strong>${esc(value)}</strong></td></tr>` : "";
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#0f1a36;padding:32px 12px;font-family:Georgia,'Times New Roman',serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table role="presentation" width="100%" style="max-width:520px;background:#fbf3e4;border-radius:18px;overflow:hidden" cellpadding="0" cellspacing="0">
    <tr><td style="background:#b8302f;color:#fbf3e4;padding:22px 28px;font-size:13px;letter-spacing:2px;text-transform:uppercase">Secret Santa · Bruxelles</td></tr>
    <tr><td style="padding:28px 28px 8px;color:#2b2118;font-size:17px;line-height:1.5">
      Dag ${esc(giver)}, bonjour!<br><br>The draw happened under the Grand-Place tree, and this year you're gifting:
    </td></tr>
    <tr><td align="center" style="padding:12px 28px 20px">
      <div style="display:inline-block;background:#0f1a36;color:#f4c45a;font-size:40px;padding:18px 34px;border-radius:14px;letter-spacing:.5px">${esc(receiver)}</div>
    </td></tr>
    <tr><td style="padding:0 28px;color:#2b2118;font-size:15px;line-height:1.55">
      <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#7a6a58;margin-bottom:6px">Their wishlist</div>
      <div style="background:#fff;border:1px solid #ead9bd;border-radius:12px;padding:14px 16px">${wl}</div>
    </td></tr>
    <tr><td style="padding:20px 28px 8px;font-size:15px">
      <table role="presentation" cellpadding="0" cellspacing="0">${row("Budget", info.budget)}${row("When", info.date)}${row("Where", info.place)}</table>
    </td></tr>
    <tr><td style="padding:12px 28px 28px;color:#2b2118;font-size:15px;line-height:1.5">
      Keep it secret. Not a word to anyone, especially ${esc(receiver)}. 🤫<br><br>
      Joyeux Noël · Vrolijk Kerstfeest 🎄
      ${info.site ? `<br><br><a href="${esc(info.site)}" style="color:#b8302f">Back to the site</a>` : ""}
    </td></tr>
  </table></td></tr></table></body></html>`;
}
