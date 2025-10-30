import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { ApolloServer } from "apollo-server-express";
import typeDefs from "./schema/typeDefs.ts";
import resolvers from "./schema/resolvers.ts";

dotenv.config();

export async function createApp() {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  const apollo = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => ({ req }) // we will extend this later
  });

  await apollo.start();
  apollo.applyMiddleware({ app, path: "/graphql" });

  return app;
}
