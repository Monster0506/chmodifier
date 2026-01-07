const BIT = {
  "owner_read": 1 << 8,
  "owner_write": 1 << 7,
  "owner_exec": 1 << 6,
  "group_read": 1 << 5,
  "group_write": 1 << 4,
  "group_exec": 1 << 3,
  "public_read": 1 << 2,
  "public_write": 1 << 1,
  "public_exec": 1 << 0,
};

function calcPerm(formData) {
  let mode = 0;
  for (const [k, mask] of Object.entries(BIT)) {
    if (formData.has(k)) mode |= mask;
  }
  const oct = mode.toString(8).padStart(3, "0");
  const rwx = ["owner", "group", "public"]
    .map((who) =>
      ["read", "write", "exec"]
        .map((act) => (mode & BIT[`${who}_${act}`] ? act[0] : "-"))
        .join("")
    )
    .join("");
  return `${oct}|${rwx}`;
}

export default {
  async fetch(req) {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers":
            "Content-Type, hx-current-url, hx-request, hx-trigger, hx-target",
        },
      });
    }
    if (req.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }
    const form = await req.formData();
    const out = calcPerm(form);
    return new Response(out, {
      headers: {
        "Content-Type": "text/plain",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
    });
  },
};
