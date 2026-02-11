CREATE TABLE `x_handle_map` (
	`handle` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `x_handle_map_user_id_unique` ON `x_handle_map` (`user_id`);--> statement-breakpoint
CREATE INDEX `x_handle_map_user_id_idx` ON `x_handle_map` (`user_id`);