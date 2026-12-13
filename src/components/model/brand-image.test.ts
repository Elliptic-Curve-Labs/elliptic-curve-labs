// @vitest-environment jsdom
import { createElement } from "react";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BrandImage } from "./brand-image";

afterEach(cleanup);
describe("model logo visibility", () => {
  it("loads immediately and keeps a fallback until the asset is ready", async () => {
    const { container } = render(createElement(BrandImage, { src: "/brands/gemini.svg", pixels: 23 }));
    const img = container.querySelector("img")!;
    expect(img.getAttribute("loading")).toBe("eager");
    expect(container.querySelector("svg")).not.toBeNull();
    fireEvent.load(img);
    await waitFor(() => expect(container.querySelector("svg")).toBeNull());
    expect(img.className).toContain("opacity-100");
  });
  it("keeps a visible fallback if the logo cannot load", () => {
    const { container } = render(createElement(BrandImage, { src: "/brands/missing.svg", pixels: 23 }));
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
