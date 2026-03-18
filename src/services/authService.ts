// import { PrismaClient } from "@prisma/client";
// import bcrypt from "bcryptjs";
// import jwt, { JwtPayload } from "jsonwebtoken";
// import { AppError } from "@/middleware/errorHandler";
// import { 
//   registerSchema, 
//   loginSchema, 
//   verifyOtpSchema, 
//   approveAccountSchema 
// } from "@/validators/authValidators";
// import { 
//   RegisterInput, 
//   LoginInput, 
//   VerifyOtpInput, 
//   ApproveAccountInput 
// } from "@/validators/authValidators";

// const prisma = new PrismaClient();

// interface TokenPayload extends JwtPayload {
//   userId: string;
// }

// class AuthService {
//   private signToken(userId: string) {
//     if (!process.env.JWT_SECRET) throw new AppError("JWT secret missing", 500);
//     return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
//   }

//   private sanitizeUser(user: any) {
//     const { password, otp, otpExpiry, ...safeUser } = user;
//     return safeUser;
//   }

//   // -----------------------------
//   // Register
//   // -----------------------------
//   async register(rawData: unknown) {
//     const parsed = registerSchema.parse(rawData);
//     const data: RegisterInput = parsed.body;

//     const normalizedEmail = data.email;

//     const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
//     if (existing) throw new AppError("User already exists", 409);

//     const hashedPassword = await bcrypt.hash(data.password, 12);
//     const otp = Math.floor(100000 + Math.random() * 900000).toString();

//     console.log(`OTP for ${normalizedEmail}: ${otp}`);

//     await prisma.user.create({
//       data: {
//         email: normalizedEmail,
//         password: hashedPassword,
//         role: data.role,
//         fullName: data.role === "PARENT" ? data.fullName : undefined,
//         schoolName: data.role === "SCHOOL" ? data.schoolName : undefined,
//         clubName: data.role === "CLUB" ? data.clubName : undefined,
//         mobile: data.mobile,
//         province: data.province,
//         city: data.city,
//         address: data.address,
//         consentAccepted: data.consentAccepted,
//         isEmailVerified: false,
//         status: data.role === "SCHOOL" || data.role === "CLUB" ? "PENDING" : "APPROVED",
//         otp,
//         otpExpiry: new Date(Date.now() + 10 * 60 * 1000), // 10 min
//       },
//     });

//     return { message: "OTP sent to email. Please verify your account" };
//   }

//   // -----------------------------
//   // Login
//   // -----------------------------
//   async login(rawData: unknown) {
//     const parsed = loginSchema.parse(rawData);
//     const data: LoginInput = parsed.body;

//     const user = await prisma.user.findUnique({ where: { email: data.email } });
//     if (!user) throw new AppError("Invalid email or password", 401);

//     const isMatch = await bcrypt.compare(data.password, user.password);
//     if (!isMatch) throw new AppError("Invalid email or password", 401);

//     if (!user.isEmailVerified) throw new AppError("Please verify your email first", 403);
//     if ((user.role === "SCHOOL" || user.role === "CLUB") && user.status !== "APPROVED") {
//       throw new AppError("Waiting for admin approval", 403);
//     }

//     return { token: this.signToken(user.id), user: this.sanitizeUser(user) };
//   }

//   // -----------------------------
//   // Verify OTP
//   // -----------------------------
//   async verifyOtp(rawData: unknown) {
//     const { email, otp }: VerifyOtpInput = verifyOtpSchema.parse(rawData).body;

//     const user = await prisma.user.findUnique({ where: { email } });
//     if (!user) throw new AppError("User not found", 404);
//     if (!user.otp || !user.otpExpiry) throw new AppError("OTP not found", 400);
//     if (user.otp !== otp) throw new AppError("Invalid OTP", 400);
//     if (user.otpExpiry < new Date()) throw new AppError("OTP expired", 400);

//     await prisma.user.update({
//       where: { email },
//       data: { isEmailVerified: true, otp: null, otpExpiry: null },
//     });

//     return { message: "Email verified successfully" };
//   }

//   // -----------------------------
//   // Admin approves SCHOOL or CLUB
//   // -----------------------------
//   async approveAccount(rawData: unknown, adminUserId: string) {
//     // Optional: Ensure the caller is ADMIN
//     const admin = await prisma.user.findUnique({ where: { id: adminUserId } });
//     if (!admin || admin.role !== "ADMIN") throw new AppError("Unauthorized", 403);

//     const { userId }: ApproveAccountInput = approveAccountSchema.parse(rawData).body;

//     const user = await prisma.user.findUnique({ where: { id: userId } });
//     if (!user) throw new AppError("User not found", 404);

//     if (user.role !== "SCHOOL" && user.role !== "CLUB") {
//       throw new AppError("Not a school or club account", 400);
//     }

//     if (!user.isEmailVerified) throw new AppError("Email not verified yet", 400);

//     await prisma.user.update({
//       where: { id: userId },
//       data: { status: "APPROVED" },
//     });

//     return { message: `${user.role} account approved successfully` };
//   }
// }

// export const authService = new AuthService();

import { PrismaClient, User } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt, { JwtPayload } from "jsonwebtoken";
import { AppError } from "@/middleware/errorHandler";
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  approveAccountSchema,
  RegisterInput,
  LoginInput,
  VerifyOtpInput,
  ApproveAccountInput,
} from "@/validators/authValidators";

// ─── Constants ────────────────────────────────────────────────────────────────

const SALT_ROUNDS = 12;
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const ROLES_REQUIRING_APPROVAL = new Set(["SCHOOL", "CLUB"] as const);

// ─── Types ────────────────────────────────────────────────────────────────────

interface TokenPayload extends JwtPayload {
  userId: string;
}

type SafeUser = Omit<User, "password" | "otp" | "otpExpiry">;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new AppError("JWT secret is not configured", 500);
  return secret;
}

function signToken(userId: string): string {
  return jwt.sign({ userId } satisfies TokenPayload, getJwtSecret(), { expiresIn: "7d" });
}

function sanitizeUser(user: User): SafeUser {
  const { password, otp, otpExpiry, ...safeUser } = user;
  return safeUser;
}

function generateOtp(): string {
  return Math.floor(100_000 + Math.random() * 900_000).toString();
}



class AuthService {
  constructor(private readonly prisma: PrismaClient) {}

  
  async register(rawBody: unknown): Promise<{ message: string }> {
    const data: RegisterInput = registerSchema.parse(rawBody);

    const existing = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError("An account with this email already exists", 409);

    const [hashedPassword, otp] = await Promise.all([
      bcrypt.hash(data.password, SALT_ROUNDS),
      Promise.resolve(generateOtp()),
    ]);

    // TODO: replace console.log with your email/SMS provider
    console.log(`[DEV] OTP for ${data.email}: ${otp}`);

    await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        role: data.role,
        fullName: data.role === "PARENT" ? data.fullName : undefined,
        schoolName: data.role === "SCHOOL" ? data.schoolName : undefined,
        clubName: data.role === "CLUB" ? data.clubName : undefined,
        mobile: data.mobile,
        province: data.province,
        city: data.city,
        address: data.address,
        consentAccepted: data.consentAccepted,
        isEmailVerified: false,
        status: ROLES_REQUIRING_APPROVAL.has(data.role as any) ? "PENDING" : "APPROVED",
        otp,
        otpExpiry: new Date(Date.now() + OTP_TTL_MS),
      },
    });

    return { message: "Registration successful. Please check your email for the OTP." };
  }

  
  async login(rawBody: unknown): Promise<{ token: string; user: SafeUser }> {
    const data: LoginInput = loginSchema.parse(rawBody);

    const user = await this.prisma.user.findUnique({ where: { email: data.email } });

    // Use constant-time comparison to prevent user enumeration
    const passwordMatch = user
      ? await bcrypt.compare(data.password, user.password)
      : await bcrypt.compare(data.password, "$2a$12$dummyhashtopreventtimingattacks");

    if (!user || !passwordMatch) {
      throw new AppError("Invalid email or password", 401);
    }

    if (!user.isEmailVerified) {
      throw new AppError("Please verify your email before logging in", 403);
    }

    if (ROLES_REQUIRING_APPROVAL.has(user.role as any) && user.status !== "APPROVED") {
      throw new AppError("Your account is pending admin approval", 403);
    }

    return { token: signToken(user.id), user: sanitizeUser(user) };
  }

  
  async verifyOtp(rawBody: unknown): Promise<{ message: string }> {
    const data: VerifyOtpInput = verifyOtpSchema.parse(rawBody);

    const user = await this.prisma.user.findUnique({ where: { email: data.email } });

    if (!user) throw new AppError("User not found", 404);
    if (user.isEmailVerified) throw new AppError("Email is already verified", 400);
    if (!user.otp || !user.otpExpiry) throw new AppError("No OTP was issued for this account", 400);
    if (user.otpExpiry < new Date()) throw new AppError("OTP has expired. Please request a new one", 400);
    if (user.otp !== data.otp) throw new AppError("Invalid OTP", 400);

    await this.prisma.user.update({
      where: { email: data.email },
      data: { isEmailVerified: true, otp: null, otpExpiry: null },
    });

    return { message: "Email verified successfully. You can now log in." };
  }

  
  async approveAccount(rawBody: unknown, adminUserId: string): Promise<{ message: string }> {
    const admin = await this.prisma.user.findUnique({ where: { id: adminUserId } });
    if (!admin || admin.role !== "ADMIN") throw new AppError("Forbidden: admin access required", 403);

    const data: ApproveAccountInput = approveAccountSchema.parse(rawBody);

    const user = await this.prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) throw new AppError("User not found", 404);

    if (!ROLES_REQUIRING_APPROVAL.has(user.role as any)) {
      throw new AppError("Only SCHOOL or CLUB accounts require approval", 400);
    }

    if (!user.isEmailVerified) throw new AppError("User has not verified their email yet", 400);
    if (user.status === "APPROVED") throw new AppError("Account is already approved", 400);

    await this.prisma.user.update({
      where: { id: data.userId },
      data: { status: "APPROVED" },
    });

    return { message: `${user.role} account approved successfully` };
  }
}



const prisma = new PrismaClient();
export const authService = new AuthService(prisma);