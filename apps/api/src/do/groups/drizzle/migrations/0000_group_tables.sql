CREATE TABLE `group_meta` (
	`group_id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`owner_user_id` text,
	`formula_json` text,
	`formula_version` integer DEFAULT 1 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch() * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch() * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `group_member` (
	`user_id` text PRIMARY KEY NOT NULL,
	`source` text NOT NULL,
	`joined_at` integer DEFAULT (cast(unixepoch() * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `group_member_source_idx` ON `group_member` (`source`);
--> statement-breakpoint
CREATE TABLE `group_eval_cursor` (
	`cursor_key` text PRIMARY KEY NOT NULL,
	`cursor_value` text,
	`updated_at` integer DEFAULT (cast(unixepoch() * 1000 as integer)) NOT NULL
);
