/*
  Warnings:

  - You are about to drop the column `dia` on the `Clase` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Clase" DROP COLUMN "dia",
ALTER COLUMN "horario" SET DATA TYPE TEXT;
