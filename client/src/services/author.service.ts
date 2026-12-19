import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  AuthorListResponse,
  AuthorResponse,
  AuthorCreateInput,
  AuthorUpdateInput,
  AuthorQueryParams,
} from "@/types/author";
import type { MessageResponse } from "@/types/custom";
import { createCustomBaseQuery } from "./customBaseQuery";

/**
 * RTK Query API slice for author-related operations
 */
export const authorApi = createApi({
  reducerPath: "authorApi",
  baseQuery: createCustomBaseQuery("/author"),
  tagTypes: ["Author"],
  endpoints: (builder) => ({
    /**
     * Fetch all authors with optional filters
     */
    getAuthors: builder.query<AuthorListResponse, AuthorQueryParams | void>({
      query: (params) => {
        if (!params) return "/";
        const searchParams = new URLSearchParams();
        if (params.search?.trim()) searchParams.set("search", params.search.trim());
        if (params.featured) searchParams.set("featured", "true");
        if (params.genre && params.genre !== "all") searchParams.set("genre", params.genre);
        if (params.sort) searchParams.set("sort", params.sort);
        const qs = searchParams.toString();
        return qs ? `/?${qs}` : "/";
      },
      providesTags: ["Author"],
    }),

    /**
     * Fetch a single author by ID (including their books)
     */
    getAuthor: builder.query<AuthorResponse, string>({
      query: (id) => `/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Author", id }],
    }),

    /**
     * Create a new author
     */
    createAuthor: builder.mutation<AuthorResponse, AuthorCreateInput>({
      query: (data) => ({
        url: "/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Author"],
    }),

    /**
     * Update an existing author
     */
    updateAuthor: builder.mutation<AuthorResponse, AuthorUpdateInput>({
      query: (data) => ({
        url: `/${data._id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { _id }) => [
        "Author",
        { type: "Author", id: _id },
      ],
    }),

    /**
     * Delete an author by ID
     */
    deleteAuthor: builder.mutation<MessageResponse, string>({
      query: (id) => ({
        url: `/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Author"],
    }),
  }),
});

export const {
  useGetAuthorsQuery,
  useGetAuthorQuery,
  useCreateAuthorMutation,
  useUpdateAuthorMutation,
  useDeleteAuthorMutation,
} = authorApi;
