import { describe, expect, it } from "vite-plus/test";
import { normalizeApiUrl } from "./apiUrl";

describe("normalizeApiUrl", () => {
  it("mantiene intacta una URL limpia sin barra final", () => {
    expect(normalizeApiUrl("https://circuito-vivo-api.vercel.app/api/v1")).toBe(
      "https://circuito-vivo-api.vercel.app/api/v1",
    );
  });

  it("elimina espacios y barras finales repetidas", () => {
    expect(normalizeApiUrl("  https://circuito-vivo-api.vercel.app/api/v1///  ")).toBe(
      "https://circuito-vivo-api.vercel.app/api/v1",
    );
  });

  it("devuelve cadena vacía si la variable no está definida", () => {
    expect(normalizeApiUrl(undefined)).toBe("");
  });
});
