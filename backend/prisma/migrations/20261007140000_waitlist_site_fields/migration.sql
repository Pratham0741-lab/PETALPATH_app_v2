-- The marketing site (petalpath.co.in) now posts to this table.
--   * name becomes optional: the site's form does not require one.
--   * source_page records where the signup came from. Existing rows all came
--     from the app's JoinWaitlistForm, so they are backfilled as 'app'.
-- No IP address or IP hash is stored.

-- AlterTable
ALTER TABLE "waitlists" ADD COLUMN     "source_page" TEXT NOT NULL DEFAULT 'app',
ALTER COLUMN "name" DROP NOT NULL;
