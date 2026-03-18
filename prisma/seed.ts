import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ADMIN = {
  email: "admin@yopmail.com",
  password: "Admin@1234",
  role: "ADMIN" as const,
  fullName: "Super Admin",
  mobile: "+919999999999",
  province: "Delhi",
  city: "Delhi",
  address: "Admin HQ",
  consentAccepted: true,
  isEmailVerified: true,
  status: "APPROVED" as const,
};

async function main() {
  console.log("🌱 Seeding database...");

  // Check if admin already exists
  const existing = await prisma.user.findUnique({
    where: { email: ADMIN.email },
  });

  if (existing) {
    console.log(`⚠️  Admin already exists: ${ADMIN.email} — skipping.`);
    return;
  }

  const hashedPassword = await bcrypt.hash(ADMIN.password, 12);

  const admin = await prisma.user.create({
    data: {
      ...ADMIN,
      password: hashedPassword,
    },
  });

  console.log(`✅ Admin created successfully!`);
  console.log(`   Email   : ${admin.email}`);
  console.log(`   Password: ${ADMIN.password}  ← change this after first login`);
  console.log(`   Role    : ${admin.role}`);
  console.log(`   ID      : ${admin.id}`);
}

main()
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });