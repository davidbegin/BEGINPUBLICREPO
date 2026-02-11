import type { Post } from './post';

export type PublicProfile = {
  id: string;
  name: string | null;
  image: string | null;
  handle: string;
};

export type PublicProfileResponse = {
  profile: PublicProfile;
  posts: Post[];
};
