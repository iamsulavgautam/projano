-- Milestone delivery in days (client-friendly) instead of due dates only
ALTER TABLE "milestones" ADD COLUMN "estimated_days" INTEGER;
ALTER TABLE "milestones" ADD COLUMN "actual_days" INTEGER;
