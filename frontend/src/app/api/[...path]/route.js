// frontend/src/app/api/[...path]/route.js
export const runtime = "nodejs";

const BACKEND = process.env.BACKEND_URL?.replace(/\/$/, "");

async function proxy(req, { params }) {
  if (!BACKEND) {
    return new Response(JSON.stringify({ error: "Falta BACKEND_URL" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }

  try {
    const url = new URL(req.url);
    const search = url.search || "";
    const path = Array.isArray(params?.path) ? params.path.join("/") : "";
    const target = `${BACKEND}/api/${path}${search}`;

    // Copio headers y paso Authorization si viene del front
    const headers = new Headers(req.headers);
    headers.set("host", new URL(BACKEND).host);

    const hasBody = !["GET", "HEAD"].includes(req.method);
    const body = hasBody ? await req.arrayBuffer() : undefined;

    const resp = await fetch(target, {
      method: req.method,
      headers,
      body,
      redirect: "manual",
    });

    const respHeaders = new Headers(resp.headers);
    const respBody = await resp.arrayBuffer();

    return new Response(respBody, {
      status: resp.status,
      headers: respHeaders,
    });
  } catch (_) {
    return new Response(
      JSON.stringify({
        error: "Bad Gateway",
        detail: "No se pudo contactar el backend",
      }),
      { status: 502, headers: { "content-type": "application/json" } }
    );
  }
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PUT,
  proxy as PATCH,
  proxy as DELETE,
  proxy as OPTIONS,
};
