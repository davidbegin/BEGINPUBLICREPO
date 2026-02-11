CREATE TABLE `pending_group_invitation` (
  `group_id` text PRIMARY KEY NOT NULL,
  `group_name` text NOT NULL,
  `group_type` text NOT NULL,
  `inviter_user_id` text NOT NULL,
  `created_at` integer DEFAULT (cast(unixepoch() * 1000 as integer)) NOT NULL,
  `updated_at` integer DEFAULT (cast(unixepoch() * 1000 as integer)) NOT NULL
);
