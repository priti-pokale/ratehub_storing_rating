
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";

async function createAdmin() {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_ADDRESS } =
      process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_ADDRESS) {
      throw new Error("Admin environment variables are missing");
    }

    const email = ADMIN_EMAIL.toLowerCase();

    const existingAdmin = await prisma.user.findUnique({
      where: { email },
    });

    if (existingAdmin) {
      console.log("Admin account already exists:", email);
      return;
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const admin = await prisma.user.create({
      data: {
        name: ADMIN_NAME,
        email,
        password: hashedPassword,
        address: ADMIN_ADDRESS,
        role: "ADMIN",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log("Admin account created successfully!");
    console.log(admin);

  } catch (error) {
    console.error("Admin creation failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
