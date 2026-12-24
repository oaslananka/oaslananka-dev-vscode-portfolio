ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_theme_check";
ALTER TABLE "site_settings" ALTER COLUMN "default_theme" SET DEFAULT 'dark-modern';
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_theme_check" CHECK ("default_theme" in ('dark-modern', 'github-dark', 'dracula', 'ayu-dark', 'ayu-mirage', 'nord', 'night-owl'));
UPDATE "site_settings" SET "default_theme" = 'dark-modern' WHERE "default_theme" = 'github-dark';
