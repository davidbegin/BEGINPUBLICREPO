CREATE TABLE `post` (
	`post_id` text PRIMARY KEY NOT NULL,
	`timestamp` integer DEFAULT (unixepoch()) NOT NULL
);
