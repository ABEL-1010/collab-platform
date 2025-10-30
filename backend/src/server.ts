// src/server.ts
import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { ApolloServer } from "apollo-server-express";
import typeDefs from "./schema/typeDefs.js";
import resolvers from "./schema/resolvers.js";

dotenv.config();

const app = express();
app.use(cookieParser());
app.use(express.json());

const server = new ApolloServer({ typeDefs, resolvers });
await server.start();
server.applyMiddleware({ app });

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}${server.graphqlPath}`);
});
