import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { relative, resolve, sep } from "node:path";
const root = resolve("dist");
async function listArtFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nestedFiles = await Promise.all(
    entries.map((entry) => {
      const path = resolve(directory, entry.name);
      return entry.isDirectory() ? listArtFiles(path) : [path];
    }),
  );
  return nestedFiles.flat();
}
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
    for (const asset of paths) {
      const response = await fetch(new URL(asset, url));
      assert.equal(response.status, 200);
      if (asset.endsWith(".css")) {
        const css = await response.text();
        for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
          if (!match[1].startsWith("data:"))
            assert.equal(
              (await fetch(new URL(match[1], new URL(asset, url)))).status,
              200,
              match[1],
            );
        }
      }
    }
    const catalog = await fetch(new URL("./game-data.json", url));
    assert.equal(catalog.status, 200);
    assert.equal((await catalog.json()).npcs.length, 5);
    const artFiles = await listArtFiles(resolve(root, "art"));
    const images = artFiles.filter((file) => file.endsWith(".png"));
    for (const file of images) {
      const path = relative(resolve(root, "art"), file).split(sep).join("/");
      const image = await fetch(new URL("./art/" + path, url));
      assert.equal(image.status, 200);
      const buffer = Buffer.from(await image.arrayBuffer());
      assert.equal(buffer.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    }
    console.log("PASS: " + images.length + " art images load under " + prefix);
    console.log(`PASS: dist HTML, assets and catalog under ${prefix}`);
  } finally {
    server.closeAllConnections();
    await new Promise((done) => server.close(done));
  }
}
