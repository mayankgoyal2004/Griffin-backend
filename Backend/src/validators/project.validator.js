import { z } from "zod";

const PROJECT_STATUS_MAP = {
  planning: "PLANNING",
  ongoing: "ONGOING",
  completed: "COMPLETED",
  "on hold": "ON_HOLD",
  on_hold: "ON_HOLD",
};

export const createProjectSchema = z
  .object({
    name: z.string().min(2, "Project name is required").trim(),
    slug: z.string().optional(),
    category: z.string().min(2, "Category is required"),
    location: z.string().min(2, "Location is required"),
    clientName: z.string().optional().nullable(),
    client_name: z.string().optional().nullable(),
    status: z.preprocess(
      (val) => {
        if (typeof val !== "string") return val;
        const key = val.trim().toLowerCase();
        return PROJECT_STATUS_MAP[key] || val.trim().toUpperCase().replace(/\s+/g, "_");
      },
      z.enum(["PLANNING", "ONGOING", "COMPLETED", "ON_HOLD"]).default("ONGOING")
    ),
    startDate: z.string().or(z.date()).optional().nullable(),
    start_date: z.string().or(z.date()).optional().nullable(),
    completionDate: z.string().or(z.date()).optional().nullable(),
    completion_date: z.string().or(z.date()).optional().nullable(),
    shortDescription: z.string().optional(),
    short_description: z.string().optional(),
    fullDescription: z.string().optional().nullable(),
    full_description: z.string().optional().nullable(),
    coverImage: z.string().optional().nullable(),
    cover_image: z.string().optional().nullable(),
    gallery: z.any().optional().default([]),
    displayOrder: z.any().optional().default(0),
    display_order: z.any().optional().default(0),
    featured: z.boolean().optional().default(false),
    published: z.boolean().optional().default(true),
  })
  .passthrough();

export const updateProjectSchema = createProjectSchema.partial().passthrough();

