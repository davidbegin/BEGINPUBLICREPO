CREATE TABLE `analytics_backfill` (
	`user_id` text PRIMARY KEY NOT NULL,
	`backfilled_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
