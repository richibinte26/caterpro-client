import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";
import { validatePassword, validateRegistration } from "./validation";

export const client = globalThis.mongoClient ?? new MongoClient(process.env.MONGODB_URI);
if (process.env.NODE_ENV !== "production") globalThis.mongoClient = client;

export const db = client.db(process.env.DB_NAME);

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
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
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await db.collection("user").findOne({ _id: new ObjectId(session.userId) });
          if (user?.isActive === false) {
            throw new APIError("FORBIDDEN", { message: "Your account is deactivated" });
          }
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
          let message;
      if (ctx.path === "/sign-up/email") {
        [message] = Object.values(validateRegistration(ctx.body));
      } else if (ctx.path === "/change-password") {
        message = validatePassword(ctx.body?.newPassword);
      } else if (ctx.path === "/update-user") {
        const { name, phone, image } = ctx.body ?? {};
        if (name !== undefined && (String(name).trim().length < 2 || String(name).length > 60)) message = "Invalid name";
        if (phone !== undefined && !/^\+?\d{10,15}$/.test(phone)) message = "Invalid phone";
        if (image && !/^https?:\/\/\S+$/.test(image)) message = "Invalid image URL";
      }
      if (message) throw new APIError("BAD_REQUEST", { message });
    }),
  },
  plugins: [
    jwt({ jwt: { expirationTime: "15m", definePayload: ({ user }) => ({ id: user.id }) } }),
    nextCookies(), // must stay last
  ],
});