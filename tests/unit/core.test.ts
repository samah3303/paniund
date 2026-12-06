import { describe, it, expect } from "vitest";

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function unwrapApiData<T>(json: { data?: T } & T): T {
  return (json.data ?? json) as T;
}

describe("Core UX & API Helpers", () => {
  it("strips raw HTML tags from external job descriptions", () => {
    const raw =
      '<div class="desc"><p>We are hiring a <strong>Senior Engineer</strong></p></div>';
    expect(stripHtmlTags(raw)).toBe("We are hiring a Senior Engineer");
  });

  it("unwraps { success, data } API responses cleanly", () => {
    const wrapped = { success: true, data: { name: "Alex", email: "alex@example.com" } };
    expect(unwrapApiData(wrapped as never)).toEqual({
      name: "Alex",
      email: "alex@example.com",
    });
  });

  it("handles already-unwrapped API responses", () => {
    const plain = { name: "Alex", email: "alex@example.com" };
    expect(unwrapApiData(plain)).toEqual(plain);
  });
});
