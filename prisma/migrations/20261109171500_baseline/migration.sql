-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "cleaning_task_status" AS ENUM ('PENDING', 'COMPLETED', 'APPROVED', 'RECLEAN', 'DELETED');

-- CreateEnum
CREATE TYPE "cleaning_routine_type" AS ENUM ('DAILY', 'WEEKLY');

-- CreateEnum
CREATE TYPE "transport_status" AS ENUM ('PLANNED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('ADMIN', 'CLEANING_MANAGER', 'CLEANING_COORDINATOR', 'CLEANER', 'MAINTENANCE_MANAGER', 'MAINTENANCE_WORKER', 'DRIVER_MANAGER', 'DRIVER');

-- CreateEnum
CREATE TYPE "vehicle_type" AS ENUM ('CAR', 'MINIBUS', 'BUS');

-- CreateEnum
CREATE TYPE "maintenance_status" AS ENUM ('INCOMING', 'ASSIGNED', 'COMPLETED', 'REWORK', 'APPROVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "maintenance_assignment_role" AS ENUM ('PRIMARY', 'SECONDARY');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "otp_hash" TEXT,
    "otp_expires_at" TIMESTAMPTZ(6),
    "otp_attempts" INTEGER NOT NULL DEFAULT 0,
    "role" "user_role" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "areas" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "locations" (
    "id" SERIAL NOT NULL,
    "area_id" INTEGER NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "room_number" VARCHAR(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cleaning_tasks" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(100),
    "task_date" DATE NOT NULL,
    "scheduled_at" TIMESTAMPTZ(6),
    "location_id" INTEGER NOT NULL,
    "cleaner_id" INTEGER,
    "inspector_id" INTEGER,
    "cleaned_at" TIMESTAMPTZ(6),
    "inspected_at" TIMESTAMPTZ(6),
    "cleaner_comment" TEXT,
    "inspector_comment" TEXT,
    "routine_cleaning_task_id" INTEGER,
    "cleaning_event_id" INTEGER,
    "event_task_template_id" INTEGER,
    "status" "cleaning_task_status" NOT NULL DEFAULT 'PENDING',

    CONSTRAINT "cleaning_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "routine_cleaning_tasks" (
    "id" SERIAL NOT NULL,
    "location_id" INTEGER NOT NULL,
    "cleaner_id" INTEGER,
    "title" VARCHAR(30),
    "routine_type" "cleaning_routine_type" NOT NULL DEFAULT 'DAILY',
    "cleaning_time" TIME(6),
    "weekdays" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "routine_cleaning_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cleaning_event_templates" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "cleaning_event_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cleaning_events" (
    "id" SERIAL NOT NULL,
    "event_template_id" INTEGER NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "starts_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cleaning_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cleaning_event_task_templates" (
    "id" SERIAL NOT NULL,
    "event_template_id" INTEGER NOT NULL,
    "location_id" INTEGER NOT NULL,
    "cleaner_id" INTEGER,
    "title" VARCHAR(100) NOT NULL,
    "offset_minutes" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "cleaning_event_task_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transport_addresses" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "country" VARCHAR(50) NOT NULL,
    "postal_code" VARCHAR(10) NOT NULL,
    "city" VARCHAR(100) NOT NULL,
    "street" VARCHAR(100) NOT NULL,
    "house_number" VARCHAR(20) NOT NULL,
    "location_detail" VARCHAR(255) NOT NULL DEFAULT '',
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "transport_addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transport_contacts" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(25),
    "email" VARCHAR(255),
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "transport_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transport_customers" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "transport_customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transport_stops" (
    "id" SERIAL NOT NULL,
    "transport_id" INTEGER NOT NULL,
    "address_id" INTEGER NOT NULL,
    "stop_number" INTEGER NOT NULL,

    CONSTRAINT "transport_stops_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transports" (
    "id" SERIAL NOT NULL,
    "driver_id" INTEGER,
    "customer_id" INTEGER NOT NULL,
    "contact_id" INTEGER NOT NULL,
    "vehicle_id" INTEGER NOT NULL,
    "departure_address_id" INTEGER NOT NULL,
    "arrival_address_id" INTEGER NOT NULL,
    "departure_time" TIMESTAMPTZ(6) NOT NULL,
    "garage_departure_time" TIMESTAMPTZ(6),
    "expected_arrival_time" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "passenger_count" INTEGER NOT NULL,
    "status" "transport_status" NOT NULL DEFAULT 'PLANNED',
    "description" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" SERIAL NOT NULL,
    "license_plate" VARCHAR(15) NOT NULL,
    "vehicle_type" "vehicle_type" NOT NULL,
    "capacity" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_tasks" (
    "id" SERIAL NOT NULL,
    "location_id" INTEGER NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "status" "maintenance_status" NOT NULL DEFAULT 'INCOMING',
    "priority" INTEGER,
    "requires_approval" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT NOT NULL,
    "work_note" TEXT,
    "manager_note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "due_at" TIMESTAMPTZ(6),
    "assigned_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "inspected_at" TIMESTAMPTZ(6),

    CONSTRAINT "maintenance_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_task_assignments" (
    "maintenance_task_id" INTEGER NOT NULL,
    "maintenance_worker_id" INTEGER NOT NULL,
    "role" "maintenance_assignment_role" NOT NULL,
    "assigned_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "maintenance_task_assignments_pkey" PRIMARY KEY ("maintenance_task_id","maintenance_worker_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "areas_name_key" ON "areas"("name");

-- CreateIndex
CREATE UNIQUE INDEX "locations_area_name_without_room_unique_index" ON "locations"("area_id", "name") WHERE (room_number IS NULL);

-- CreateIndex
CREATE UNIQUE INDEX "locations_area_room_number_unique_index" ON "locations"("area_id", "room_number") WHERE (room_number IS NOT NULL);

-- CreateIndex
CREATE INDEX "cleaning_tasks_status_idx" ON "cleaning_tasks"("status");

-- CreateIndex
CREATE INDEX "cleaning_tasks_cleaning_event_id_idx" ON "cleaning_tasks"("cleaning_event_id");

-- CreateIndex
CREATE INDEX "cleaning_tasks_scheduled_at_idx" ON "cleaning_tasks"("scheduled_at");

-- CreateIndex
CREATE INDEX "cleaning_tasks_event_task_template_id_idx" ON "cleaning_tasks"("event_task_template_id");

-- CreateIndex
CREATE UNIQUE INDEX "cleaning_tasks_task_date_routine_cleaning_task_id_key" ON "cleaning_tasks"("task_date", "routine_cleaning_task_id");

-- CreateIndex
CREATE UNIQUE INDEX "cleaning_tasks_event_task_template_unique" ON "cleaning_tasks"("cleaning_event_id", "event_task_template_id");

-- CreateIndex
CREATE INDEX "routine_cleaning_tasks_is_active_routine_type_idx" ON "routine_cleaning_tasks"("is_active", "routine_type");

-- CreateIndex
CREATE INDEX "routine_cleaning_tasks_cleaner_id_idx" ON "routine_cleaning_tasks"("cleaner_id");

-- CreateIndex
CREATE UNIQUE INDEX "cleaning_event_templates_name_key" ON "cleaning_event_templates"("name");

-- CreateIndex
CREATE INDEX "cleaning_events_starts_at_idx" ON "cleaning_events"("starts_at");

-- CreateIndex
CREATE INDEX "cleaning_events_event_template_id_idx" ON "cleaning_events"("event_template_id");

-- CreateIndex
CREATE INDEX "cleaning_event_task_templates_event_template_id_idx" ON "cleaning_event_task_templates"("event_template_id");

-- CreateIndex
CREATE INDEX "cleaning_event_task_templates_location_id_idx" ON "cleaning_event_task_templates"("location_id");

-- CreateIndex
CREATE INDEX "cleaning_event_task_templates_cleaner_id_idx" ON "cleaning_event_task_templates"("cleaner_id");

-- CreateIndex
CREATE UNIQUE INDEX "transport_addresses_name_country_postal_code_city_street_ho_key" ON "transport_addresses"("name", "country", "postal_code", "city", "street", "house_number", "location_detail");

-- CreateIndex
CREATE UNIQUE INDEX "transport_stops_transport_id_stop_number_key" ON "transport_stops"("transport_id", "stop_number");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_license_plate_key" ON "vehicles"("license_plate");

-- CreateIndex
CREATE INDEX "maintenance_task_assignments_worker_index" ON "maintenance_task_assignments"("maintenance_worker_id");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_task_single_primary_worker_index" ON "maintenance_task_assignments"("maintenance_task_id") WHERE (role = 'PRIMARY'::maintenance_assignment_role);

-- AddForeignKey
ALTER TABLE "locations" ADD CONSTRAINT "locations_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "areas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_tasks" ADD CONSTRAINT "cleaning_tasks_cleaner_id_fkey" FOREIGN KEY ("cleaner_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_tasks" ADD CONSTRAINT "cleaning_tasks_inspector_id_fkey" FOREIGN KEY ("inspector_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_tasks" ADD CONSTRAINT "cleaning_tasks_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_tasks" ADD CONSTRAINT "cleaning_tasks_routine_cleaning_task_id_fkey" FOREIGN KEY ("routine_cleaning_task_id") REFERENCES "routine_cleaning_tasks"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_tasks" ADD CONSTRAINT "cleaning_tasks_cleaning_event_id_fkey" FOREIGN KEY ("cleaning_event_id") REFERENCES "cleaning_events"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_tasks" ADD CONSTRAINT "cleaning_tasks_event_task_template_id_fkey" FOREIGN KEY ("event_task_template_id") REFERENCES "cleaning_event_task_templates"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "routine_cleaning_tasks" ADD CONSTRAINT "routine_cleaning_tasks_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "routine_cleaning_tasks" ADD CONSTRAINT "routine_cleaning_tasks_cleaner_id_fkey" FOREIGN KEY ("cleaner_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_events" ADD CONSTRAINT "cleaning_events_event_template_id_fkey" FOREIGN KEY ("event_template_id") REFERENCES "cleaning_event_templates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_event_task_templates" ADD CONSTRAINT "cleaning_event_task_templates_event_template_id_fkey" FOREIGN KEY ("event_template_id") REFERENCES "cleaning_event_templates"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_event_task_templates" ADD CONSTRAINT "cleaning_event_task_templates_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "cleaning_event_task_templates" ADD CONSTRAINT "cleaning_event_task_templates_cleaner_id_fkey" FOREIGN KEY ("cleaner_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transport_stops" ADD CONSTRAINT "transport_stops_address_id_fkey" FOREIGN KEY ("address_id") REFERENCES "transport_addresses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transport_stops" ADD CONSTRAINT "transport_stops_transport_id_fkey" FOREIGN KEY ("transport_id") REFERENCES "transports"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transports" ADD CONSTRAINT "transports_arrival_address_id_fkey" FOREIGN KEY ("arrival_address_id") REFERENCES "transport_addresses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transports" ADD CONSTRAINT "transports_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "transport_contacts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transports" ADD CONSTRAINT "transports_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "transport_customers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transports" ADD CONSTRAINT "transports_departure_address_id_fkey" FOREIGN KEY ("departure_address_id") REFERENCES "transport_addresses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transports" ADD CONSTRAINT "transports_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transports" ADD CONSTRAINT "transports_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "maintenance_tasks" ADD CONSTRAINT "maintenance_tasks_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "maintenance_task_assignments" ADD CONSTRAINT "maintenance_task_assignments_maintenance_task_id_fkey" FOREIGN KEY ("maintenance_task_id") REFERENCES "maintenance_tasks"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "maintenance_task_assignments" ADD CONSTRAINT "maintenance_task_assignments_maintenance_worker_id_fkey" FOREIGN KEY ("maintenance_worker_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- CreateTable
CREATE TABLE "user_sessions" (
    "sid" VARCHAR NOT NULL,
    "sess" JSON NOT NULL,
    "expire" TIMESTAMP(6) WITHOUT TIME ZONE NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("sid")
);

-- CreateIndex
CREATE INDEX "IDX_session_expire"
ON "user_sessions"("expire");