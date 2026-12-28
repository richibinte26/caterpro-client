import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { auth, client, db } from "@/lib/auth";
import { validateRegistration } from "@/lib/validation";

const provisioner = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true, autoSignIn: false },
});

const fail = (status, message) => Response.json({ success: false, message }, { status });

export async function POST(request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return fail(401, "Authentication required");
    if (session.user.role !== "ADMIN" || session.user.isActive === false) {
      return fail(403, "You don’t have permission");
    }

    const body = (await request.json().catch(() => null)) ?? {};
    const [message] = Object.values(validateRegistration(body));
    if (message) return fail(400, message);

    const businessName = String(body.businessName ?? "").trim();
    if (businessName.length < 2 || businessName.length > 80) {
      return fail(400, "Business name must be 2–80 characters");
    }

    const email = body.email.trim().toLowerCase();
    const users = db.collection("user");
    if (await users.findOne({ email })) return fail(409, "This email is already registered");

    await provisioner.api.signUpEmail({
      body: { name: body.name.trim(), email, password: body.password },
    });
    await users.updateOne(
      { email },
      { $set: { role: "MANAGER", isActive: true, phone: body.phone.trim(), business: { name: businessName } } },
    );

    return Response.json({ success: true, data: null }, { status: 201 });
  } catch (error) {
    console.error(error);
    return fail(500, "Could not add the manager");
  }
}