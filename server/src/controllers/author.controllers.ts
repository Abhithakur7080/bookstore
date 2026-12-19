import { Request, Response } from "express";
import mongoose from "mongoose";
import Author from "../models/author.model";
import Book from "../models/book.model";
import { StatusCode } from "../utils/statusCodes";
import {
  createAuthorSchema,
  updateAuthorSchema,
} from "../validatations/author.validatations";
import { extractZodErrors } from "../utils/zodErrorHelper";

const cleanStringArray = (items?: string[]) =>
  items ? Array.from(new Set(items.map((i) => i.trim()).filter(Boolean))) : undefined;

const sanitizeAuthorPayload = <
  T extends {
    genres?: string[];
    awards?: string[];
    socialLinks?: Record<string, string | undefined>;
  }
>(
  data: T
) => {
  const payload: Record<string, unknown> = { ...data };

  if (data.genres !== undefined) {
    payload.genres = cleanStringArray(data.genres) ?? [];
  }
  if (data.awards !== undefined) {
    payload.awards = cleanStringArray(data.awards) ?? [];
  }
  if (data.socialLinks !== undefined) {
    payload.socialLinks = {
      twitter: data.socialLinks.twitter?.trim() || "",
      instagram: data.socialLinks.instagram?.trim() || "",
      linkedin: data.socialLinks.linkedin?.trim() || "",
      goodreads: data.socialLinks.goodreads?.trim() || "",
    };
  }

  return payload;
};

class AuthorController {
  /**
   * Create a new author
   */
  public createAuthor = async (req: Request, res: Response) => {
    const result = createAuthorSchema.safeParse(req.body);
    if (!result.success) {
      const errors = extractZodErrors(result.error.errors);
      return res
        .status(StatusCode.BadRequest)
        .json({ message: Object.values(errors)[0] || "Invalid author data", errors });
    }

    try {
      const exists = await Author.findOne({ name: result.data.name });
      if (exists) {
        return res
          .status(StatusCode.Conflict)
          .json({ message: "Author already exists" });
      }

      const payload = sanitizeAuthorPayload(result.data);
      const author = await Author.create(payload);
      return res
        .status(StatusCode.Created)
        .json({ author: { ...author.toObject(), booksCount: 0 } });
    } catch (error) {
      console.error("Create Author Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Author creation failed" });
    }
  };

  /**
   * Get all authors with computed book counts
   */
  public getAuthors = async (req: Request, res: Response) => {
    try {
      const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
      const featured = typeof req.query.featured === "string" ? req.query.featured : "";
      const genre = typeof req.query.genre === "string" ? req.query.genre.trim() : "";
      const sort = typeof req.query.sort === "string" ? req.query.sort : "featured";

      const match: Record<string, unknown> = {};
      if (search) {
        const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        match.$or = [
          { name: regex },
          { bio: regex },
          { nationality: regex },
          { genres: regex },
        ];
      }
      if (featured === "true") {
        match.isFeatured = true;
      }
      if (genre && genre !== "all") {
        match.genres = genre;
      }

      let sortStage: Record<string, 1 | -1> = { isFeatured: -1, booksCount: -1, name: 1 };
      if (sort === "books") sortStage = { booksCount: -1, isFeatured: -1, name: 1 };
      else if (sort === "name") sortStage = { name: 1 };
      else if (sort === "newest") sortStage = { createdAt: -1 };

      const authors = await Author.aggregate([
        { $match: match },
        {
          $lookup: {
            from: "books",
            localField: "_id",
            foreignField: "author",
            as: "_books",
            pipeline: [{ $project: { _id: 1 } }],
          },
        },
        {
          $addFields: {
            booksCount: { $size: "$_books" },
          },
        },
        { $project: { _books: 0 } },
        { $sort: sortStage },
      ]);

      return res.status(StatusCode.OK).json({ authors, total: authors.length });
    } catch (error) {
      console.error("Get Authors Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to fetch authors" });
    }
  };

  /**
   * Get single author by ID along with their books
   */
  public getAuthor = async (req: Request, res: Response) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!id || !mongoose.isValidObjectId(id)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Author not found" });
      }

      const authorDoc = await Author.findById(id).lean();
      if (!authorDoc) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Author not found" });
      }

      const books = await Book.aggregate([
        { $match: { author: new mongoose.Types.ObjectId(id) } },
        {
          $addFields: {
            _inStock: { $cond: [{ $gt: ["$stock", 0] }, 1, 0] },
          },
        },
        { $sort: { _inStock: -1, isFeatured: -1, "meta.purchases": -1, createdAt: -1 } },
        { $project: { _inStock: 0 } },
        {
          $lookup: {
            from: "categories",
            localField: "categories",
            foreignField: "_id",
            as: "categories",
            pipeline: [{ $project: { name: 1, slug: 1 } }],
          },
        },
        {
          $addFields: {
            author: {
              _id: authorDoc._id,
              name: authorDoc.name,
              image: authorDoc.image,
              nationality: authorDoc.nationality,
            },
          },
        },
      ]);

      return res.status(StatusCode.OK).json({
        author: { ...authorDoc, booksCount: books.length },
        books,
      });
    } catch (error) {
      console.error("Get Author Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to fetch author" });
    }
  };

  /**
   * Update author details
   */
  public updateAuthor = async (req: Request, res: Response) => {
    const result = updateAuthorSchema.safeParse(req.body);
    if (!result.success) {
      const errors = extractZodErrors(result.error.errors);
      return res
        .status(StatusCode.BadRequest)
        .json({ message: Object.values(errors)[0] || "Invalid author data", errors });
    }

    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!id || !mongoose.isValidObjectId(id)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Author not found" });
      }

      if (result.data.name) {
        const duplicate = await Author.findOne({
          name: result.data.name,
          _id: { $ne: id },
        });
        if (duplicate) {
          return res
            .status(StatusCode.Conflict)
            .json({ message: "Another author with this name already exists" });
        }
      }

      const payload = sanitizeAuthorPayload(result.data);
      const author = await Author.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
      }).lean();

      if (!author) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Author not found" });
      }

      const booksCount = await Book.countDocuments({ author: author._id });
      return res
        .status(StatusCode.OK)
        .json({ author: { ...author, booksCount } });
    } catch (error) {
      console.error("Update Author Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to update author" });
    }
  };

  /**
   * Delete author
   */
  public deleteAuthor = async (req: Request, res: Response) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!id || !mongoose.isValidObjectId(id)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Author not found" });
      }

      const author = await Author.findByIdAndDelete(id);
      if (!author) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Author not found" });
      }
      return res
        .status(StatusCode.OK)
        .json({ message: "Author deleted successfully" });
    } catch (error) {
      console.error("Delete Author Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to delete author" });
    }
  };
}

export default new AuthorController();
