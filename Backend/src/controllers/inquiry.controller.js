import { prisma } from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { normalizeInquiry } from "../utils/serializer.js";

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

export const getInquiries = asyncHandler(async (req, res) => {
  const { status, projectType, project_type, search, page = 1, limit = 50 } = req.query;

  const where = {};
  if (status && status !== "all") {
    const mapped = STATUS_MAP[String(status).toLowerCase()] || String(status).toUpperCase().replace(/\s+/g, "_");
    if (["NEW", "IN_PROGRESS", "CONTACTED", "RESOLVED", "ARCHIVED"].includes(mapped)) {
      where.status = mapped;
    }
  }
  const pType = projectType || project_type;
  if (pType && pType !== "all") where.projectType = pType;

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { subject: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
    ];
  }

  const take = parseInt(limit, 10);
  const skip = (parseInt(page, 10) - 1) * take;

  const [total, inquiries] = await Promise.all([
    prisma.contactInquiry.count({ where }),
    prisma.contactInquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        items: inquiries.map(normalizeInquiry),
        pagination: {
          total,
          page: parseInt(page, 10),
          limit: take,
          totalPages: Math.ceil(total / take),
        },
      },
      "Inquiries fetched successfully."
    )
  );
});

export const getInquiryById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const inquiry = await prisma.contactInquiry.findUnique({ where: { id } });

  if (!inquiry) {
    throw new ApiError(404, "Inquiry not found.");
  }

  return res.status(200).json(new ApiResponse(200, normalizeInquiry(inquiry), "Inquiry fetched successfully."));
});

export const createInquiry = asyncHandler(async (req, res) => {
  const { name, fullName, full_name, email, phone, subject, projectType, project_type, message } = req.body;

  const resolvedName = (name || fullName || full_name || "Website Visitor").trim();
  const resolvedType = projectType || project_type || "General";
  const resolvedSubject = (
    subject ||
    `${resolvedType !== "General" ? resolvedType : "Project"} Consultation - ${resolvedName}`
  ).trim();

  const inquiry = await prisma.contactInquiry.create({
    data: {
      fullName: resolvedName,
      email: email.toLowerCase().trim(),
      phone: phone ? String(phone).trim() : null,
      subject: resolvedSubject,
      projectType: resolvedType,
      message: message || "",
      status: "NEW",
      language: req.body.language || req.lang || "en",
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "received",
      entityType: "ContactInquiry",
      entityTitle: `${inquiry.fullName} - ${inquiry.subject}`,
      userEmail: email,
      userName: inquiry.fullName,
    },
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      normalizeInquiry(inquiry),
      "Thank you for contacting Griffin Construction. We have received your inquiry and will be in touch shortly."
    )
  );
});

export const updateInquiry = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    status,
    assignedTo,
    assigned_to,
    notes,
    internal_notes,
    internalNotes,
    subject,
    message,
    fullName,
    full_name,
    email,
    phone,
    projectType,
    project_type,
  } = req.body;

  const updateData = {};
  if (status) {
    const mapped = STATUS_MAP[String(status).toLowerCase()] || String(status).toUpperCase().replace(/\s+/g, "_");
    if (["NEW", "IN_PROGRESS", "CONTACTED", "RESOLVED", "ARCHIVED"].includes(mapped)) {
      updateData.status = mapped;
    }
  }
  if (assignedTo !== undefined || assigned_to !== undefined) {
    updateData.assignedTo = assignedTo ?? assigned_to;
  }

  const resolvedNotes = internal_notes ?? internalNotes ?? notes;
  if (resolvedNotes !== undefined) {
    if (typeof resolvedNotes === "object") {
      updateData.notes = JSON.stringify(resolvedNotes);
    } else {
      updateData.notes = String(resolvedNotes);
    }
  }

  if (subject !== undefined) updateData.subject = subject;
  if (message !== undefined) updateData.message = message;
  if (fullName || full_name) updateData.fullName = fullName || full_name;
  if (email !== undefined) updateData.email = email;
  if (phone !== undefined) updateData.phone = phone;
  if (projectType || project_type) updateData.projectType = projectType || project_type;

  const updated = await prisma.contactInquiry.update({
    where: { id },
    data: updateData,
  });

  await prisma.activityLog.create({
    data: {
      action: status ? "status_changed" : "updated",
      entityType: "ContactInquiry",
      entityTitle: `${updated.fullName} (${updated.status})`,
      userEmail: req.user?.email,
      userName: req.user?.fullName,
      userId: req.user?.id,
    },
  });

  return res.status(200).json(new ApiResponse(200, normalizeInquiry(updated), "Inquiry updated successfully."));
});

export const updateInquiryStatus = asyncHandler(async (req, res) => {
  return updateInquiry(req, res);
});

export const deleteInquiry = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await prisma.contactInquiry.delete({ where: { id } });

  return res.status(200).json(new ApiResponse(200, null, "Inquiry deleted successfully."));
});

