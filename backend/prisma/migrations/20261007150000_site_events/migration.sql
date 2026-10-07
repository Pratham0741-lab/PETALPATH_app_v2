-- First-party analytics events from the marketing site (petalpath.co.in).
-- No IP, user agent, cookie or other identifier is stored.

-- CreateTable
CREATE TABLE "site_events" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "section" TEXT,
    "path" TEXT NOT NULL,
    "outcome" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "site_events_name_created_at_idx" ON "site_events"("name", "created_at");
