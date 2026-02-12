CREATE TABLE `user_groups` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`owner_user_id` text,
	`formula` text,
	`formula_version` integer DEFAULT 1 NOT NULL,
	`member_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
DROP INDEX IF EXISTS `group_owner_user_id_idx`;--> statement-breakpoint
CREATE INDEX `group_owner_user_id_idx` ON `user_groups` (`owner_user_id`);--> statement-breakpoint
CREATE TABLE `user_groups_member_index` (
	`group_id` text NOT NULL,
	`user_id` text NOT NULL,
	`source` text NOT NULL,
	`joined_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	PRIMARY KEY(`group_id`, `user_id`),
	FOREIGN KEY (`group_id`) REFERENCES `user_groups`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
DROP INDEX IF EXISTS `group_member_index_group_id_idx`;--> statement-breakpoint
CREATE INDEX `group_member_index_group_id_idx` ON `user_groups_member_index` (`group_id`);--> statement-breakpoint
DROP INDEX IF EXISTS `group_member_index_user_id_idx`;--> statement-breakpoint
CREATE INDEX `group_member_index_user_id_idx` ON `user_groups_member_index` (`user_id`);--> statement-breakpoint
DROP TABLE IF EXISTS `analytics_backfill`;--> statement-breakpoint
DROP TABLE `group`;--> statement-breakpoint
DROP TABLE `group_member_index`;
