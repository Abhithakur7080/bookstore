import { createApi } from "@reduxjs/toolkit/query/react";
import type { GenericResponse } from "@/types/auth";
import { createCustomBaseQuery } from "./customBaseQuery";

export interface MailUser {
  _id: string;
  email: string;
  fullName?: string;
  role: "admin" | "user";
  phone?: string;
  isVerified?: boolean;
  createdAt?: string;
  preferences?: {
    newsletterSubscribed?: boolean;
    language?: string;
    currency?: string;
    favoriteGenres?: string[];
  };
}

export type MailTemplateKey =
  | "blank"
  | "digest"
  | "new-releases"
  | "offer"
  | "author-spotlight"
  | "announcement";

export type MailAudience = "subscribers" | "all-users" | "selected" | "custom";

export interface MailCampaign {
  _id: string;
  subject: string;
  previewText?: string;
  html: string;
  bodyText?: string;
  template: MailTemplateKey;
  audience: MailAudience;
  recipients: string[];
  sentCount: number;
  failedCount: number;
  status: "draft" | "sent" | "partial" | "failed";
  sentAt?: string;
  errorSummary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscribersPayload {
  count: number;
  subscribers: MailUser[];
  allUsersCount?: number;
  allUsers?: MailUser[];
  mailConfigured?: boolean;
  data?: { count: number; subscribers: MailUser[] };
}

export interface MailCampaignsResponse {
  campaigns: MailCampaign[];
  total: number;
  mailConfigured: boolean;
}

interface ToggleNewsletterInput {
  subscribed: boolean;
}

export interface SendNewsletterInput {
  subject: string;
  html: string;
  previewText?: string;
  bodyText?: string;
  template?: MailTemplateKey;
  audience?: MailAudience;
  recipients?: string[];
  draftId?: string;
  isTest?: boolean;
  testEmail?: string;
}

export interface SaveDraftInput {
  _id?: string;
  subject: string;
  html: string;
  previewText?: string;
  bodyText?: string;
  template?: MailTemplateKey;
  audience?: MailAudience;
  recipients?: string[];
}

export interface SendNewsletterResponse {
  message: string;
  sentCount?: number;
  failedCount?: number;
  campaign?: MailCampaign;
}

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: createCustomBaseQuery("/user"),
  tagTypes: ["Subscribers", "Campaigns"],
  endpoints: (builder) => ({
    me: builder.query<GenericResponse<MailUser>, void>({
      query: () => ({
        url: "/",
        method: "GET",
      }),
    }),

    toggleNewsletter: builder.mutation<
      GenericResponse<{ subscribed: boolean }>,
      ToggleNewsletterInput
    >({
      query: (data) => ({
        url: "/newsletter/toggle",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Subscribers"],
    }),

    sendNewsletter: builder.mutation<SendNewsletterResponse, SendNewsletterInput>({
      query: (data) => ({
        url: "/newsletter/send",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Campaigns"],
    }),

    getUser: builder.query<GenericResponse<MailUser>, string>({
      query: (userId) => ({
        url: `/${userId}`,
        method: "GET",
      }),
    }),

    getAllUsers: builder.query<GenericResponse<MailUser[]>, void>({
      query: () => ({
        url: "/all",
        method: "GET",
      }),
    }),

    getNewsletterSubscribers: builder.query<NewsletterSubscribersPayload, void>({
      query: () => ({
        url: "/newsletter/subscribers",
        method: "GET",
      }),
      providesTags: ["Subscribers"],
    }),

    adminToggleSubscriber: builder.mutation<
      { message: string; user: MailUser },
      { userId: string; subscribed: boolean }
    >({
      query: ({ userId, subscribed }) => ({
        url: `/mail/subscribers/${userId}`,
        method: "PATCH",
        body: { subscribed },
      }),
      invalidatesTags: ["Subscribers"],
    }),

    getMailCampaigns: builder.query<MailCampaignsResponse, void>({
      query: () => ({
        url: "/mail/campaigns",
        method: "GET",
      }),
      providesTags: ["Campaigns"],
    }),

    saveMailDraft: builder.mutation<
      { message: string; campaign: MailCampaign },
      SaveDraftInput
    >({
      query: ({ _id, ...body }) => ({
        url: _id ? `/mail/drafts/${_id}` : "/mail/drafts",
        method: _id ? "PUT" : "POST",
        body,
      }),
      invalidatesTags: ["Campaigns"],
    }),

    deleteMailCampaign: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/mail/campaigns/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Campaigns"],
    }),
  }),
});

export const {
  useMeQuery,
  useToggleNewsletterMutation,
  useSendNewsletterMutation,
  useGetUserQuery,
  useGetAllUsersQuery,
  useGetNewsletterSubscribersQuery,
  useAdminToggleSubscriberMutation,
  useGetMailCampaignsQuery,
  useSaveMailDraftMutation,
  useDeleteMailCampaignMutation,
} = userApi;
