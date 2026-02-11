import type { Post } from './post';

export type PublicProfile = {
  id: string;
  name: string | null;
  image: string | null;
  handle: string;
  followerCount: number;
  followingCount: number;
  viewerIsFollowing: boolean;
};

export type PublicProfileResponse = {
  profile: PublicProfile;
  posts: Post[];
};
