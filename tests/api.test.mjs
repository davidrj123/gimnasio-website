import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const ADMIN_SECRET =
  process.env.ADMIN_API_SECRET ||
  "fitness-club-dev-admin-secret-change-in-prod";

async function runTests() {
  console.log(`\nRunning FITNESS CLUB API & Security Suite against ${BASE_URL}\n`);

  // 1. Static security check: ensure zero server secrets appear in client components
  const componentsDir = path.join(process.cwd(), "src", "components");
  for (const file of fs.readdirSync(componentsDir)) {
    const content = fs.readFileSync(path.join(componentsDir, file), "utf8");
    assert.ok(
      !content.includes("SUPABASE_SERVICE_ROLE_KEY"),
      `Secret leaked in ${file}`
    );
    assert.ok(!content.includes("SUPABASE_URL"), `SUPABASE_URL referenced in ${file}`);
    assert.ok(
      !content.includes("ADMIN_API_SECRET"),
      `ADMIN_API_SECRET referenced in ${file}`
    );
  }
  console.log("✔ [SECURITY] Zero API keys or Supabase secrets in frontend components");

  // 2. Health endpoint & security headers
  const healthRes = await fetch(`${BASE_URL}/api/health`);
  assert.equal(healthRes.status, 200, "GET /api/health should return 200");
  assert.equal(
    healthRes.headers.get("x-frame-options"),
    "DENY",
    "X-Frame-Options DENY header required"
  );
  assert.equal(
    healthRes.headers.get("x-content-type-options"),
    "nosniff",
    "X-Content-Type-Options nosniff header required"
  );
  const healthJson = await healthRes.json();
  assert.equal(healthJson.status, "ok");
  assert.equal(healthJson.rls_enforced, true);
  assert.ok(healthJson.active_plans_count >= 3);
  console.log(`✔ [GET /api/health] OK (storage: ${healthJson.storage}, plans: ${healthJson.active_plans_count})`);

  // 3. Plans catalog
  const plansRes = await fetch(`${BASE_URL}/api/plans`);
  assert.equal(plansRes.status, 200);
  const plansJson = await plansRes.json();
  assert.equal(plansJson.ok, true);
  assert.equal(plansJson.plans.length, 3);
  console.log("✔ [GET /api/plans] Returns 3 active membership plans");

  // 4. Public GET /api/enrollments MUST be blocked (PII protection)
  const blockedGetRes = await fetch(`${BASE_URL}/api/enrollments`);
  assert.equal(
    blockedGetRes.status,
    401,
    "GET /api/enrollments must reject public access with 401"
  );
  console.log("✔ [SECURITY] GET /api/enrollments blocked with 401 Unauthorized");

  // 5. Invalid enrollment payload -> 400 with fieldErrors
  const badRes = await fetch(`${BASE_URL}/api/enrollments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "A",
      email: "not-an-email",
      phone: "12",
      plan_slug: "pro-performance",
      billing_cycle: "monthly",
      fitness_goal: "fuerza",
      preferred_schedule: "tarde",
      accepted_terms: false,
    }),
  });
  assert.equal(badRes.status, 400);
  const badJson = await badRes.json();
  assert.equal(badJson.ok, false);
  assert.ok(badJson.fieldErrors.email);
  console.log("✔ [POST /api/enrollments] Rejects invalid data with 400 + fieldErrors");

  // 6. Honeypot anti-bot check -> 400
  const botRes = await fetch(`${BASE_URL}/api/enrollments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Bot User",
      email: `bot-${Date.now()}@example.com`,
      phone: "+525512345678",
      plan_slug: "pro-performance",
      billing_cycle: "monthly",
      fitness_goal: "fuerza",
      preferred_schedule: "tarde",
      accepted_terms: true,
      website_url: "https://spam.example.com",
    }),
  });
  assert.equal(botRes.status, 400);
  console.log("✔ [SECURITY] Honeypot blocks automated bot submissions");

  // 7. Valid enrollment creation -> 201
  const uniqueEmail = `test-member-${Date.now()}@example.com`;
  const createRes = await fetch(`${BASE_URL}/api/enrollments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Andrea Morales",
      email: uniqueEmail,
      phone: "+52 55 9876 5432",
      plan_slug: "pro-performance",
      billing_cycle: "annual",
      fitness_goal: "hipertrofia",
      preferred_schedule: "manana",
      accepted_terms: true,
      website_url: "",
    }),
  });
  assert.equal(createRes.status, 201);
  const createJson = await createRes.json();
  assert.equal(createJson.ok, true);
  assert.match(createJson.enrollment.registration_code, /^FC-\d{4}-[A-Z0-9]{5}$/);
  const createdId = createJson.enrollment.id;
  console.log(`✔ [POST /api/enrollments] Created enrollment ${createJson.enrollment.registration_code}`);

  // 8. Duplicate active email -> 409 Conflict
  const dupRes = await fetch(`${BASE_URL}/api/enrollments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Andrea Morales",
      email: uniqueEmail,
      phone: "+52 55 9876 5432",
      plan_slug: "esencial",
      billing_cycle: "monthly",
      fitness_goal: "fuerza",
      preferred_schedule: "noche",
      accepted_terms: true,
      website_url: "",
    }),
  });
  assert.equal(dupRes.status, 409);
  console.log("✔ [POST /api/enrollments] Prevents duplicate active email with 409 Conflict");

  // 9. Trial booking -> 201
  const trialRes = await fetch(`${BASE_URL}/api/trials`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Luis Paredes",
      email: `trial-${Date.now()}@example.com`,
      phone: "+52 55 1111 2222",
      preferred_date: "2026-12-22",
      preferred_slot: "17:00",
      program_interest: "Arena Funcional & HIIT",
      website_url: "",
    }),
  });
  assert.equal(trialRes.status, 201);
  const trialJson = await trialRes.json();
  assert.match(trialJson.booking.booking_code, /^TRY-\d{4}-[A-Z0-9]{5}$/);
  console.log(`✔ [POST /api/trials] Booked free trial ${trialJson.booking.booking_code}`);

  // 10. Contact message -> 201
  const contactRes = await fetch(`${BASE_URL}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Elena Cruz",
      email: "elena@example.com",
      topic: "Planes corporativos",
      message: "Hola, quisiera cotizar membresías para un equipo de 15 personas.",
      website_url: "",
    }),
  });
  assert.equal(contactRes.status, 201);
  console.log("✔ [POST /api/contact] Saved contact message");

  // 11. Admin endpoint without auth -> 401
  const adminUnauth = await fetch(`${BASE_URL}/api/admin/enrollments`);
  assert.equal(adminUnauth.status, 401);
  console.log("✔ [SECURITY] GET /api/admin/enrollments rejects missing token (401)");

  // 12. Admin endpoint with valid Bearer token -> 200
  const adminAuth = await fetch(`${BASE_URL}/api/admin/enrollments`, {
    headers: { Authorization: `Bearer ${ADMIN_SECRET}` },
  });
  assert.equal(adminAuth.status, 200);
  const adminJson = await adminAuth.json();
  assert.equal(adminJson.ok, true);
  assert.ok(
    adminJson.enrollments.some((e) => e.id === createdId),
    "Created enrollment must appear in admin list"
  );
  console.log(`✔ [GET /api/admin/enrollments] Authenticated OK (${adminJson.stats.total_enrollments} total)`);

  // 13. Admin PATCH status update -> 200
  const patchRes = await fetch(`${BASE_URL}/api/admin/enrollments/${createdId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ADMIN_SECRET}`,
    },
    body: JSON.stringify({ status: "confirmed" }),
  });
  assert.equal(patchRes.status, 200);
  const patchJson = await patchRes.json();
  assert.equal(patchJson.enrollment.status, "confirmed");
  console.log("✔ [PATCH /api/admin/enrollments/:id] Updated status to 'confirmed'");

  console.log("\nALL 13 API & SECURITY CHECKS PASSED!\n");
}

runTests().catch((err) => {
  console.error("\nTEST FAILED:", err);
  process.exit(1);
});
