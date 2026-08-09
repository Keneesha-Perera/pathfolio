/*
  Warnings:

  - You are about to drop the column `category` on the `Skill` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Skill" DROP COLUMN "category";

-- AlterTable
ALTER TABLE "UserSkill" ADD COLUMN     "category" TEXT;
