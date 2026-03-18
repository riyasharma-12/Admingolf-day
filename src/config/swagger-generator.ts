/**
 * Auto-generates OpenAPI (Swagger) spec from Zod validators.
 * Run: npm run swagger:generate
 * No manual YAML—request/response schemas come from your validators.
 */
// swagger.ts
import { OpenAPIRegistry, OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";
import { registerSchema, loginSchema, verifyOtpSchema, approveAccountSchema } from "../validators/authValidators";
import { writeFileSync } from "fs";
import { resolve } from "path";

const registry = new OpenAPIRegistry();

// Helper to unwrap ZodEffects
function unwrapZodEffects(schema: any) {
  return schema instanceof Object && "shape" in schema ? schema : schema;
}

// Unwrap schemas
const registerInputSchema = unwrapZodEffects(registerSchema.shape.body);
const loginInputSchema = unwrapZodEffects(loginSchema.shape.body);
const verifyOtpInputSchema = unwrapZodEffects(verifyOtpSchema.shape.body);
const approveAccountInputSchema = unwrapZodEffects(approveAccountSchema.shape.body);

// ----------------------
// Paths
// ----------------------
registry.registerPath({
  method: "post",
  path: "/api/v1/auth/register",
  tags: ["Authentication"],
  summary: "Register user",
  request: { body: { content: { "application/json": { schema: registerInputSchema } } } },
  responses: { 201: { description: "User registered" } },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/login",
  tags: ["Authentication"],
  summary: "Login user",
  request: { body: { content: { "application/json": { schema: loginInputSchema } } } },
  responses: { 200: { description: "Login success" } },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/verify-otp",
  tags: ["Authentication"],
  summary: "Verify OTP",
  request: { body: { content: { "application/json": { schema: verifyOtpInputSchema } } } },
  responses: { 200: { description: "OTP verified successfully" } },
});

registry.registerPath({
  method: "patch",
  path: "/api/v1/auth/approve-account/{userId}",
  tags: ["Admin"],
  summary: "Approve SCHOOL or CLUB account by admin",
  parameters: [{ name: "userId", in: "path", required: true, schema: { type: "string" }, description: "ID of the account to approve" }],
  security: [{ bearerAuth: [] }],
  responses: { 200: { description: "Account approved successfully" } },
});

// ----------------------
// Components
// ----------------------
registry.registerComponent("schemas", "RegisterInput", registerInputSchema);
registry.registerComponent("schemas", "LoginInput", loginInputSchema);
registry.registerComponent("schemas", "VerifyOtpInput", verifyOtpInputSchema);
registry.registerComponent("schemas", "ApproveAccountInput", approveAccountInputSchema);

registry.registerComponent("securitySchemes", "bearerAuth", { type: "http", scheme: "bearer", bearerFormat: "JWT" });

// ----------------------
// Generate OpenAPI document
// ----------------------
const generator = new OpenApiGeneratorV3(registry.definitions);
const port = process.env.PORT || 4008;
const doc = generator.generateDocument({
  openapi: '3.0.0',
  info: {
    title: 'Gench API',
    version: process.env.API_VERSION || 'v1',
    description: 'API docs auto-generated from Zod validators.',
  },
  servers: [
    { url: `http://localhost:${port}`, description: 'Local' },
    { url: `https://gench-api.appadvent.in`, description: 'Production' },
    { url: `http://192.168.1.16:${port}`, description: 'Local IP' },
  ],
  tags: [
    { name: 'Authentication' },
    { name: 'Users' },
  ],
});

const outPath = resolve(process.cwd(), 'swagger-output.json');
writeFileSync(outPath, JSON.stringify(doc, null, 2), 'utf8');
console.log('Swagger generated:', outPath);