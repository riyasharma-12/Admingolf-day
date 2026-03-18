// middleware/requireAuth.ts
import { AuthRequest } from "./auth";
import { AppError } from "./errorHandler";

export const requireAuth = (
  req: AuthRequest
): asserts req is AuthRequest & { user: { id: string } } => {
  if (!req.user) {
    throw new AppError(
      "Authentication required",
      401,
      "auth.authenticationRequired"
    );
  }
};