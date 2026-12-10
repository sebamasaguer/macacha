import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RespuestaMarkdown } from "./RespuestaMarkdown";

const render = (texto: string) =>
  renderToStaticMarkup(createElement(RespuestaMarkdown, { texto }));

describe("RespuestaMarkdown", () => {
  it("muestra la negrita sin asteriscos", () => {
    const html = render("Entre ellos está **Asesoramiento laboral gratuito**.");
    expect(html).toContain("<strong>Asesoramiento laboral gratuito</strong>");
    expect(html).not.toContain("**");
  });

  it("arma las listas", () => {
    expect(render("- DNI\n- CUIL")).toMatch(/<ul[^>]*>[\s\S]*<li[^>]*>DNI<\/li>/);
  });

  it("no carga imágenes ni HTML crudo", () => {
    const html = render("![x](https://example.com/a.png) <img src=x>");
    expect(html).not.toContain("<img");
  });

  it("abre los enlaces en otra pestaña", () => {
    expect(render("[ver](https://example.com)")).toContain('target="_blank"');
  });
});
