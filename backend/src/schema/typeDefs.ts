import { gql } from "apollo-server-express";

const typeDefs = gql`
  type Query {
    status: String!
  }
`;

export default typeDefs;
