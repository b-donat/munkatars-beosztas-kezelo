/*
  Warnings:

  - You are about to drop the `user_sessions` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[license_plate]` on the table `vehicles` will be added. If there are existing duplicate values, this will fail.

*/
ALTER TABLE "vehicles"
DROP CONSTRAINT IF EXISTS "vehicles_license_plate_key";

CREATE UNIQUE INDEX "vehicles_active_license_plate_unique"
ON "vehicles" ("license_plate")
WHERE "is_active" = true;
