import { beforeEach, expect, it, vi } from "vitest";
import worker from "./worker.mjs";
const openNext = vi.hoisted(() => ({ fetch: vi.fn() }));

vi.mock("./.open-next/worker.js", () => ({ default: openNext }));

beforeEach(() => vi.clearAllMocks());

it.each([
  ["GET", "/wp-login.php?redirect=/"],
  ["HEAD", "/about/function.php%20"],
  ["POST", "/wp-includes/firewall.PhP7"],
  ["GET", "/index.php/article"],
])("%s %s 直接返回空 404，不调用 OpenNext", async (method, path) => {
  const request = new Request(new URL(path, "https://afreecoder.dev"), { method });
  const response = await worker.fetch(request, {}, {});
  expect(response.status).toBe(404);
  expect(response.body).toBeNull();
  expect(openNext.fetch).not.toHaveBeenCalled();
});

it.each(["/", "/writing/php", "/about?file=test.php", "/asset.php.png", "/missing"])(
  "%s 原样转交 OpenNext",
  async (path) => {
    const request = new Request(new URL(path, "https://afreecoder.dev"));
    const env = {};
    const ctx = {};
    const response = new Response("页面");
    openNext.fetch.mockResolvedValueOnce(response);
    expect(await worker.fetch(request, env, ctx)).toBe(response);
    expect(openNext.fetch).toHaveBeenCalledWith(request, env, ctx);
  },
);
