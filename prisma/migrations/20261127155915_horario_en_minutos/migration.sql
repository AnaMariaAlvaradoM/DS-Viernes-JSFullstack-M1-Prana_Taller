/*
  Warnings:

  - Changed the type of `horario` on the `Clase` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Clase" DROP COLUMN "horario",
ADD COLUMN     "horario" INTEGER NOT NULL;
