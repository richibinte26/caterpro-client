import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";
import { validateRegistration } from "./validation";
import { jwt } from "better-auth/plugins";

const client = globalThis.mongoClient ?? new MongoClient(process.env.MONGODB_URI);
if (process.env.NODE_ENV !== "production") globalThis.mongoClient = client;

export const auth = betterAuth({
  database: mongodbAdapter(client.db(process.env.DB_NAME), { client }),
  emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "CUSTOMER", input: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      phone: { type: "string", required: false, input: true },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const [message] = Object.values(validateRegistration(ctx.body));
      if (message) throw new APIError("BAD_REQUEST", { message });
    }),
  },
    plugins: [
    jwt({ jwt: { expirationTime: "15m", definePayload: ({ user }) => ({ id: user.id }) } }),
    nextCookies(), // must stay last
  ],
});