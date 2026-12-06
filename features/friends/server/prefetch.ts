import { getQueryClient, prefetch, trpc } from "@/trpc/server";

export const prefetchFriends = () => {
  prefetch(trpc.friends.getMany.queryOptions());
};

export const prefetchFriend = async (username: string) => {
  const queryOptions = trpc.friends.getByUsername.queryOptions({ username });
  return getQueryClient().fetchQuery(queryOptions);
};

export const prefetchBlockedUsers = async () => {
  const queryOptions = trpc.friends.getBlocked.queryOptions();
  return getQueryClient().fetchQuery(queryOptions);
};
