import type { MailTemplateKey } from "@/services/user.service";

export interface MailTemplatePreset {
  key: MailTemplateKey;
  label: string;
  description: string;
  accent: string;
  subject: string;
  previewText: string;
  html: string;
}

const STORE_BASE_URL =
  typeof window !== "undefined" ? window.location.origin : "";

export const MAIL_TEMPLATES: MailTemplatePreset[] = [
  {
    key: "digest",
    label: "Weekly Reading Digest",
    description: "Editorial roundup of curated picks and staff favorites.",
    accent: "bg-brand-navy",
    subject: "This Week's Curated Reading Picks",
    previewText: "Five unmissable titles selected by our editors for your weekend.",
    html: `<h2 style="margin:0 0 12px;color:#0B2B4B;font-size:22px;">Hello {{name}},</h2>
<p style="margin:0 0 16px;">Here are our editors' favorite reads from the shelf this week — spanning gripping fiction, fresh ideas, and timeless classics.</p>
<div style="background:#FAF9F6;border:1px solid #E2E8F0;border-left:4px solid #D97706;border-radius:10px;padding:16px 18px;margin:18px 0;">
  <p style="margin:0 0 6px;font-weight:700;color:#0B2B4B;">Top Pick of the Week</p>
  <p style="margin:0;font-size:14px;color:#475569;">Replace this with your featured book title, author, and a short 2-line hook explaining why readers love it.</p>
</div>
<p style="margin:0 0 20px;">Free standard shipping applies automatically on orders over <strong>₹500</strong>.</p>
<p style="margin:0;"><a href="${STORE_BASE_URL}/shop" style="display:inline-block;background:#0B2B4B;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:11px 22px;border-radius:8px;">Explore This Week's Picks →</a></p>`,
  },
  {
    key: "new-releases",
    label: "New Releases Spotlight",
    description: "Announce fresh arrivals and newly stocked editions.",
    accent: "bg-teal-700",
    subject: "Just Landed: Fresh Arrivals at Book Store",
    previewText: "Be the first to grab our newest hardcovers and paperbacks.",
    html: `<h2 style="margin:0 0 12px;color:#0B2B4B;font-size:22px;">Fresh Off the Press, {{name}}!</h2>
<p style="margin:0 0 16px;">New titles have just arrived across Fiction, Science, Business, and Indian Literature. Stock on first editions moves quickly.</p>
<ul style="margin:0 0 18px;padding-left:20px;color:#334155;">
  <li style="margin-bottom:8px;"><strong>New Arrival #1</strong> — Brief one-line teaser</li>
  <li style="margin-bottom:8px;"><strong>New Arrival #2</strong> — Brief one-line teaser</li>
  <li style="margin-bottom:8px;"><strong>New Arrival #3</strong> — Brief one-line teaser</li>
</ul>
<p style="margin:0;"><a href="${STORE_BASE_URL}/shop?sort=publishedDate_desc" style="display:inline-block;background:#0E7490;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:11px 22px;border-radius:8px;">Shop New Arrivals →</a></p>`,
  },
  {
    key: "offer",
    label: "Flash Sale & Coupon",
    description: "Promotional announcement with a bold coupon highlight box.",
    accent: "bg-amber-600",
    subject: "Weekend Book Sale — Save Up to 40% + Extra ₹100 Off",
    previewText: "Use code READMORE100 before Sunday midnight.",
    html: `<h2 style="margin:0 0 12px;color:#0B2B4B;font-size:22px;">A Little Thank You, {{name}}</h2>
<p style="margin:0 0 16px;">For the next 48 hours, enjoy extra savings on bestsellers, box sets, and editor-curated bundles across the store.</p>
<div style="text-align:center;background:#FFFBEB;border:2px dashed #D97706;border-radius:12px;padding:20px;margin:20px 0;">
  <p style="margin:0 0 4px;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#92400E;font-weight:700;">Use Promo Code at Checkout</p>
  <p style="margin:0;font-size:26px;font-weight:800;letter-spacing:0.08em;color:#0B2B4B;">READMORE100</p>
  <p style="margin:6px 0 0;font-size:12px;color:#78350F;">Valid on orders above ₹499 · Limited time</p>
</div>
<p style="margin:0;text-align:center;"><a href="${STORE_BASE_URL}/shop" style="display:inline-block;background:#D97706;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 26px;border-radius:8px;">Claim Your Discount →</a></p>`,
  },
  {
    key: "author-spotlight",
    label: "Author Spotlight",
    description: "Feature an acclaimed writer from your Authors directory.",
    accent: "bg-indigo-700",
    subject: "Author Spotlight: Voices Worth Knowing",
    previewText: "Explore biographies, awards, and essential reads from featured authors.",
    html: `<h2 style="margin:0 0 12px;color:#0B2B4B;font-size:22px;">Spotlight on Great Storytellers</h2>
<p style="margin:0 0 16px;">Hi {{name}}, this month we're celebrating the thinkers and novelists shaping our shelves. Dive into full author biographies, awards, and complete bibliographies.</p>
<blockquote style="margin:18px 0;padding:14px 18px;background:#F8FAFC;border-left:4px solid #0B2B4B;border-radius:0 8px 8px 0;font-style:italic;color:#334155;">
  “A reader lives a thousand lives before he dies.”
</blockquote>
<p style="margin:0;"><a href="${STORE_BASE_URL}/authors" style="display:inline-block;background:#0B2B4B;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:11px 22px;border-radius:8px;">Browse Authors Directory →</a></p>`,
  },
  {
    key: "announcement",
    label: "Store Announcement",
    description: "Service updates, delivery news, or policy notices.",
    accent: "bg-slate-700",
    subject: "Important Update from Book Store",
    previewText: "A quick update regarding our store experience and delivery schedule.",
    html: `<h2 style="margin:0 0 12px;color:#0B2B4B;font-size:22px;">Dear {{name}},</h2>
<p style="margin:0 0 16px;">We're reaching out with a quick update about our bookstore services. Share your key message clearly and concisely here.</p>
<p style="margin:0 0 16px;">If you have any questions, reply directly to this email or visit our contact page — our team responds within 24 hours.</p>
<p style="margin:0;">Warm regards,<br/><strong>The Book Store Team</strong></p>`,
  },
  {
    key: "blank",
    label: "Blank Canvas",
    description: "Start from scratch with clean branded styling.",
    accent: "bg-slate-500",
    subject: "",
    previewText: "",
    html: `<p style="margin:0 0 14px;">Hi {{name}},</p>
<p style="margin:0 0 14px;">Write your message here...</p>
<p style="margin:0;">Best regards,<br/><strong>Book Store Team</strong></p>`,
  },
];

export const wrapEmailPreviewHtml = (subject: string, contentHtml: string) => `
  <div style="background:#F4F3EF;padding:20px 12px;font-family:Inter,Arial,Helvetica,sans-serif;color:#1E293B;min-height:100%;">
    <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 2px 10px rgba(15,23,42,0.04);">
      <div style="background:#0B2B4B;padding:18px 24px;border-bottom:3px solid #D97706;">
        <span style="font-size:17px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;">Book Store</span>
        <span style="font-size:10px;color:#FCD34D;text-transform:uppercase;letter-spacing:0.12em;margin-left:8px;">Editorial Mail</span>
      </div>
      ${
        subject
          ? `<div style="padding:12px 24px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B;">
              <strong style="color:#0F172A;">Subject:</strong> ${subject}
             </div>`
          : ""
      }
      <div style="padding:24px;font-size:14.5px;line-height:1.65;color:#334155;">
        ${contentHtml || '<p style="color:#94A3B8;font-style:italic;">Start typing to preview your email...</p>'}
      </div>
      <div style="background:#F8FAFC;padding:16px 24px;border-top:1px solid #E2E8F0;font-size:11.5px;color:#64748B;text-align:center;">
        <p style="margin:0 0 4px;">You received this email from <strong>Book Store</strong>.</p>
        <p style="margin:0;">Manage newsletter preferences anytime from your account settings.</p>
      </div>
    </div>
  </div>
`;
