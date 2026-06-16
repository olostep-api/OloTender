import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);

type TenderEmailItem = {
  title?: string;
  source_url?: string;
  agency?: string;
  deadline?: string;
  portal?: string;
  relevance_score?: number;
  scope_summary?: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEmailDigest(
  toEmail: string,
  tenders: TenderEmailItem[],
) {
  const visibleTenders = (tenders || []).filter(
    (tender) => tender.title && tender.source_url,
  );

  if (visibleTenders.length === 0) return;

  const cards = visibleTenders
    .map((tender) => {
      const title = escapeHtml(tender.title || "Untitled Tender");
      const agency = escapeHtml(tender.agency || "Unknown agency");
      const deadline = escapeHtml(tender.deadline || "N/A");
      const portal = escapeHtml(tender.portal || "Tender");
      const score =
        typeof tender.relevance_score === "number"
          ? `${Math.round(tender.relevance_score)}/10 Match`
          : "Match";
      const url = escapeHtml(tender.source_url || "#");
      const summary = escapeHtml(tender.scope_summary || "");

      return `
        <tr>
          <td style="padding: 0 0 16px 0;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; background: #ffffff;">
              <tr>
                <td style="padding: 18px 18px 12px 18px; background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);">
                  <div style="font-family: Arial, sans-serif; font-size: 12px; line-height: 1; color: #2563eb; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 10px;">${portal} • ${score}</div>
                  <div style="font-family: Arial, sans-serif; font-size: 18px; line-height: 1.35; font-weight: 700; color: #111827; margin: 0 0 10px 0;">
                    <a href="${url}" style="color: #111827; text-decoration: none;">${title}</a>
                  </div>
                  <div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.5; color: #4b5563; margin-bottom: 12px;">
                    <strong style="color: #111827;">Agency:</strong> ${agency}<br />
                    <strong style="color: #111827;">Deadline:</strong> ${deadline}
                  </div>
                  ${summary ? `<div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.55; color: #374151; margin-bottom: 16px;">${summary}</div>` : ""}
                  <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                      <td style="border-radius: 999px; background: #2563eb;">
                        <a href="${url}" style="display: inline-block; padding: 10px 16px; font-family: Arial, sans-serif; font-size: 14px; font-weight: 700; color: #ffffff; text-decoration: none;">View Tender</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>`;
    })
    .join("");

  try {
    await resend.emails.send({
      from: "OloTender <onboarding@resend.dev>",
      to: [toEmail],
      subject: `You have ${visibleTenders.length} new tender${visibleTenders.length > 1 ? "s" : ""} matching your profile!`,
      html: `
        <div style="margin: 0; padding: 0; background: #f8fafc;">
          <div style="max-width: 680px; margin: 0 auto; padding: 24px 16px; font-family: Arial, sans-serif; color: #111827;">
            <div style="padding: 24px; background: #111827; color: #ffffff; border-radius: 20px; margin-bottom: 18px;">
              <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.75; margin-bottom: 8px;">OloTender Digest</div>
              <div style="font-size: 28px; line-height: 1.15; font-weight: 800; margin-bottom: 8px;">${visibleTenders.length} new tender${visibleTenders.length > 1 ? "s" : ""} found</div>
              <div style="font-size: 14px; line-height: 1.6; color: rgba(255,255,255,0.86);">These matches were found during the latest scrape. Open any card below to view the original tender listing.</div>
            </div>

            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              ${cards}
            </table>

            <div style="font-size: 12px; line-height: 1.6; color: #6b7280; padding: 4px 4px 0 4px;">
              If a link does not open, copy it into your browser from the tender card.
            </div>
          </div>
        </div>`,
    });
  } catch (error) {
    console.error("Error sending email:", error);
  }
}
