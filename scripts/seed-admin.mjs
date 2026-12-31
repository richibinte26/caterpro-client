import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";

const { MONGODB_URI, DB_NAME, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!MONGODB_URI || !DB_NAME || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error("Database and ADMIN_* variables are required");
}
if (ADMIN_PASSWORD.length < 8 || !/[A-Za-z]/.test(ADMIN_PASSWORD) || !/\d/.test(ADMIN_PASSWORD)) {
  throw new Error("ADMIN_PASSWORD needs 8+ characters with a letter and a number");
}

const client = new MongoClient(MONGODB_URI);
const db = client.db(DB_NAME);
const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true, autoSignIn: false },
});
const email = ADMIN_EMAIL.trim().toLowerCase();

try {
  const existing = await db.collection("user").findOne({ email });
 if (existing) {
  await db.collection("user").updateOne(
    { email },
    { $set: { role: "ADMIN", isActive: true } }
  );
  console.log(`Existing account promoted to ADMIN: ${email}`);
} else {
    await auth.api.signUpEmail({ body: { name: ADMIN_NAME, email, password: ADMIN_PASSWORD } });
    await db.collection("user").updateOne({ email }, { $set: { role: "ADMIN", isActive: true } });
    console.log(`Admin created: ${email}`);
  }
} finally {
  await client.close();
}