-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'BARBER';

-- AlterTable
ALTER TABLE "Barber" ADD COLUMN "userId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Barber_userId_key" ON "Barber"("userId");

-- AddForeignKey
ALTER TABLE "Barber" ADD CONSTRAINT "Barber_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
