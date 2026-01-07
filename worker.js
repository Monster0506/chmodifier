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

function parseOctal(octalStr) {
  const [owner, group, pub] = octalStr.split('').map(d => parseInt(d, 10));
  
  return {
    owner_read: !!(owner & 4),
    owner_write: !!(owner & 2),
    owner_exec: !!(owner & 1),
    group_read: !!(group & 4),
    group_write: !!(group & 2),
    group_exec: !!(group & 1),
    public_read: !!(pub & 4),
    public_write: !!(pub & 2),
    public_exec: !!(pub & 1)
  };
}

function createPreset(query) {
  const perms = parseOctal(query);
  const html = `
  <tr>
    <th>read</th>
    <td><input type="checkbox" name="owner_read" ${perms.owner_read ? 'checked' : ''}></td>
    <td><input type="checkbox" name="group_read" ${perms.group_read ? 'checked' : ''}></td>
    <td><input type="checkbox" name="public_read" ${perms.public_read ? 'checked' : ''}></td>
  </tr>
  <tr>
    <th>write</th>
    <td><input type="checkbox" name="owner_write" ${perms.owner_write ? 'checked' : ''}></td>
    <td><input type="checkbox" name="group_write" ${perms.group_write ? 'checked' : ''}></td>
    <td><input type="checkbox" name="public_write" ${perms.public_write ? 'checked' : ''}></td>
  </tr>
  <tr>
    <th>execute</th>
    <td><input type="checkbox" name="owner_exec" ${perms.owner_exec ? 'checked' : ''}></td>
    <td><input type="checkbox" name="group_exec" ${perms.group_exec ? 'checked' : ''}></td>
    <td><input type="checkbox" name="public_exec" ${perms.public_exec ? 'checked' : ''}></td>
  </tr>
`;
return html;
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

    const url = new URL(req.url);
    const query = url.searchParams.get('preset');
    if (query){
      return new Response(createPreset(query), {
        headers: {
          "Content-Type": "text/html",
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "*",
        },
      });    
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
