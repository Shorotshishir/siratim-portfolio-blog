import assert from "node:assert/strict";
import { setTimeout } from "node:timers/promises";

const baseUrl = new URL(process.argv[2] ?? "http://localhost:3000");
assert.match(baseUrl.protocol, /^https?:$/, "Expected an HTTP(S) base URL");

const routes = [
  ["/", "text/html", "My Portfolio"],
  ["/blog", "text/html", "My Blog"],
  ["/blog/add-tag-feature", "text/html", "Adding tag features to the blog"],
  ["/blog/tags/nextjs", "text/html", "Posts tagged with"],
  ["/rss", "text/xml", "<rss"],
  ["/sitemap.xml", "application/xml", "<urlset"],
  ["/og?title=Portfolio", "image/png"],
];

const deadline = Date.now() + 120_000;

async function checkRoute([path, expectedType, marker]) {
  const url = new URL(path, baseUrl);
  let failure;

  while (Date.now() < deadline) {
    const remaining = deadline - Date.now();
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(Math.min(10_000, Math.max(1, remaining))),
    }).catch((error) => {
      failure = error.cause?.message ?? error.message;
    });

    if (response) {
      const { status } = response;

      if (status === 200) {
        const contentType = response.headers.get("content-type")?.split(";")[0];
        assert.equal(contentType, expectedType, `${url} returned an unexpected content type`);

        if (marker) {
          assert.ok((await response.text()).includes(marker), `${url} is missing ${marker}`);
        } else {
          const image = Buffer.from(await response.arrayBuffer());
          assert.equal(image.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${url} did not return a PNG`);
        }

        console.log(`OK ${url}`);
        return;
      }

      await response.body?.cancel();
      failure = `HTTP ${status}`;
      if (![404, 408, 429].includes(status) && status < 500) break;
    }

    await setTimeout(Math.min(5_000, Math.max(0, deadline - Date.now())));
  }

  throw new Error(`${url} failed (${failure})`);
}

await Promise.all(routes.map(checkRoute));
