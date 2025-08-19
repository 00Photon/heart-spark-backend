-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT,
    "bio" TEXT,
    "zodiacSign" VARCHAR(20) NOT NULL,
    "gender" VARCHAR(20) NOT NULL,
    "dob" TIMESTAMP(3),
    "interests" JSON,
    "phone" VARCHAR(20),
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "role" VARCHAR(10) NOT NULL DEFAULT 'user',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");
