import { z } from "zod";

export const createInquirySchema = z.object({
  fullName: z.string().min(2).optional(),
  name: z.string().min(2).optional(),
  email: z.string().email("Valid email is required").trim(),
  phone: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  projectType: z.string().optional().nullable(),
  project_type: z.string().optional().nullable(),
  message: z.string().min(3, "Message must be at least 3 characters").trim(),
  language: z.string().optional(),
});

const STATUS_MAP = {
  new: "NEW",
  contacted: "CONTACTED",
  "in progress": "IN_PROGRESS",
  in_progress: "IN_PROGRESS",
  converted: "RESOLVED",
  resolved: "RESOLVED",
  closed: "ARCHIVED",
  archived: "ARCHIVED",
};

export const updateInquiryStatusSchema = z.object({
  status: z.preprocess(
    (val) => {
      if (typeof val !== "string") return val;
      const key = val.trim().toLowerCase();
      return STATUS_MAP[key] || val.trim().toUpperCase().replace(/\s+/g, "_");
    },
    z.enum(["NEW", "IN_PROGRESS", "CONTACTED", "RESOLVED", "ARCHIVED"])
  ),
  assignedTo: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

