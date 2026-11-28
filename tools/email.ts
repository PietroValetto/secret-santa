// The match email. Tables + inline styles + emoji only, so it looks the same
// in Gmail, Apple Mail and Outlook (Gmail strips images, gradients and CSS classes).

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export type Info = { budget?: string; date?: string; place?: string; site?: string };

const NIGHT = "#0f1a36", CREAM = "#fbf3e4", RED = "#b8302f", GOLD = "#f4c45a", INK = "#2b2118", MUTED = "#7a6a58";
const SERIF = "Georgia,'Times New Roman',serif";

// A row of coloured fairy lights.
function garland(n = 13) {
  const colours = [GOLD, "#e0533f", "#6fcf97", "#f7a1c4", "#7cc4ff"];
  const dots = Array.from({ length: n }, (_, i) => `<span style="color:${colours[i % colours.length]}">&#9679;</span>`).join(" ");
  return `<div style="font-size:18px;line-height:18px;letter-spacing:2px;text-align:center">${dots}</div>`;
}

// Red-and-white candy-cane stripe (a dashed border on white).
const stripe = () => `<div style="background:#fff;border-top:10px dashed ${RED};height:0;line-height:0;font-size:0">&nbsp;</div>`;

export function emailHtml(giver: string, receiver: string, wishlist: string, info: Info) {
  const wl = wishlist.trim()
    ? esc(wishlist.trim()).replace(/\n/g, "<br>")
    : `<em style="color:${MUTED}">${esc(receiver)} left this blank, so trust your gut. You know them! 💫</em>`;

  const chip = (icon: string, label: string, value: string) =>
    `<td style="padding:4px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#fff;border:2px solid #ead9bd;border-radius:999px;padding:8px 14px;font-family:${SERIF};font-size:14px;color:${INK};white-space:nowrap">${icon} <span style="color:${MUTED}">${label}</span> <strong>${esc(value)}</strong></td></tr></table></td>`;

  const when = [info.date, info.place].filter(Boolean).join(" · ");

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:${NIGHT}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NIGHT}"><tr><td align="center" style="padding:28px 12px 36px">

  <div style="font-size:16px;letter-spacing:10px;color:#8c96b8;padding-bottom:14px">❄ ✦ ❄ ✦ ❄</div>
  ${garland()}

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:${CREAM};border-radius:22px;overflow:hidden;margin-top:14px">
    <tr><td>${stripe()}</td></tr>
    <tr><td align="center" style="background:${RED};padding:22px 24px 20px">
      <div style="font-size:40px;line-height:44px">🎅</div>
      <div style="font-family:${SERIF};font-size:13px;letter-spacing:3px;text-transform:uppercase;color:#ffe3a1;padding-top:6px">Secret Santa · Bruxelles</div>
      <div style="font-family:${SERIF};font-size:26px;font-weight:bold;color:#fffaf1;padding-top:4px">Your match is here!</div>
    </td></tr>

    <tr><td style="padding:26px 28px 0;font-family:${SERIF};font-size:17px;line-height:1.55;color:${INK}">
      Dag ${esc(giver)}, bonjour! 👋<br><br>
      The lamps are all lit on the Grand-Place, the elves have shuffled the names, and… 🥁 <em>drumroll</em> … this year you are the Secret Santa of:
    </td></tr>

    <tr><td align="center" style="padding:22px 28px 6px">
      <div style="font-size:30px;line-height:30px">🎀</div>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:2px"><tr>
        <td align="center" style="background:${NIGHT};border:3px dashed ${GOLD};border-radius:18px;padding:18px 36px">
          <div style="font-family:${SERIF};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#8c96b8">To</div>
          <div style="font-family:${SERIF};font-size:42px;line-height:48px;color:${GOLD};font-weight:bold">${esc(receiver)}</div>
          <div style="font-family:${SERIF};font-size:13px;color:#c3c8da;padding-top:4px">From: 🤫 you (secretly)</div>
        </td>
      </tr></table>
      <div style="font-size:22px;letter-spacing:6px;padding-top:10px">✨🎁✨</div>
    </td></tr>

    <tr><td style="padding:18px 28px 0">
      <div style="font-family:${SERIF};font-size:13px;letter-spacing:2px;text-transform:uppercase;color:${RED};font-weight:bold;padding-bottom:8px">📝 ${esc(receiver)}'s wishlist</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="background:#fffbea;border:2px dashed #e6c77a;border-left:6px solid ${RED};border-radius:12px;padding:14px 16px;font-family:${SERIF};font-size:16px;line-height:1.55;color:${INK}">${wl}</td>
      </tr></table>
    </td></tr>

    <tr><td align="center" style="padding:20px 20px 4px">
      <table role="presentation" cellpadding="0" cellspacing="0">
        <tr>${chip("💶", "Budget", info.budget || "€30 max")}</tr>
        <tr>${chip("📅", "When", when || "coming soon")}</tr>
      </table>
    </td></tr>

    <tr><td style="padding:18px 28px 6px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="background:#f6e3df;border-radius:14px;padding:14px 16px;font-family:${SERIF};font-size:15px;line-height:1.5;color:${INK}">
          🤫 <strong>Rule #1:</strong> tell no one. Not the group chat, not your flatmate, and <em>definitely</em> not ${esc(receiver)}.
        </td>
      </tr></table>
    </td></tr>

    <tr><td align="center" style="padding:20px 28px 8px">
      <div style="font-size:24px;letter-spacing:8px">🎄🧇🍫🍟🎄</div>
      <div style="font-family:${SERIF};font-style:italic;font-size:16px;color:${RED};padding-top:8px">Joyeux Noël · Vrolijk Kerstfeest · Merry Christmas</div>
      ${info.site ? `<div style="padding-top:14px"><a href="${esc(info.site)}" style="font-family:${SERIF};font-size:14px;color:${MUTED}">secret santa site ↗</a></div>` : ""}
    </td></tr>
    <tr><td style="padding-top:18px">${stripe()}</td></tr>
  </table>

  <div style="padding-top:16px">${garland()}</div>
  <div style="font-family:${SERIF};font-size:12px;color:#8c96b8;padding-top:12px">Sent with love from the Brussels elves 🧝</div>

</td></tr></table>
</body></html>`;
}
