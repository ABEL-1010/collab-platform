import express from "express";
import { ApolloServer } from "apollo-server-express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
dotenv.config();

import { typeDefs, resolvers } from "./gqlSchema.js";
import { query } from "./db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const app = express();
app.use(express.json());
app.use(cookieParser());

// REST login endpoint (very small proof-of-concept)
app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const result = await query("SELECT id, password_hash, global_status FROM users WHERE email=$1", [email]);
  const user = result.rows[0];
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  if (user.global_status === "BANNED") return res.status(403).json({ error: "User banned" });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    // TODO: log failed attempt
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const accessToken = jwt.sign({ userId: user.id }, process.env.JWT_ACCESS_SECRET || "access-secret", { expiresIn: "15m" });
  const refreshToken = jwt.sign({ userId: user.id }, process.env.JWT_REFRESH_SECRET || "refresh-secret", { expiresIn: "7d" });

  // TODO: save hashed refresh token + device info in DB; set cookie
  res.cookie("refreshToken", refreshToken, { httpOnly: true, sameSite: "lax" });
  res.json({ accessToken });
});

// start Apollo
async function startApollo() {
  const server = new ApolloServer({ typeDefs, resolvers, context: ({ req }) => ({ req }) });
  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });

  const port = process.env.PORT || 4000;
  app.listen(port, () => {
    console.log(`Server ready at http://localhost:${port}${server.graphqlPath}`);
    console.log(`REST endpoints on http://localhost:${port}`);
  });
}

startApollo();
