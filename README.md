# Gench Backend

Production-ready Node.js backend with Express 5, TypeScript, Prisma, and Zod validation.

## Features

- **Express 5** – TypeScript, async error handling
- **Authentication** – JWT, email/password, Google & Apple OAuth, refresh token, email verification (OTP), forgot/reset password
- **Database** – PostgreSQL with Prisma ORM
- **Validation** – Zod schemas (single source for API validation and Swagger)
- **API docs** – Swagger/OpenAPI auto-generated from Zod (no manual YAML)
- **Email** – MJML templates, Nodemailer
- **i18n** – i18next (en/es)
- **Security** – Helmet, CORS, rate limiting
- **API versioning** – `/api/v1/*`
- **Standard responses** – Consistent JSON format

## Prerequisites

- Node.js 18+
- PostgreSQL
- SMTP (e.g. Gmail) for email

## Quick Start

```bash
# Clone (from monorepo root)
cd backend

# Install
npm install

# Environment
cp .env.example .env
# Edit .env: DATABASE_URL, JWT_SECRET, EMAIL_*, etc.

# Database
npm run prisma:generate
npm run prisma:migrate

# Generate Swagger (optional; also runs on build)
npm run swagger:generate

# Dev
npm run dev
```

Server: `http://localhost:4008` (or `PORT` in `.env`)

## API Documentation (Swagger)

Docs are **auto-generated from your Zod validators**—no manual OpenAPI/YAML.

- **Generate** (after changing validators or routes):  
  `npm run swagger:generate`
- **View** (with server running):  
  [http://localhost:4008/api-docs](http://localhost:4008/api-docs)
- **Root** page: [http://localhost:4008](http://localhost:4008) (links to health, Swagger, API base)

Request/response schemas in Swagger come from `src/validators/*` and `src/config/swagger-generator.ts`.

## API Overview

All endpoints are under **`/api/v1`**. Full request/response schemas are in Swagger.

| Area | Base path | Main actions |
|------|-----------|--------------|
| **Auth** | `/api/v1/auth` | register, login, refresh, verify-email, forgot-password, reset-password, me, profile (GET/PUT), Google OAuth, Apple OAuth |
| **Users** | `/api/v1/users` | list, get by id, update, toggle-active |
| **Categories** | `/api/v1/categories` | CRUD, toggle-active; sub-categories CRUD and toggle-active |
| **Projects** | `/api/v1/projects` | CRUD, publish, toggle-active |
| **User categories** | `/api/v1/user-categories` | get categories (public), get/save selections (auth) |
| **Questions** | `/api/v1/questions` | get by step, create, update, submit answers |

- **Health:** `GET /health`
- **Auth:** Use `Authorization: Bearer <token>` for protected routes.

## NPM Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server (tsx watch, default PORT=4008) |
| `npm run build` | tsc + copy templates + **swagger:generate** |
| `npm start` | Run production build (`node dist/server.js`) |
| `npm run swagger:generate` | Regenerate OpenAPI spec from Zod validators |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Run migrations (dev) |
| `npm run prisma:migrate:prod` | Run migrations (production) |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run lint` / `npm run lint:fix` | ESLint |
| `npm run format` / `npm run format:check` | Prettier |
| `npm test` / `npm run test:watch` | Jest |
| `npm run pm2:start` / `pm2:stop` / `pm2:restart` / `pm2:logs` / `pm2:status` | PM2 |

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts
├── src/
│   ├── config/
│   │   ├── database.ts     # Prisma client
│   │   ├── passport.ts     # JWT, Google, Apple strategies
│   │   ├── swagger.ts      # Load spec, serve Swagger UI at /api-docs
│   │   ├── swagger-generator.ts   # Generate OpenAPI from Zod (run via npm run swagger:generate)
│   │   └── s3.ts
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── userController.ts
│   │   ├── categoryController.ts
│   │   ├── projectController.ts
│   │   ├── userCategoryController.ts
│   │   └── questionController.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── adminAuth.ts
│   │   ├── cors.ts
│   │   ├── errorHandler.ts
│   │   ├── language.ts
│   │   ├── rateLimiter.ts
│   │   └── validator.ts
│   ├── routes/
│   │   ├── index.ts        # Mounts /v1
│   │   ├── root.ts         # Root HTML page
│   │   └── v1/
│   │       ├── index.ts
│   │       ├── authRoutes.ts
│   │       ├── userRoutes.ts
│   │       ├── categoryRoutes.ts
│   │       ├── projectRoutes.ts
│   │       ├── userCategoryRoutes.ts
│   │       └── questionRoutes.ts
│   ├── services/
│   │   ├── authService.ts
│   │   ├── userService.ts
│   │   ├── categoryService.ts
│   │   ├── projectService.ts
│   │   ├── userCategoryService.ts
│   │   ├── questionService.ts
│   │   ├── emailService.ts
│   │   └── smsService.ts
│   ├── validators/
│   │   ├── index.ts
│   │   ├── authValidators.ts
│   │   ├── userValidators.ts
│   │   ├── categoryValidators.ts
│   │   ├── projectValidators.ts
│   │   ├── userCategoryValidators.ts
│   │   └── quetionValidators.ts
│   ├── templates/
│   │   ├── email/          # MJML templates
│   │   └── sms/
│   ├── locales/
│   │   ├── en/
│   │   └── es/
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   └── ...
│   └── server.ts
├── .env.example
├── package.json
└── tsconfig.json
```

## Database (Prisma)

Main models include: **User**, **RefreshToken**, **EmailVerificationToken**, **PasswordResetToken**, **UserOtp**, **Category**, **SubCategory**, **Project**, **Question**, **QuestionOption**, **UserAnswer**, **UserCategorySelection**, **ProjectApplication**, **Address**, **UserExperience**, and others. See `prisma/schema.prisma`.

## Environment Variables

Copy `.env.example` to `.env` and set:

- **Server:** `NODE_ENV`, `PORT`, `API_VERSION`, `FRONTEND_URL`
- **Database:** `DATABASE_URL`
- **JWT:** `JWT_SECRET`, `JWT_REFRESH_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`
- **Email:** `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_FROM`, `APP_NAME`
- **OAuth:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`; `APPLE_*` for Apple
- **CORS:** `CORS_ORIGIN`, `CORS_CREDENTIALS`
- **Rate limiting:** `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS`
- **Optional:** AWS S3, Redis, Kafka, Twilio, Socket.io, etc. (see `.env.example`)

## Deployment

```bash
# Build (includes Swagger generation)
npm run build

# Run
npm start
# or with PM2
npm run pm2:start
```

## License

ISC

## Support

support@gench.com or open an issue in the repository.
