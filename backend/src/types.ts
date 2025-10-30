import { GraphQLResolveInfo } from "graphql";

export type ResolverFn<Args = any, ReturnType = any> = (
  parent: any,
  args: Args,
  context?: any,
  info?: GraphQLResolveInfo
) => Promise<ReturnType> | ReturnType;

export interface Resolvers {
  Query: {
    ping: ResolverFn<void, string>;
  };
  Mutation: {
    register: ResolverFn<{ email: string; password: string; name?: string }, boolean>;
  };
}
