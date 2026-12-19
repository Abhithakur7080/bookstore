import { useMemo, useState } from "react";
import {
  useAddReplyMutation,
  useCreateReviewMutation,
  useDeleteReplyMutation,
  useDeleteReviewMutation,
  useGetBookReviewsQuery,
  useToggleHelpfulMutation,
  useUpdateReviewMutation,
  type BookReview,
} from "@/services/review.service";
import { useAuth } from "@/hooks/useAuth";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Star,
  ThumbsUp,
  MessageSquare,
  ShieldCheck,
  AlertTriangle,
  Pencil,
  Trash2,
  Send,
  Loader2,
  X,
  Eye,
  CornerDownRight,
} from "lucide-react";
import toast from "react-hot-toast";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Outstanding",
};

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "R";

const timeAgo = (iso: string) => {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

interface BookReviewsSectionProps {
  bookId: string;
  bookTitle: string;
  initialAverage?: number;
  initialCount?: number;
}

export const BookReviewsSection = ({
  bookId,
  bookTitle,
  initialAverage = 0,
  initialCount = 0,
}: BookReviewsSectionProps) => {
  const { isAuthenticated, isAdmin, data: authData } = useAuth();
  const { openAuthModal } = useAuthModal();
  const currentUserId = String(
    (authData?.user as { _id?: string; id?: string } | undefined)?._id ||
      (authData?.user as { _id?: string; id?: string } | undefined)?.id ||
      ""
  );

  const [sortBy, setSortBy] = useState<"newest" | "helpful" | "highest" | "lowest">("newest");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);

  const { data, isLoading, isFetching } = useGetBookReviewsQuery(
    { bookId, sort: sortBy, rating: ratingFilter },
    { skip: !bookId }
  );

  const [createReview, { isLoading: creating }] = useCreateReviewMutation();
  const [updateReview, { isLoading: updating }] = useUpdateReviewMutation();
  const [deleteReview, { isLoading: deleting }] = useDeleteReviewMutation();
  const [toggleHelpful] = useToggleHelpfulMutation();
  const [addReply, { isLoading: replying }] = useAddReplyMutation();
  const [deleteReply] = useDeleteReplyMutation();

  // Review composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [spoiler, setSpoiler] = useState(false);

  // Per-review UI state
  const [openThreads, setOpenThreads] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});
  const [deleteTarget, setDeleteTarget] = useState<BookReview | null>(null);

  const reviews = useMemo(() => data?.reviews ?? [], [data]);
  const summary = data?.summary;

  // Prefer live review summary when real reviews exist, otherwise fall back to seeded catalog numbers
  const displayCount =
    summary && summary.count > 0 ? summary.count : initialCount;
  const displayAverage =
    summary && summary.count > 0 ? summary.average : initialAverage;
  const distribution = summary?.distribution ?? { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  const myReview = useMemo(
    () =>
      currentUserId
        ? reviews.find((r) => String(r.user._id) === currentUserId)
        : undefined,
    [reviews, currentUserId]
  );

  const openWriteComposer = (existing?: BookReview) => {
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    if (existing) {
      setEditingReviewId(existing._id);
      setRating(existing.rating);
      setTitle(existing.title || "");
      setComment(existing.comment);
      setSpoiler(Boolean(existing.spoiler));
    } else {
      setEditingReviewId(null);
      setRating(5);
      setTitle("");
      setComment("");
      setSpoiler(false);
    }
    setComposerOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    if (comment.trim().length < 5) {
      toast.error("Please write at least 5 characters of feedback");
      return;
    }

    try {
      if (editingReviewId) {
        await updateReview({
          reviewId: editingReviewId,
          bookId,
          rating,
          title: title.trim(),
          comment: comment.trim(),
          spoiler,
        }).unwrap();
        toast.success("Your review has been updated");
      } else {
        await createReview({
          bookId,
          rating,
          title: title.trim(),
          comment: comment.trim(),
          spoiler,
        }).unwrap();
        toast.success("Thank you for sharing your review!");
      }
      setComposerOpen(false);
      setEditingReviewId(null);
      setTitle("");
      setComment("");
      setSpoiler(false);
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Could not submit review");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteReview({ reviewId: deleteTarget._id, bookId }).unwrap();
      toast.success("Review deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete review");
    }
  };

  const handleHelpfulClick = async (reviewId: string) => {
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    try {
      await toggleHelpful({ reviewId, bookId }).unwrap();
    } catch {
      toast.error("Could not register vote");
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    const text = (replyDrafts[reviewId] || "").trim();
    if (text.length < 2) {
      toast.error("Reply must be at least 2 characters");
      return;
    }
    try {
      await addReply({ reviewId, bookId, body: text }).unwrap();
      setReplyDrafts((prev) => ({ ...prev, [reviewId]: "" }));
      setOpenThreads((prev) => ({ ...prev, [reviewId]: true }));
      toast.success("Reply posted to discussion");
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Could not post reply");
    }
  };

  const handleDeleteReply = async (reviewId: string, replyId: string) => {
    try {
      await deleteReply({ reviewId, replyId, bookId }).unwrap();
      toast.success("Reply removed");
    } catch {
      toast.error("Could not remove reply");
    }
  };

  const saving = creating || updating;

  return (
    <section
      id="reviews"
      className="space-y-8 pt-8 border-t border-slate-200/80 scroll-mt-28"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-amber mb-1">
            Reader Community
          </p>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy">
            Ratings, Reviews & Discussion
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Honest feedback and thoughtful conversations about{" "}
            <span className="font-medium text-slate-800">{bookTitle}</span>
          </p>
        </div>

        <Button
          onClick={() => openWriteComposer(myReview)}
          className="bg-brand-navy hover:bg-brand-navy-light text-white self-start sm:self-auto cursor-pointer"
        >
          <Star className="w-4 h-4 text-amber-400" />
          {myReview ? "Edit Your Review" : "Write a Review"}
        </Button>
      </div>

      {/* Overview Grid: Rating Summary + Histogram */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs">
        {/* Left: Average Score */}
        <div className="lg:col-span-4 flex flex-col items-center lg:items-start justify-center lg:border-r lg:border-slate-100 lg:pr-6 text-center lg:text-left">
          <div className="flex items-baseline gap-2">
            <span className="font-serif-display text-5xl font-bold text-brand-navy tabular-nums">
              {displayAverage > 0 ? displayAverage.toFixed(1) : "—"}
            </span>
            <span className="text-sm text-slate-400 font-medium">/ 5.0</span>
          </div>

          <div className="flex items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  "w-5 h-5",
                  star <= Math.round(displayAverage)
                    ? "text-amber-400 fill-amber-400"
                    : "text-slate-200 fill-slate-100"
                )}
              />
            ))}
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            {summary && summary.count > 0
              ? `Based on ${summary.count} reader ${
                  summary.count === 1 ? "review" : "reviews"
                }`
              : displayCount > 0
              ? `${displayCount.toLocaleString("en-IN")} catalog ratings · Be the first to start a discussion`
              : "No reviews yet · Share the first rating!"}
          </p>
        </div>

        {/* Right: Interactive Star Distribution Bars */}
        <div className="lg:col-span-8 flex flex-col justify-center space-y-2.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const cnt = distribution[star] ?? 0;
            const totalWritten = summary?.count || 0;
            const pct = totalWritten > 0 ? Math.round((cnt / totalWritten) * 100) : 0;
            const active = ratingFilter === star;

            return (
              <button
                key={star}
                type="button"
                onClick={() =>
                  setRatingFilter((prev) => (prev === star ? null : star))
                }
                className={cn(
                  "w-full flex items-center gap-3 text-xs rounded-lg px-2 py-1 -mx-2 transition-colors cursor-pointer",
                  active ? "bg-amber-50 ring-1 ring-amber-200" : "hover:bg-slate-50"
                )}
              >
                <span className="w-12 font-medium text-slate-700 inline-flex items-center gap-1 shrink-0 tabular-nums">
                  {star}
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-amber transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-16 text-right text-slate-500 tabular-nums shrink-0">
                  {pct}% ({cnt})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Review Composer */}
      {composerOpen && (
        <form
          onSubmit={handleSubmitReview}
          className="bg-white border-2 border-brand-navy/15 rounded-2xl p-6 sm:p-7 shadow-sm space-y-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-brand-navy">
                {editingReviewId ? "Update Your Review" : "Share Your Feedback"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Rate this book and join the reader discussion
              </p>
            </div>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="Close review form"
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Interactive Star Picker */}
          <div className="space-y-1.5">
            <Label>Your Rating *</Label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
                    className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "w-7 h-7 transition-colors",
                        filled
                          ? "text-amber-400 fill-amber-400"
                          : "text-slate-300"
                      )}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-sm font-medium text-brand-navy">
                {RATING_LABELS[hoverRating || rating]}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-headline">Review Headline (optional)</Label>
            <Input
              id="review-headline"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
              placeholder="Summarize your thoughts in one line..."
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="review-comment">Your Review & Thoughts *</Label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {comment.length} / 2500
              </span>
            </div>
            <Textarea
              id="review-comment"
              rows={4}
              required
              maxLength={2500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What stood out about the writing, pacing, ideas, or characters?"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={spoiler}
                onChange={(e) => setSpoiler(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-amber-600"
              />
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              Mark this review as containing spoilers
            </label>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setComposerOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingReviewId ? "Save Changes" : "Post Review"}
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Filter & Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-slate-800 tabular-nums">
            {reviews.length}{" "}
            {reviews.length === 1 ? "Discussion Thread" : "Discussion Threads"}
          </p>
          {ratingFilter && (
            <button
              type="button"
              onClick={() => setRatingFilter(null)}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-medium hover:bg-amber-200 transition-colors cursor-pointer"
            >
              {ratingFilter} Star only
              <X className="w-3 h-3" />
            </button>
          )}
          {isFetching && !isLoading && (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
          )}
        </div>

        <Select
          value={sortBy}
          onValueChange={(v) => setSortBy(v as typeof sortBy)}
        >
          <SelectTrigger className="w-[170px] h-9 bg-white">
            <SelectValue placeholder="Sort reviews" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Sort: Most Recent</SelectItem>
            <SelectItem value="helpful">Sort: Most Helpful</SelectItem>
            <SelectItem value="highest">Sort: Highest Rated</SelectItem>
            <SelectItem value="lowest">Sort: Lowest Rated</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reviews & Discussion Threads List */}
      {isLoading ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 flex items-center justify-center gap-2 text-slate-500 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-brand-navy" />
          Loading reader reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-3">
          <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-base font-medium text-slate-800">
            {ratingFilter
              ? `No ${ratingFilter}-star reviews yet`
              : "Start the conversation about this book"}
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {ratingFilter
              ? "Clear the star filter to view all reader feedback and discussions."
              : "Share your rating, favorite takeaways, or questions with other readers."}
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            {ratingFilter && (
              <Button variant="outline" size="sm" onClick={() => setRatingFilter(null)}>
                Clear Filter
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => openWriteComposer()}
              className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
            >
              Write the First Review
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isOwner = Boolean(
              currentUserId && String(review.user._id) === currentUserId
            );
            const hasVoted = Boolean(
              currentUserId && review.helpfulVotes.includes(currentUserId)
            );
            const spoilerHidden = review.spoiler && !revealedSpoilers[review._id];
            const threadOpen = Boolean(openThreads[review._id]);

            return (
              <article
                key={review._id}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs"
              >
                {/* Reviewer Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-brand-navy text-white text-xs font-semibold flex items-center justify-center shrink-0">
                      {getInitials(review.user.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {review.user.name}
                        </span>
                        {review.user.role === "admin" && (
                          <Badge className="bg-brand-navy/10 text-brand-navy hover:bg-brand-navy/10 text-[10px] px-1.5 py-0">
                            Staff
                          </Badge>
                        )}
                        {review.verifiedPurchase && (
                          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50 text-[10px] gap-1 px-1.5 py-0">
                            <ShieldCheck className="w-3 h-3" />
                            Verified Purchase
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="inline-flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={cn(
                                "w-3.5 h-3.5",
                                s <= review.rating
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-slate-200 fill-slate-100"
                              )}
                            />
                          ))}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {timeAgo(review.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {(isOwner || isAdmin) && (
                    <div className="flex items-center gap-1 shrink-0">
                      {isOwner && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openWriteComposer(review)}
                          aria-label="Edit review"
                          className="h-8 w-8 text-slate-400 hover:text-brand-navy cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setDeleteTarget(review)}
                        aria-label="Delete review"
                        className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* Headline & Comment */}
                <div className="space-y-1.5">
                  {review.title && (
                    <h3 className="text-base font-semibold text-slate-900">
                      {review.title}
                    </h3>
                  )}

                  {spoilerHidden ? (
                    <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-medium text-amber-900 inline-flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        This review contains spoilers for this book.
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setRevealedSpoilers((prev) => ({
                            ...prev,
                            [review._id]: true,
                          }))
                        }
                        className="h-7 text-xs bg-white cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Reveal
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {review.comment}
                    </p>
                  )}
                </div>

                {/* Actions: Helpful & Discussion Replies */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleHelpfulClick(review._id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                      hasVoted
                        ? "bg-brand-navy text-white border-brand-navy"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-brand-navy"
                    )}
                  >
                    <ThumbsUp
                      className={cn("w-3.5 h-3.5", hasVoted && "fill-white")}
                    />
                    Helpful
                    <span className="tabular-nums font-semibold">
                      ({review.helpfulCount})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setOpenThreads((prev) => ({
                        ...prev,
                        [review._id]: !prev[review._id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-brand-navy transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {review.replies.length > 0
                      ? `Discussion (${review.replies.length})`
                      : "Reply"}
                  </button>
                </div>

                {/* Nested Discussion Thread */}
                {(threadOpen || review.replies.length > 0) && (
                  <div className="mt-3 pl-4 sm:pl-6 border-l-2 border-slate-100 space-y-3 pt-1">
                    {review.replies.length > 0 && (
                      <div className="space-y-2.5">
                        {review.replies.map((rep) => {
                          const canDeleteRep =
                            isAdmin ||
                            Boolean(
                              currentUserId &&
                                String(rep.user._id) === currentUserId
                            );
                          return (
                            <div
                              key={rep._id}
                              className="bg-slate-50/80 border border-slate-100 rounded-xl p-3 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-2.5 min-w-0">
                                <span className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                                  {getInitials(rep.user.name)}
                                </span>
                                <div className="min-w-0 space-y-0.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-semibold text-slate-900">
                                      {rep.user.name}
                                    </span>
                                    {rep.user.role === "admin" && (
                                      <Badge className="bg-brand-navy/10 text-brand-navy text-[9px] px-1 py-0">
                                        Staff
                                      </Badge>
                                    )}
                                    <span className="text-[11px] text-slate-400">
                                      · {timeAgo(rep.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line">
                                    {rep.body}
                                  </p>
                                </div>
                              </div>

                              {canDeleteRep && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteReply(review._id, rep._id)
                                  }
                                  aria-label="Delete reply"
                                  className="text-slate-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Reply Input */}
                    {threadOpen && (
                      <form
                        onSubmit={(e) => handleReplySubmit(e, review._id)}
                        className="flex items-center gap-2"
                      >
                        <CornerDownRight className="w-4 h-4 text-slate-300 shrink-0" />
                        <Input
                          value={replyDrafts[review._id] || ""}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [review._id]: e.target.value,
                            }))
                          }
                          placeholder={
                            isAuthenticated
                              ? "Add to this discussion..."
                              : "Sign in to join the discussion..."
                          }
                          maxLength={1000}
                          className="h-9 text-xs bg-slate-50/70"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={replying}
                          className="h-9 px-3 bg-brand-navy hover:bg-brand-navy-light text-white shrink-0 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </Button>
                      </form>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(isOpen) => !isOpen && setDeleteTarget(null)}
        title="Delete this review?"
        description="This will remove the review and all replies in its discussion thread."
        confirmLabel="Delete Review"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
};
