CREATE TABLE `group_potential_member` (
  `user_id` text PRIMARY KEY NOT NULL,
  `inviter_user_id` text NOT NULL,
  `status` text DEFAULT 'pending' NOT NULL,
  `created_at` integer DEFAULT (cast(unixepoch() * 1000 as integer)) NOT NULL,
  `updated_at` integer DEFAULT (cast(unixepoch() * 1000 as integer)) NOT NULL,
  `responded_at` integer
);
