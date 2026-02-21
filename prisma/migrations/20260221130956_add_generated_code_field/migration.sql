/*
  Warnings:

  - You are about to drop the column `downloadUrl` on the `CodeGeneration` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "CodeGeneration" DROP COLUMN "downloadUrl",
ALTER COLUMN "generatedCode" DROP NOT NULL;
