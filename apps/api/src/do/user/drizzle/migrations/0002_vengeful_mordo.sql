CREATE TABLE `following` (
	`following_id` text PRIMARY KEY NOT NULL,
	`timestamp` integer DEFAULT (unixepoch()) NOT NULL
);
