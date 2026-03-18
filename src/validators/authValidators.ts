// src/validators/authValidators.ts
import { z } from "zod";

// ─── Enums ────────────────────────────────────────────────────────────────────

export const RoleEnum = z.enum(["ADMIN", "SCHOOL", "CLUB", "PARENT"]);
export type Role = z.infer<typeof RoleEnum>;

// ─── Reusable field definitions ───────────────────────────────────────────────

const emailField = z
  .string({ required_error: "Email is required" })
  .email("Invalid email format")
  .transform((val) => val.trim().toLowerCase());

const passwordField = z
  .string({ required_error: "Password is required" })
  .min(8, "Password must be at least 8 characters")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])/,
    "Password must include uppercase, lowercase, number, and special character"
  );

const mobileField = z
  .string({ required_error: "Mobile number is required" })
  .regex(/^\+\d{10,15}$/, "Invalid mobile number format (e.g. +911234567890)");

// ─── Schemas (body-only — no HTTP wrapper) ────────────────────────────────────

export const registerSchema = z
  .object({
    email: emailField,
    password: passwordField,
    role: RoleEnum,

    fullName: z.string().min(1).optional(),
    schoolName: z.string().min(1).optional(),
    clubName: z.string().min(1).optional(),

    mobile: mobileField,
    province: z.string({ required_error: "Province is required" }).min(1),
    city: z.string({ required_error: "City is required" }).min(1),
    address: z.string({ required_error: "Address is required" }).min(1),

    consentAccepted: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms and privacy policy" }),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.role === "PARENT" && !data.fullName) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Full name is required for parents", path: ["fullName"] });
    }
    if (data.role === "SCHOOL" && !data.schoolName) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "School name is required", path: ["schoolName"] });
    }
    if (data.role === "CLUB" && !data.clubName) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Club name is required", path: ["clubName"] });
    }
  });

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ required_error: "Password is required" }).min(1, "Password is required"),
});

export const verifyOtpSchema = z.object({
  email: emailField,
  otp: z
    .string({ required_error: "OTP is required" })
    .length(6, "OTP must be exactly 6 digits")
    .regex(/^\d{6}$/, "OTP must be numeric"),
});

export const approveAccountSchema = z.object({
  userId: z.string({ required_error: "User ID is required" }).uuid("Invalid user ID format"),
});

// ─── Inferred types ───────────────────────────────────────────────────────────

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ApproveAccountInput = z.infer<typeof approveAccountSchema>;