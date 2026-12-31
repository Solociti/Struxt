import { fileURLToPath } from "node:url";
import { expect, expectTypeOf, test } from "vitest";
import { hfsReadFile } from "./readFile";

test("returns a string when an encoding is specified", async () => {
  const result = hfsReadFile(fileURLToPath(import.meta.url), {
    encoding: "utf8",
  });

  expectTypeOf(result).toEqualTypeOf<Promise<string>>();
  expect(await result).toContain("hfsReadFile");
});

test("returns a buffer when no encoding is specified", async () => {
  const result = hfsReadFile(fileURLToPath(import.meta.url), {});

  expectTypeOf(result).toEqualTypeOf<Promise<Buffer>>();
  expect(Buffer.isBuffer(await result)).toBe(true);
});

test.each(["utf8", undefined] as const)(
  "supports an optional encoding: %s",
  async (encoding) => {
    const result = hfsReadFile(fileURLToPath(import.meta.url), { encoding });

    expectTypeOf(result).toEqualTypeOf<Promise<string | Buffer>>();
    const contents = await result;
    expect(typeof contents === "string").toBe(encoding !== undefined);
  },
);
