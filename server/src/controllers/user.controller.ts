import { Request, Response } from "express";
import mongoose from "mongoose";
import User from "../models/user.model";
import MailCampaign from "../models/mailCampaign.model";
import { StatusCode } from "../utils/statusCodes";
import {
  adminToggleSubscriberSchema,
  saveMailDraftSchema,
  sendNewsletterSchema,
  toggleNewsletterSchema,
  updateUserSchema,
} from "../validatations/user.validatation";
import { extractZodErrors } from "../utils/zodErrorHelper";
import { isMailConfigured, sendMail } from "../utils/emailService";

const wrapInBrandedTemplate = ({
  subject,
  previewText,
  contentHtml,
}: {
  subject: string;
  previewText?: string;
  contentHtml: string;
}) => {
  if (/<!doctype|<html/i.test(contentHtml)) return contentHtml;
  const hiddenPreheader = previewText
    ? `<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${previewText}</span>`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${subject}</title>
</head>
<body style="margin:0;padding:0;background:#F4F3EF;font-family:Inter,Arial,Helvetica,sans-serif;color:#1E293B;">
  ${hiddenPreheader}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F4F3EF;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
          <tr>
            <td style="background:#0B2B4B;padding:22px 28px;border-bottom:3px solid #D97706;">
              <span style="font-size:18px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;">Book Store</span>
              <span style="font-size:11px;color:#FCD34D;text-transform:uppercase;letter-spacing:0.12em;margin-left:10px;">Editorial Mail</span>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;font-size:15px;line-height:1.65;color:#334155;">
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#F8FAFC;padding:18px 28px;border-top:1px solid #E2E8F0;font-size:12px;color:#64748B;text-align:center;">
              <p style="margin:0 0 6px;">You received this email from <strong>Book Store</strong>.</p>
              <p style="margin:0;">Manage your newsletter preferences anytime from your account footer settings.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

class UserController {
  /**
   * Get currently authenticated user's profile
   */
  public getProfile = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      const user = await User.findById(userId).select(
        "-password -resetPasswordToken -resetPasswordExpires -emailVerificationToken -emailVerificationExpires"
      );
      if (!user) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "User not found" });
      }
      return res.status(StatusCode.OK).json({ user });
    } catch (error) {
      console.error("📄 Get Profile Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Internal server error" });
    }
  };

  /**
   * Update currently authenticated user's profile
   */
  public updateProfile = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res
          .status(StatusCode.Unauthorized)
          .json({ message: "Unauthorized request" });
      }

      const result = updateUserSchema.safeParse(req.body);
      if (!result.success) {
        const errors = extractZodErrors(result.error.errors);
        return res.status(StatusCode.BadRequest).json({ errors });
      }

      const { fullName, phone, gender, dob, avatarUrl, preferences } =
        result.data;

      const user = await User.findByIdAndUpdate(
        userId,
        { fullName, phone, gender, dob, avatarUrl, preferences },
        { new: true, runValidators: true, fields: { password: 0 } }
      );

      if (!user) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "User not found" });
      }

      return res.status(StatusCode.OK).json({ user });
    } catch (error) {
      console.error("✏️ Update Profile Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Internal server error" });
    }
  };

  /**
   * Delete currently authenticated user's account
   */
  public deleteAccount = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      const user = await User.findByIdAndDelete(userId);
      if (!user) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "User not found" });
      }
      return res
        .status(StatusCode.OK)
        .json({ message: "Account deleted successfully" });
    } catch (error) {
      console.error("🗑️ Delete Account Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Internal server error" });
    }
  };

  /**
   * Toggle newsletter subscription (User action)
   */
  public toggleNewsletter = async (req: Request, res: Response) => {
    const result = toggleNewsletterSchema.safeParse(req.body);
    if (!result.success) {
      return res
        .status(StatusCode.BadRequest)
        .json({ errors: extractZodErrors(result.error.errors) });
    }
    try {
      const userId = req.user?.id;
      const { subscribed } = result.data;

      const user = await User.findByIdAndUpdate(
        userId,
        { "preferences.newsletterSubscribed": subscribed },
        { new: true }
      );

      if (!user) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "User not found" });
      }

      const message = subscribed
        ? "Subscribed to newsletter successfully"
        : "Unsubscribed from newsletter";

      return res.status(StatusCode.OK).json({ message, subscribed });
    } catch (error) {
      console.error("📩 Toggle Newsletter Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Internal server error" });
    }
  };

  /**
   * Admin sends newsletter / email campaign to subscribers, all users, selected, or custom emails
   */
  public sendNewsletter = async (req: Request, res: Response) => {
    const result = sendNewsletterSchema.safeParse(req.body);
    if (!result.success) {
      const errors = extractZodErrors(result.error.errors);
      return res
        .status(StatusCode.BadRequest)
        .json({ message: Object.values(errors)[0] || "Invalid email payload", errors });
    }

    try {
      const {
        subject,
        html,
        previewText,
        bodyText,
        template = "blank",
        audience = "subscribers",
        recipients = [],
        draftId,
        isTest = false,
        testEmail,
      } = result.data;

      let targets: { email: string; fullName?: string }[] = [];

      if (isTest) {
        const targetEmail = testEmail || req.user?.email;
        if (!targetEmail) {
          return res
            .status(StatusCode.BadRequest)
            .json({ message: "Test email address is required." });
        }
        targets = [{ email: targetEmail, fullName: "Reader" }];
      } else if (audience === "subscribers") {
        const users = await User.find({
          "preferences.newsletterSubscribed": true,
        })
          .select("email fullName")
          .lean();
        targets = users.map((u) => ({ email: u.email, fullName: u.fullName }));
      } else if (audience === "all-users") {
        const users = await User.find({}).select("email fullName").lean();
        targets = users.map((u) => ({ email: u.email, fullName: u.fullName }));
      } else {
        // selected or custom
        const uniqueEmails = Array.from(
          new Set(recipients.map((e) => e.trim().toLowerCase()).filter(Boolean))
        );
        if (uniqueEmails.length > 0) {
          const matchedUsers = await User.find({ email: { $in: uniqueEmails } })
            .select("email fullName")
            .lean();
          const nameMap = new Map(
            matchedUsers.map((u) => [u.email.toLowerCase(), u.fullName])
          );
          targets = uniqueEmails.map((email) => ({
            email,
            fullName: nameMap.get(email),
          }));
        }
      }

      if (!targets.length) {
        return res
          .status(StatusCode.BadRequest)
          .json({ message: "No matching recipients found for this audience." });
      }

      if (!isMailConfigured()) {
        return res.status(StatusCode.BadRequest).json({
          message:
            "SMTP mail service is not configured. Check MAIL_HOST, MAIL_USER, and MAIL_PASS in server/.env.",
        });
      }

      const sendResults = await Promise.allSettled(
        targets.map((target) => {
          const personalizedHtml = html.replace(
            /\{\{\s*name\s*\}\}/gi,
            target.fullName || "Reader"
          );
          const wrapped = wrapInBrandedTemplate({
            subject: isTest ? `[TEST] ${subject}` : subject,
            previewText,
            contentHtml: personalizedHtml,
          });
          return sendMail({
            to: target.email,
            subject: isTest ? `[TEST] ${subject}` : subject,
            html: wrapped,
          });
        })
      );

      const sentCount = sendResults.filter((r) => r.status === "fulfilled").length;
      const failedItems = sendResults.filter(
        (r): r is PromiseRejectedResult => r.status === "rejected"
      );
      const failedCount = failedItems.length;
      const errorSummary =
        failedItems[0]?.reason instanceof Error
          ? failedItems[0].reason.message
          : failedCount > 0
          ? "One or more deliveries failed"
          : "";

      if (isTest) {
        if (sentCount === 0) {
          return res.status(StatusCode.InternalServerError).json({
            message: `Test delivery failed: ${errorSummary || "Check SMTP settings"}`,
          });
        }
        return res.status(StatusCode.OK).json({
          message: `Test email sent to ${targets[0].email}`,
          sentCount,
          failedCount,
        });
      }

      const status =
        sentCount === targets.length
          ? "sent"
          : sentCount > 0
          ? "partial"
          : "failed";

      const campaignData = {
        subject,
        previewText: previewText || "",
        html,
        bodyText: bodyText || "",
        template,
        audience,
        recipients: targets.map((t) => t.email),
        sentCount,
        failedCount,
        status,
        sentAt: new Date(),
        errorSummary,
        createdBy: req.user?.id
          ? new mongoose.Types.ObjectId(req.user.id)
          : undefined,
      };

      const campaign =
        draftId && mongoose.isValidObjectId(draftId)
          ? await MailCampaign.findByIdAndUpdate(draftId, campaignData, { new: true })
          : await MailCampaign.create(campaignData);

      return res.status(StatusCode.OK).json({
        message:
          status === "sent"
            ? `Email sent to ${sentCount} recipient${sentCount === 1 ? "" : "s"}.`
            : status === "partial"
            ? `Sent to ${sentCount}, failed for ${failedCount}.`
            : `Delivery failed: ${errorSummary}`,
        sentCount,
        failedCount,
        campaign,
      });
    } catch (error) {
      console.error("📢 Send Newsletter Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to send email campaign" });
    }
  };

  /**
   * Admin - Get all users subscribed to the newsletter (returns 200 even when empty)
   */
  public getAllNewsletterSubscribers = async (req: Request, res: Response) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(StatusCode.Forbidden).json({
          message: "Access denied. Admins only.",
        });
      }

      const [subscribers, allUsers] = await Promise.all([
        User.find({ "preferences.newsletterSubscribed": true })
          .select("fullName email phone role isVerified preferences createdAt")
          .sort({ createdAt: -1 })
          .lean(),
        User.find({})
          .select("fullName email phone role isVerified preferences createdAt")
          .sort({ createdAt: -1 })
          .lean(),
      ]);

      return res.status(StatusCode.OK).json({
        count: subscribers.length,
        subscribers,
        allUsersCount: allUsers.length,
        allUsers,
        mailConfigured: isMailConfigured(),
      });
    } catch (error) {
      console.error("📬 Get Newsletter Subscribers Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to retrieve subscribers" });
    }
  };

  /**
   * Admin - Toggle a specific user's newsletter subscription
   */
  public adminToggleSubscriber = async (req: Request, res: Response) => {
    const result = adminToggleSubscriberSchema.safeParse(req.body);
    if (!result.success) {
      return res
        .status(StatusCode.BadRequest)
        .json({ message: "Invalid subscription payload" });
    }
    try {
      const userId = Array.isArray(req.params.userId)
        ? req.params.userId[0]
        : req.params.userId;
      if (!userId || !mongoose.isValidObjectId(userId)) {
        return res.status(StatusCode.NotFound).json({ message: "User not found" });
      }

      const user = await User.findByIdAndUpdate(
        userId,
        { "preferences.newsletterSubscribed": result.data.subscribed },
        { new: true }
      ).select("fullName email phone role isVerified preferences createdAt");

      if (!user) {
        return res.status(StatusCode.NotFound).json({ message: "User not found" });
      }

      return res.status(StatusCode.OK).json({
        message: result.data.subscribed
          ? `${user.email} subscribed to newsletter`
          : `${user.email} unsubscribed from newsletter`,
        user,
      });
    } catch (error) {
      console.error("Admin Toggle Subscriber Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to update subscription status" });
    }
  };

  /**
   * Admin - List mail campaigns & drafts
   */
  public getMailCampaigns = async (_req: Request, res: Response) => {
    try {
      const campaigns = await MailCampaign.find({})
        .sort({ updatedAt: -1 })
        .limit(100)
        .lean();
      return res.status(StatusCode.OK).json({
        campaigns,
        total: campaigns.length,
        mailConfigured: isMailConfigured(),
      });
    } catch (error) {
      console.error("Get Mail Campaigns Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to fetch mail campaigns" });
    }
  };

  /**
   * Admin - Create or update a mail draft
   */
  public saveMailDraft = async (req: Request, res: Response) => {
    const result = saveMailDraftSchema.safeParse(req.body);
    if (!result.success) {
      const errors = extractZodErrors(result.error.errors);
      return res
        .status(StatusCode.BadRequest)
        .json({ message: Object.values(errors)[0] || "Invalid draft data", errors });
    }
    try {
      const draftId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      const payload = {
        ...result.data,
        status: "draft" as const,
        createdBy: req.user?.id
          ? new mongoose.Types.ObjectId(req.user.id)
          : undefined,
      };

      const draft =
        draftId && mongoose.isValidObjectId(draftId)
          ? await MailCampaign.findByIdAndUpdate(draftId, payload, { new: true })
          : await MailCampaign.create(payload);

      if (!draft) {
        return res.status(StatusCode.NotFound).json({ message: "Draft not found" });
      }

      return res.status(StatusCode.OK).json({
        message: draftId ? "Draft updated" : "Draft saved",
        campaign: draft,
      });
    } catch (error) {
      console.error("Save Mail Draft Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to save draft" });
    }
  };

  /**
   * Admin - Delete a mail draft or sent log
   */
  public deleteMailCampaign = async (req: Request, res: Response) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!id || !mongoose.isValidObjectId(id)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Campaign not found" });
      }

      const deleted = await MailCampaign.findByIdAndDelete(id);
      if (!deleted) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Campaign not found" });
      }

      return res.status(StatusCode.OK).json({ message: "Campaign deleted" });
    } catch (error) {
      console.error("Delete Mail Campaign Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to delete campaign" });
    }
  };
}

export default new UserController();
