import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { resolve, sep } from "node:path";
const root = resolve("dist");
for (const prefix of ["/", "/pets_on_the_lawn/"]) {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://localhost").pathname;
    if (!path.startsWith(prefix)) {
      res.writeHead(404).end();
      return;
    }
    const file = resolve(root, path.slice(prefix.length) || "index.html");
    if (!file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    try {
      const data = await readFile(file);
      res.writeHead(200).end(data);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  try {
    const url = `http://127.0.0.1:${server.address().port}${prefix}`;
    const response = await fetch(url);
    assert.equal(response.status, 200);
    const html = await response.text();
    const paths = [
      ...html.matchAll(/(?:src|href)="(\.\/assets\/[^\"]+)"/g),
    ].map((match) => match[1]);
    assert.ok(paths.length >= 2);
    for (const asset of paths)
      assert.equal((await fetch(new URL(asset, url))).status, 200);
    const catalog = await fetch(new URL("./game-data.json", url));
    assert.equal(catalog.status, 200);
    assert.equal((await catalog.json()).npcs.length, 5);
    console.log(`PASS: dist HTML, assets and catalog under ${prefix}`);
  } finally {
    server.closeAllConnections();
    await new Promise((done) => server.close(done));
  }
}
