import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { db, mongoClient } from "./db";

const socialProviders: Record<string, { clientId: string; clientSecret: string }> = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET };
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client: mongoClient, transaction: false }),
  emailAndPassword: { enabled: true },
  socialProviders,
  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "buyer", input: false },
      phone: { type: "string", required: false, input: true },
      bio: { type: "string", required: false, input: true },
      status: { type: "string", required: false, defaultValue: "active", input: false },
    },
  },
  session: { cookieCache: { enabled: false } },
  plugins: [jwt()],
});
export const configuredProviders = { google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) };
