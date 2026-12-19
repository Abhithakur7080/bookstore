import { useMemo, useRef, useState } from "react";
import {
  useAdminToggleSubscriberMutation,
  useDeleteMailCampaignMutation,
  useGetMailCampaignsQuery,
  useGetNewsletterSubscribersQuery,
  useMeQuery,
  useSaveMailDraftMutation,
  useSendNewsletterMutation,
  type MailAudience,
  type MailCampaign,
  type MailTemplateKey,
  type MailUser,
} from "@/services/user.service";
import {
  MAIL_TEMPLATES,
  wrapEmailPreviewHtml,
} from "@/lib/mailTemplates";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  Mail,
  Send,
  FileText,
  Users,
  UserCheck,
  LayoutTemplate,
  PenSquare,
  Download,
  Search,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Code2,
  Smartphone,
  Monitor,
  Copy,
  Trash2,
  Save,
  FlaskConical,
  Sparkles,
  Bold,
  Italic,
  Heading2,
  List,
  Link2,
  Quote,
  Tag,
  UserPlus,
  UserMinus,
  Plus,
  X,
  Clock,
  Check,
  PanelLeft,
} from "lucide-react";
import toast from "react-hot-toast";

type MailFolder =
  | "compose"
  | "sent"
  | "drafts"
  | "subscribers"
  | "all-users"
  | "templates";

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const formatTimestamp = (iso?: string) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AdminNewsletterPage = () => {
  const { data: meData } = useMeQuery();
  const {
    data: subsData,
    isLoading: loadingSubs,
    isError: errorSubs,
  } = useGetNewsletterSubscribersQuery();
  const { data: campaignsData, isLoading: loadingCampaigns } =
    useGetMailCampaignsQuery();

  const [sendNewsletter, { isLoading: sending }] = useSendNewsletterMutation();
  const [saveMailDraft, { isLoading: savingDraft }] = useSaveMailDraftMutation();
  const [deleteCampaign, { isLoading: deleting }] =
    useDeleteMailCampaignMutation();
  const [toggleSubscriber] = useAdminToggleSubscriberMutation();

  const subscribers: MailUser[] = useMemo(() => {
    if (Array.isArray(subsData?.subscribers)) return subsData.subscribers;
    if (Array.isArray(subsData?.data?.subscribers))
      return subsData.data.subscribers;
    return [];
  }, [subsData]);

  const allUsers: MailUser[] = useMemo(() => {
    if (Array.isArray(subsData?.allUsers)) return subsData.allUsers;
    return subscribers;
  }, [subsData, subscribers]);

  const campaigns: MailCampaign[] = useMemo(
    () => campaignsData?.campaigns ?? [],
    [campaignsData]
  );

  const sentCampaigns = useMemo(
    () => campaigns.filter((c) => c.status !== "draft"),
    [campaigns]
  );
  const draftCampaigns = useMemo(
    () => campaigns.filter((c) => c.status === "draft"),
    [campaigns]
  );

  const mailConfigured =
    subsData?.mailConfigured ?? campaignsData?.mailConfigured ?? true;

  // Navigation & layout state
  const [folder, setFolder] = useState<MailFolder>("compose");
  const [railOpen, setRailOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState<MailCampaign | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<MailCampaign | null>(null);

  // Compose state
  const [editingDraftId, setEditingDraftId] = useState<string | undefined>();
  const [templateKey, setTemplateKey] = useState<MailTemplateKey>("digest");
  const [audience, setAudience] = useState<MailAudience>("subscribers");
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [customEmailInput, setCustomEmailInput] = useState("");
  const [subject, setSubject] = useState(MAIL_TEMPLATES[0].subject);
  const [previewText, setPreviewText] = useState(MAIL_TEMPLATES[0].previewText);
  const [htmlBody, setHtmlBody] = useState(MAIL_TEMPLATES[0].html);
  const [editorMode, setEditorMode] = useState<"split" | "code" | "preview">(
    "split"
  );
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );

  // Dialogs
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testEmail, setTestEmail] = useState(
    (meData?.user as { email?: string } | undefined)?.email || ""
  );

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Derived recipients count
  const activeRecipientCount = useMemo(() => {
    if (audience === "subscribers") return subscribers.length;
    if (audience === "all-users") return allUsers.length;
    return selectedEmails.length;
  }, [audience, subscribers.length, allUsers.length, selectedEmails.length]);

  const filteredDirectory = useMemo(() => {
    const base = folder === "all-users" ? allUsers : subscribers;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return base;
    return base.filter((u) =>
      [u.fullName, u.email, u.phone, u.role].some((f) =>
        f?.toLowerCase().includes(q)
      )
    );
  }, [folder, allUsers, subscribers, searchTerm]);

  const filteredCampaigns = useMemo(() => {
    const base = folder === "drafts" ? draftCampaigns : sentCampaigns;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return base;
    return base.filter((c) =>
      [c.subject, c.previewText, c.audience, c.status].some((f) =>
        f?.toLowerCase().includes(q)
      )
    );
  }, [folder, draftCampaigns, sentCampaigns, searchTerm]);

  // Insert HTML snippet at cursor
  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setHtmlBody((prev) => `${prev}\n${snippet}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = htmlBody.slice(0, start) + snippet + htmlBody.slice(end);
    setHtmlBody(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const applyTemplate = (tpl: (typeof MAIL_TEMPLATES)[number]) => {
    setEditingDraftId(undefined);
    setTemplateKey(tpl.key);
    setSubject(tpl.subject);
    setPreviewText(tpl.previewText);
    setHtmlBody(tpl.html);
    setFolder("compose");
    toast.success(`Loaded "${tpl.label}" template`);
  };

  const openDraftInComposer = (draft: MailCampaign) => {
    setEditingDraftId(draft._id);
    setTemplateKey(draft.template || "blank");
    setAudience(draft.audience || "subscribers");
    setSelectedEmails(
      draft.audience === "selected" || draft.audience === "custom"
        ? draft.recipients || []
        : []
    );
    setSubject(draft.subject);
    setPreviewText(draft.previewText || "");
    setHtmlBody(draft.html);
    setFolder("compose");
    toast.success("Draft loaded in composer");
  };

  const duplicateCampaignAsDraft = (campaign: MailCampaign) => {
    setEditingDraftId(undefined);
    setTemplateKey(campaign.template || "blank");
    setAudience(campaign.audience || "subscribers");
    setSelectedEmails(
      campaign.audience === "selected" || campaign.audience === "custom"
        ? campaign.recipients || []
        : []
    );
    setSubject(`${campaign.subject} (Copy)`);
    setPreviewText(campaign.previewText || "");
    setHtmlBody(campaign.html);
    setFolder("compose");
    toast.success("Cloned into new email composer");
  };

  const handleAddCustomEmails = () => {
    const tokens = customEmailInput
      .split(/[\s,;]+/)
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (!tokens.length) return;
    const valid = tokens.filter(isValidEmail);
    const invalid = tokens.filter((t) => !isValidEmail(t));
    if (valid.length > 0) {
      setSelectedEmails((prev) => Array.from(new Set([...prev, ...valid])));
      setCustomEmailInput("");
    }
    if (invalid.length > 0) {
      toast.error(`Skipped invalid email: ${invalid[0]}`);
    }
  };

  const handleSaveDraft = async () => {
    if (!subject.trim()) {
      toast.error("Please enter a subject before saving a draft");
      return;
    }
    try {
      const res = await saveMailDraft({
        _id: editingDraftId,
        subject: subject.trim(),
        previewText: previewText.trim(),
        html: htmlBody,
        template: templateKey,
        audience,
        recipients:
          audience === "selected" || audience === "custom"
            ? selectedEmails
            : [],
      }).unwrap();
      setEditingDraftId(res.campaign._id);
      toast.success(res.message || "Draft saved");
    } catch (err) {
      const e = err as { data?: { message?: string } };
      toast.error(e?.data?.message || "Failed to save draft");
    }
  };

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !htmlBody.trim()) {
      toast.error("Subject and email content are required");
      return;
    }
    const target =
      testEmail.trim() ||
      (meData?.user as { email?: string } | undefined)?.email ||
      "";
    if (!isValidEmail(target)) {
      toast.error("Enter a valid test email address");
      return;
    }
    try {
      const res = await sendNewsletter({
        subject: subject.trim(),
        previewText: previewText.trim(),
        html: htmlBody,
        template: templateKey,
        isTest: true,
        testEmail: target,
      }).unwrap();
      toast.success(res.message || `Test email sent to ${target}`);
      setTestModalOpen(false);
    } catch (err) {
      const e = err as { data?: { message?: string } };
      toast.error(e?.data?.message || "Test email failed. Check SMTP config.");
    }
  };

  const handleConfirmSendCampaign = async () => {
    try {
      const res = await sendNewsletter({
        subject: subject.trim(),
        previewText: previewText.trim(),
        html: htmlBody,
        template: templateKey,
        audience,
        recipients:
          audience === "selected" || audience === "custom"
            ? selectedEmails
            : [],
        draftId: editingDraftId,
      }).unwrap();
      toast.success(res.message || "Campaign sent!");
      setConfirmSendOpen(false);
      setEditingDraftId(undefined);
      if (res.campaign) {
        setSelectedCampaign(res.campaign);
      }
      setFolder("sent");
    } catch (err) {
      const e = err as { data?: { message?: string } };
      toast.error(e?.data?.message || "Failed to send campaign");
      setConfirmSendOpen(false);
    }
  };

  const handleDeleteCampaign = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCampaign(deleteTarget._id).unwrap();
      if (selectedCampaign?._id === deleteTarget._id) {
        setSelectedCampaign(null);
      }
      if (editingDraftId === deleteTarget._id) {
        setEditingDraftId(undefined);
      }
      toast.success("Deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Could not delete item");
    }
  };

  const handleToggleUserSub = async (user: MailUser) => {
    const currentlySub = Boolean(user.preferences?.newsletterSubscribed);
    try {
      const res = await toggleSubscriber({
        userId: user._id,
        subscribed: !currentlySub,
      }).unwrap();
      toast.success(res.message);
    } catch {
      toast.error("Could not update subscription");
    }
  };

  const toggleSelectEmail = (email: string) => {
    setSelectedEmails((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );
  };

  const toggleSelectAllVisible = () => {
    const visibleEmails = filteredDirectory.map((u) => u.email);
    const allSelected =
      visibleEmails.length > 0 &&
      visibleEmails.every((e) => selectedEmails.includes(e));
    if (allSelected) {
      setSelectedEmails((prev) => prev.filter((e) => !visibleEmails.includes(e)));
    } else {
      setSelectedEmails((prev) =>
        Array.from(new Set([...prev, ...visibleEmails]))
      );
    }
  };

  const handleEmailSelected = () => {
    setAudience("selected");
    setFolder("compose");
    toast.success(`Targeting ${selectedEmails.length} selected recipient(s)`);
  };

  const handleExportCSV = () => {
    const list = folder === "all-users" ? allUsers : subscribers;
    if (list.length === 0) {
      toast.error("No records to export");
      return;
    }
    const headers = ["Full Name", "Email", "Phone", "Subscribed", "Language"];
    const rows = list.map((u) => [
      `"${(u.fullName || "").replace(/"/g, '""')}"`,
      `"${u.email}"`,
      `"${u.phone || ""}"`,
      `"${u.preferences?.newsletterSubscribed ? "Yes" : "No"}"`,
      `"${(u.preferences?.language || "EN").toUpperCase()}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download =
      folder === "all-users"
        ? "bookstore-all-users.csv"
        : "bookstore-subscribers.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast.success(`Copied ${email}`);
    } catch {
      toast.error("Could not copy email");
    }
  };

  const folderItems: {
    key: MailFolder;
    label: string;
    icon: typeof Mail;
    count?: number;
  }[] = [
    { key: "compose", label: "Compose", icon: PenSquare },
    { key: "sent", label: "Sent History", icon: Send, count: sentCampaigns.length },
    { key: "drafts", label: "Drafts", icon: FileText, count: draftCampaigns.length },
    {
      key: "subscribers",
      label: "Subscribers",
      icon: UserCheck,
      count: subscribers.length,
    },
    { key: "all-users", label: "All Users", icon: Users, count: allUsers.length },
    {
      key: "templates",
      label: "Templates",
      icon: LayoutTemplate,
      count: MAIL_TEMPLATES.length,
    },
  ];

  const statusBadge = (status: MailCampaign["status"]) => {
    if (status === "sent")
      return (
        <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 gap-1 text-[10px]">
          <CheckCircle2 className="w-3 h-3" />
          Sent
        </Badge>
      );
    if (status === "partial")
      return (
        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 gap-1 text-[10px]">
          <AlertTriangle className="w-3 h-3" />
          Partial
        </Badge>
      );
    if (status === "failed")
      return (
        <Badge className="bg-red-100 text-red-700 hover:bg-red-100 gap-1 text-[10px]">
          <XCircle className="w-3 h-3" />
          Failed
        </Badge>
      );
    return (
      <Badge variant="secondary" className="text-[10px] gap-1">
        <FileText className="w-3 h-3" />
        Draft
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Status & KPI Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setRailOpen((v) => !v)}
            title={railOpen ? "Hide mail folders" : "Show mail folders"}
            className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-brand-navy hover:bg-slate-50 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors"
          >
            <PanelLeft className="w-4 h-4" />
            <span className="hidden sm:inline">
              {railOpen ? "Hide Folders" : "Folders"}
            </span>
          </button>

          <div>
            <h2 className="text-xl font-semibold text-slate-900 leading-tight">
              Mail Center
            </h2>
            <p className="text-xs text-slate-500">
              Compose branded campaigns, manage subscribers, drafts, and templates
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border",
              mailConfigured
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-amber-50 border-amber-200 text-amber-800"
            )}
          >
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                mailConfigured ? "bg-emerald-500" : "bg-amber-500"
              )}
            />
            {mailConfigured ? "SMTP Ready" : "SMTP Not Configured"}
          </span>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-full px-3 py-1 tabular-nums">
            <span>
              <strong className="text-brand-navy">{subscribers.length}</strong>{" "}
              subscribers
            </span>
            <span className="text-slate-300">·</span>
            <span>
              <strong className="text-slate-900">{sentCampaigns.length}</strong>{" "}
              sent
            </span>
            <span className="text-slate-300">·</span>
            <span>
              <strong className="text-slate-900">{draftCampaigns.length}</strong>{" "}
              drafts
            </span>
          </div>
        </div>
      </div>

      {/* Main Multi-Pane Mail Shell */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden flex flex-col md:flex-row min-h-[680px]">
        {/* Left Folder Rail */}
        {railOpen && (
          <aside className="w-full md:w-56 shrink-0 bg-slate-50/70 border-b md:border-b-0 md:border-r border-slate-200/80 p-3 flex flex-col gap-3">
            <Button
              onClick={() => {
                setEditingDraftId(undefined);
                setFolder("compose");
              }}
              className="w-full h-10 bg-brand-navy hover:bg-brand-navy-light text-white shadow-xs cursor-pointer"
            >
              <PenSquare className="w-4 h-4" />
              New Campaign
            </Button>

            <nav className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-1 gap-1">
              {folderItems.map((item) => {
                const isActive = folder === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setFolder(item.key);
                      setSearchTerm("");
                      if (item.key !== "sent" && item.key !== "drafts") {
                        setSelectedCampaign(null);
                      }
                    }}
                    className={cn(
                      "flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                      isActive
                        ? "bg-brand-navy/10 text-brand-navy font-semibold"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    )}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <item.icon
                        className={cn(
                          "w-4 h-4 shrink-0",
                          isActive ? "text-brand-navy" : "text-slate-400"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded-full tabular-nums font-semibold",
                          isActive
                            ? "bg-brand-navy text-white"
                            : "bg-slate-200/80 text-slate-600"
                        )}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Tips Card */}
            <div className="hidden md:block mt-auto p-3 rounded-xl bg-amber-50/80 border border-amber-200/70 space-y-1.5">
              <p className="text-[11px] font-semibold text-amber-900 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Personalization
              </p>
              <p className="text-[11px] text-amber-800/90 leading-relaxed">
                Use{" "}
                <code className="px-1 py-0.5 rounded bg-white border border-amber-200 text-[10px] font-mono">
                  {"{{name}}"}
                </code>{" "}
                in your body to automatically greet each reader by name.
              </p>
            </div>
          </aside>
        )}

        {/* Workspace Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* ---------------- COMPOSE STUDIO ---------------- */}
          {folder === "compose" && (
            <div className="flex-1 flex flex-col">
              {/* Compose Action Toolbar */}
              <div className="px-4 sm:px-5 py-3 border-b border-slate-200/80 bg-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {editingDraftId ? "Editing Draft" : "Compose Campaign"}
                  </span>
                  {editingDraftId && (
                    <Badge variant="secondary" className="text-[10px]">
                      Draft Saved
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* View Mode Toggle */}
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    {(
                      [
                        { id: "code", label: "Edit", icon: Code2 },
                        { id: "split", label: "Split", icon: Eye },
                        { id: "preview", label: "Preview", icon: Monitor },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setEditorMode(m.id)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer",
                          editorMode === m.id
                            ? "bg-white text-brand-navy shadow-xs"
                            : "text-slate-500 hover:text-slate-800"
                        )}
                      >
                        <m.icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{m.label}</span>
                      </button>
                    ))}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setTestEmail(
                        (meData?.user as { email?: string } | undefined)?.email ||
                          ""
                      );
                      setTestModalOpen(true);
                    }}
                    className="h-8 text-xs cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    Test
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={savingDraft}
                    onClick={handleSaveDraft}
                    className="h-8 text-xs cursor-pointer"
                  >
                    {savingDraft ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    Save Draft
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    disabled={sending}
                    onClick={() => {
                      if (!subject.trim() || !htmlBody.trim()) {
                        toast.error("Subject and email body are required");
                        return;
                      }
                      if (activeRecipientCount === 0) {
                        toast.error("Select at least one recipient first");
                        return;
                      }
                      setConfirmSendOpen(true);
                    }}
                    className="h-8 text-xs bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
                  >
                    {sending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    Send ({activeRecipientCount})
                  </Button>
                </div>
              </div>

              {/* Meta Fields: Audience, Subject, Preheader */}
              <div className="px-4 sm:px-5 py-4 border-b border-slate-100 bg-slate-50/40 space-y-3">
                {/* Audience Selector Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 w-16 shrink-0">
                    To:
                  </span>
                  {(
                    [
                      {
                        id: "subscribers",
                        label: `Subscribers (${subscribers.length})`,
                      },
                      { id: "all-users", label: `All Users (${allUsers.length})` },
                      {
                        id: "selected",
                        label: `Selected (${selectedEmails.length})`,
                      },
                      { id: "custom", label: "Custom Emails" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAudience(opt.id)}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer",
                        audience === opt.id
                          ? "bg-brand-navy text-white"
                          : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Custom / Selected email chips */}
                {(audience === "selected" || audience === "custom") && (
                  <div className="pl-0 sm:pl-18 space-y-2">
                    <div className="flex gap-2">
                      <Input
                        value={customEmailInput}
                        onChange={(e) => setCustomEmailInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddCustomEmails();
                          }
                        }}
                        placeholder="Add email(s) separated by comma or space..."
                        className="h-8 text-xs bg-white"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleAddCustomEmails}
                        className="h-8 text-xs shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </Button>
                    </div>
                    {selectedEmails.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                        {selectedEmails.map((em) => (
                          <span
                            key={em}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-navy/10 text-brand-navy text-[11px] font-medium"
                          >
                            {em}
                            <button
                              type="button"
                              onClick={() => toggleSelectEmail(em)}
                              className="hover:text-red-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <Label
                      htmlFor="mail-subject"
                      className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 w-16 shrink-0"
                    >
                      Subject:
                    </Label>
                    <Input
                      id="mail-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Write a compelling subject line..."
                      className="h-9 bg-white text-sm font-medium"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Label
                      htmlFor="mail-preheader"
                      className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 w-16 shrink-0"
                    >
                      Preview:
                    </Label>
                    <Input
                      id="mail-preheader"
                      value={previewText}
                      onChange={(e) => setPreviewText(e.target.value)}
                      placeholder="Inbox snippet text (optional)"
                      className="h-9 bg-white text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Editor + Live Preview Panes */}
              <div
                className={cn(
                  "flex-1 grid min-h-[460px]",
                  editorMode === "split" ? "grid-cols-1 xl:grid-cols-2" : "grid-cols-1"
                )}
              >
                {/* Left: Formatting Toolbar & HTML Editor */}
                {editorMode !== "preview" && (
                  <div className="flex flex-col border-b xl:border-b-0 xl:border-r border-slate-200/80">
                    {/* Formatting Snippet Toolbar */}
                    <div className="px-3 py-2 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center gap-1">
                      {[
                        {
                          icon: Bold,
                          title: "Bold text",
                          snippet: "<strong>Bold text</strong>",
                        },
                        {
                          icon: Italic,
                          title: "Italic text",
                          snippet: "<em>Italic text</em>",
                        },
                        {
                          icon: Heading2,
                          title: "Section Heading",
                          snippet: `\n<h3 style="margin:18px 0 8px;color:#0B2B4B;font-size:18px;">Section Title</h3>\n`,
                        },
                        {
                          icon: List,
                          title: "Bullet list",
                          snippet: `\n<ul style="margin:10px 0 16px;padding-left:20px;">\n  <li>Item one</li>\n  <li>Item two</li>\n</ul>\n`,
                        },
                        {
                          icon: Quote,
                          title: "Quote block",
                          snippet: `\n<blockquote style="margin:16px 0;padding:12px 16px;background:#F8FAFC;border-left:4px solid #0B2B4B;font-style:italic;">“Your inspiring quote here.”</blockquote>\n`,
                        },
                        {
                          icon: Link2,
                          title: "CTA Button",
                          snippet: `\n<p style="margin:18px 0;"><a href="${
                            typeof window !== "undefined" ? window.location.origin : ""
                          }/shop" style="display:inline-block;background:#0B2B4B;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:10px 20px;border-radius:8px;">Shop Now →</a></p>\n`,
                        },
                        {
                          icon: Tag,
                          title: "Coupon box",
                          snippet: `\n<div style="text-align:center;background:#FFFBEB;border:2px dashed #D97706;border-radius:10px;padding:16px;margin:16px 0;">\n  <p style="margin:0;font-size:22px;font-weight:800;color:#0B2B4B;">SAVE100</p>\n  <p style="margin:4px 0 0;font-size:12px;color:#78350F;">Use at checkout</p>\n</div>\n`,
                        },
                      ].map((tool) => (
                        <button
                          key={tool.title}
                          type="button"
                          title={tool.title}
                          onClick={() => insertSnippet(tool.snippet)}
                          className="h-7 w-7 rounded-md flex items-center justify-center text-slate-600 hover:bg-white hover:text-brand-navy hover:shadow-xs transition-all cursor-pointer"
                        >
                          <tool.icon className="w-3.5 h-3.5" />
                        </button>
                      ))}

                      <div className="h-4 w-px bg-slate-200 mx-1" />

                      <button
                        type="button"
                        onClick={() => insertSnippet("{{name}}")}
                        className="h-7 px-2 rounded-md text-[11px] font-mono font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 cursor-pointer"
                      >
                        + {"{{name}}"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setFolder("templates")}
                        className="ml-auto h-7 px-2 rounded-md text-[11px] font-medium text-slate-600 hover:bg-white hover:text-brand-navy inline-flex items-center gap-1 cursor-pointer"
                      >
                        <LayoutTemplate className="w-3.5 h-3.5" />
                        Templates
                      </button>
                    </div>

                    <Textarea
                      ref={textareaRef}
                      value={htmlBody}
                      onChange={(e) => setHtmlBody(e.target.value)}
                      placeholder="Write your HTML or plain message here..."
                      className="flex-1 min-h-[380px] border-0 rounded-none focus-visible:ring-0 font-mono text-xs leading-relaxed p-4 resize-none bg-white"
                    />
                  </div>
                )}

                {/* Right: Branded Live Email Preview */}
                {editorMode !== "code" && (
                  <div className="flex flex-col bg-[#F4F3EF]">
                    <div className="px-4 py-2 bg-slate-100/90 border-b border-slate-200/80 flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Live Branded Preview
                      </span>
                      <div className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 p-0.5">
                        <button
                          type="button"
                          onClick={() => setPreviewDevice("desktop")}
                          title="Desktop preview"
                          className={cn(
                            "p-1 rounded cursor-pointer",
                            previewDevice === "desktop"
                              ? "bg-brand-navy text-white"
                              : "text-slate-500"
                          )}
                        >
                          <Monitor className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewDevice("mobile")}
                          title="Mobile preview"
                          className={cn(
                            "p-1 rounded cursor-pointer",
                            previewDevice === "mobile"
                              ? "bg-brand-navy text-white"
                              : "text-slate-500"
                          )}
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 flex justify-center">
                      <div
                        className={cn(
                          "w-full transition-all duration-200",
                          previewDevice === "mobile" ? "max-w-[375px]" : "max-w-full"
                        )}
                        dangerouslySetInnerHTML={{
                          __html: wrapEmailPreviewHtml(
                            subject,
                            htmlBody.replace(/\{\{\s*name\s*\}\}/gi, "Reader")
                          ),
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------- SENT HISTORY & DRAFTS ---------------- */}
          {(folder === "sent" || folder === "drafts") && (
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
              {/* Campaign List */}
              <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col">
                <div className="p-3.5 border-b border-slate-100">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={`Search ${folder}...`}
                      className="pl-9 h-9 bg-slate-50/70"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                  {loadingCampaigns ? (
                    <div className="py-16 flex flex-col items-center gap-2 text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin text-brand-navy" />
                      <span className="text-xs">Loading campaigns...</span>
                    </div>
                  ) : filteredCampaigns.length === 0 ? (
                    <div className="py-16 px-6 text-center space-y-2">
                      <Mail className="w-9 h-9 text-slate-300 mx-auto" />
                      <p className="text-sm font-medium text-slate-700">
                        {folder === "drafts"
                          ? "No saved drafts"
                          : "No sent campaigns yet"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {folder === "drafts"
                          ? "Save an email in the Composer to revisit it later."
                          : "Send your first campaign to see delivery logs here."}
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setFolder("compose")}
                        className="mt-2"
                      >
                        Compose Email
                      </Button>
                    </div>
                  ) : (
                    filteredCampaigns.map((c) => {
                      const active = selectedCampaign?._id === c._id;
                      return (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => setSelectedCampaign(c)}
                          className={cn(
                            "w-full text-left p-4 hover:bg-slate-50 transition-colors cursor-pointer space-y-1.5",
                            active && "bg-brand-navy/5 border-l-2 border-l-brand-navy"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                              {c.subject || "(No subject)"}
                            </p>
                            {statusBadge(c.status)}
                          </div>
                          {c.previewText && (
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {c.previewText}
                            </p>
                          )}
                          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5 tabular-nums">
                            <span className="capitalize">
                              {c.audience} ·{" "}
                              {c.status === "draft"
                                ? `${c.recipients.length || 0} targeted`
                                : `${c.sentCount} delivered`}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatTimestamp(c.sentAt || c.updatedAt)}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Campaign Preview Pane */}
              <div className="lg:col-span-7 flex flex-col bg-[#F4F3EF]">
                {selectedCampaign ? (
                  <>
                    <div className="p-4 bg-white border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-slate-900 truncate">
                            {selectedCampaign.subject}
                          </h3>
                          {statusBadge(selectedCampaign.status)}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {selectedCampaign.status === "draft"
                            ? `Last saved ${formatTimestamp(selectedCampaign.updatedAt)}`
                            : `Sent ${formatTimestamp(
                                selectedCampaign.sentAt
                              )} · ${selectedCampaign.sentCount} sent, ${
                                selectedCampaign.failedCount
                              } failed`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {selectedCampaign.status === "draft" ? (
                          <Button
                            size="sm"
                            onClick={() => openDraftInComposer(selectedCampaign)}
                            className="h-8 text-xs bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
                          >
                            <PenSquare className="w-3.5 h-3.5" />
                            Edit Draft
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              duplicateCampaignAsDraft(selectedCampaign)
                            }
                            className="h-8 text-xs cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            Duplicate
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDeleteTarget(selectedCampaign)}
                          className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {selectedCampaign.errorSummary && (
                      <div className="mx-4 mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                        <strong>Delivery note:</strong>{" "}
                        {selectedCampaign.errorSummary}
                      </div>
                    )}

                    <div className="flex-1 overflow-y-auto p-3">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: wrapEmailPreviewHtml(
                            selectedCampaign.subject,
                            selectedCampaign.html
                          ),
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-slate-400 gap-2">
                    <Mail className="w-10 h-10 text-slate-300" />
                    <p className="text-sm font-medium text-slate-600">
                      Select a campaign to inspect its preview and delivery stats
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------- SUBSCRIBERS & ALL USERS ---------------- */}
          {(folder === "subscribers" || folder === "all-users") && (
            <div className="flex-1 flex flex-col">
              <div className="p-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search name, email, phone..."
                    className="pl-9 h-9 bg-slate-50/70"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedEmails.length > 0 && (
                    <Button
                      size="sm"
                      onClick={handleEmailSelected}
                      className="h-9 bg-brand-amber hover:bg-brand-amber-hover text-white cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Email {selectedEmails.length} Selected
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleExportCSV}
                    className="h-9 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </Button>
                </div>
              </div>

              <div className="flex-1 overflow-x-auto">
                {loadingSubs ? (
                  <div className="py-16 flex flex-col items-center gap-2 text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin text-brand-navy" />
                    <span className="text-xs">Loading directory...</span>
                  </div>
                ) : errorSubs ? (
                  <div className="py-16 text-center text-sm text-red-600">
                    Failed to load user list. Please refresh.
                  </div>
                ) : filteredDirectory.length === 0 ? (
                  <div className="py-16 text-center space-y-2">
                    <Users className="w-9 h-9 text-slate-300 mx-auto" />
                    <p className="text-sm font-medium text-slate-700">
                      No matching {folder === "all-users" ? "users" : "subscribers"}
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4 w-10">
                          <input
                            type="checkbox"
                            checked={
                              filteredDirectory.length > 0 &&
                              filteredDirectory.every((u) =>
                                selectedEmails.includes(u.email)
                              )
                            }
                            onChange={toggleSelectAllVisible}
                            aria-label="Select all visible"
                            className="h-4 w-4 rounded border-slate-300 accent-brand-navy cursor-pointer"
                          />
                        </th>
                        <th className="py-3 px-4">Reader</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 hidden md:table-cell">Phone</th>
                        <th className="py-3 px-4 hidden lg:table-cell">Lang</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredDirectory.map((user) => {
                        const isSub = Boolean(
                          user.preferences?.newsletterSubscribed
                        );
                        const checked = selectedEmails.includes(user.email);
                        return (
                          <tr
                            key={user._id}
                            className={cn(
                              "hover:bg-slate-50/80 transition-colors",
                              checked && "bg-brand-navy/5"
                            )}
                          >
                            <td className="py-3 px-4">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSelectEmail(user.email)}
                                aria-label={`Select ${user.email}`}
                                className="h-4 w-4 rounded border-slate-300 accent-brand-navy cursor-pointer"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-slate-900">
                                {user.fullName || "Reader"}
                              </p>
                              <p className="text-xs text-slate-500">
                                {user.email}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              {isSub ? (
                                <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 text-[10px] gap-1">
                                  <Check className="w-3 h-3" />
                                  Subscribed
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-[10px]">
                                  Not Subscribed
                                </Badge>
                              )}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600 tabular-nums hidden md:table-cell">
                              {user.phone || "—"}
                            </td>
                            <td className="py-3 px-4 hidden lg:table-cell">
                              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                                {user.preferences?.language || "EN"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => copyEmail(user.email)}
                                  title="Copy email"
                                  className="h-7 w-7 p-0 text-slate-500 hover:text-brand-navy cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setAudience("selected");
                                    setSelectedEmails([user.email]);
                                    setFolder("compose");
                                  }}
                                  title="Send email"
                                  className="h-7 w-7 p-0 text-slate-500 hover:text-brand-navy cursor-pointer"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleToggleUserSub(user)}
                                  className={cn(
                                    "h-7 px-2 text-[11px] cursor-pointer",
                                    isSub
                                      ? "text-red-600 hover:bg-red-50 hover:text-red-700"
                                      : "text-emerald-700 hover:bg-emerald-50"
                                  )}
                                >
                                  {isSub ? (
                                    <>
                                      <UserMinus className="w-3 h-3" />
                                      Unsub
                                    </>
                                  ) : (
                                    <>
                                      <UserPlus className="w-3 h-3" />
                                      Opt In
                                    </>
                                  )}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ---------------- TEMPLATES GALLERY ---------------- */}
          {folder === "templates" && (
            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Ready-to-Use Email Templates
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pick any branded Book Store layout to load directly into the composer
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {MAIL_TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.key}
                    className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col hover:border-brand-navy/40 hover:shadow-md transition-all"
                  >
                    <div
                      className={cn(
                        "h-24 p-4 flex flex-col justify-between text-white relative overflow-hidden",
                        tpl.accent
                      )}
                    >
                      <span className="text-[10px] uppercase tracking-widest font-semibold opacity-80">
                        Book Store Mail
                      </span>
                      <p className="font-serif-display text-lg font-semibold leading-tight">
                        {tpl.label}
                      </p>
                    </div>
                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {tpl.description}
                      </p>
                      {tpl.subject && (
                        <p className="text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 truncate">
                          <strong>Subject:</strong> {tpl.subject}
                        </p>
                      )}
                      <Button
                        size="sm"
                        onClick={() => applyTemplate(tpl)}
                        className="mt-auto w-full bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
                      >
                        Use Template
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Test Email Dialog */}
      <Dialog open={testModalOpen} onOpenChange={setTestModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Test Email</DialogTitle>
            <DialogDescription>
              Preview how your email renders inside a real inbox before sending to readers.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendTest} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="test-email-input">Recipient Email</Label>
              <Input
                id="test-email-input"
                type="email"
                required
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="admin@bookstore.in"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setTestModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={sending}
                className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FlaskConical className="w-4 h-4" />
                )}
                Send Test
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirm Send Campaign Dialog */}
      <ConfirmDialog
        open={confirmSendOpen}
        onOpenChange={setConfirmSendOpen}
        title={`Send campaign to ${activeRecipientCount} recipient${
          activeRecipientCount === 1 ? "" : "s"
        }?`}
        description={`Subject: "${subject}". This email will be delivered immediately via SMTP and logged in Sent History.`}
        confirmLabel="Send Campaign Now"
        loading={sending}
        onConfirm={handleConfirmSendCampaign}
      />

      {/* Confirm Delete Campaign/Draft Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(isOpen) => !isOpen && setDeleteTarget(null)}
        title={`Delete ${
          deleteTarget?.status === "draft" ? "draft" : "campaign log"
        }?`}
        description={`Are you sure you want to remove "${deleteTarget?.subject}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteCampaign}
      />
    </div>
  );
};

export default AdminNewsletterPage;
