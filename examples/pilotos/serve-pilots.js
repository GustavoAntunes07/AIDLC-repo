const roots = new Set(["lista-compras", "registro-foco"]);
const types = new Map([["index.html", "text/html"], ["app.js", "text/javascript"], ["shopping-list.js", "text/javascript"], ["styles.css", "text/css"]]);
const port = Number(Bun.argv[2] ?? 4173);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error("Informe uma porta inteira entre 0 e 65535.");
}

const server = Bun.serve({
  hostname: "127.0.0.1",
  port,
  async fetch(request) {
    const [, project, segment, ...extra] = new URL(request.url).pathname.split("/");
    const name = segment || "index.html";
    if (!roots.has(project) || !types.has(name) || extra.length) return new Response("Not found", {status: 404});
    const file = Bun.file(new URL(`./${project}/${name}`, import.meta.url));
    if (!(await file.exists())) return new Response("Not found", {status: 404});
    return new Response(file, {headers: {"content-type": types.get(name) + "; charset=utf-8", "cache-control": "no-store"}});
  }
});
for (const project of roots) {
  console.log(new URL(project + "/", server.url).href);
}
