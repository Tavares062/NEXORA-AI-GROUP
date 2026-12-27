import { exigir, linhaDeComando } from "./base.mjs";

const seguro = (texto) => String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function executar(entrada) {
  exigir(entrada, { titulo: "título da página", secoes: "seções, com titulo e texto", acao: "texto do botão" });
  const cor = entrada.cor ?? "#1f4d3a";
  if (!/^#[0-9a-f]{6}$/i.test(cor)) throw new Error("A cor precisa ser como #1f4d3a");
  const pendencias = [];
  const secoes = entrada.secoes.map((secao, i) => {
    if (!secao.titulo) throw new Error(`A seção ${i + 1} não tem título`);
    if (!secao.texto) pendencias.push(`texto da seção "${secao.titulo}"`);
    const corpo = secao.texto ? `<p>${seguro(secao.texto)}</p>` : '<p class="pendente">Conteúdo pendente</p>';
    return `    <section aria-labelledby="s${i + 1}">\n      <h2 id="s${i + 1}">${seguro(secao.titulo)}</h2>\n      ${corpo}\n    </section>`;
  });
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'">
  <title>${seguro(entrada.titulo)}</title>
  <style>
    :root { --cor: ${cor}; }
    * { box-sizing: border-box; }
    body { margin: 0; font: 1rem/1.6 system-ui, sans-serif; color: #1b1b1b; background: #fff; overflow-wrap: anywhere; }
    main { max-width: 42rem; margin: 0 auto; padding: 1.5rem 1rem 4rem; }
    h1 { font-size: 1.9rem; line-height: 1.2; }
    h2 { font-size: 1.25rem; margin: 2rem 0 .25rem; }
    label { display: block; margin: 2rem 0 .25rem; font-weight: 600; }
    input, button { width: 100%; min-height: 3rem; padding: .5rem .75rem; font: inherit; border-radius: .4rem; border: 1px solid #6b6b6b; }
    button { margin-top: .75rem; border: 0; font-weight: 600; background: #1b1b1b; color: #fff; }
    :focus-visible { outline: 3px solid var(--cor); outline-offset: 2px; }
    header { border-top: .4rem solid var(--cor); }
    .pendente { padding: .5rem .75rem; border: 2px dashed #8a4b00; color: #8a4b00; }
    .erro { color: #a01818; } .sucesso { color: #14603a; }
    @media (min-width: 40rem) { h1 { font-size: 2.6rem; } button { width: auto; padding-inline: 1.5rem; } }
  </style>
</head>
<body>
  <main>
    <header><h1>${seguro(entrada.titulo)}</h1></header>
${secoes.join("\n")}
    <form novalidate>
      <label for="nome">Nome</label>
      <input id="nome" name="nome" autocomplete="name" required aria-describedby="aviso">
      <button>${seguro(entrada.acao)}</button>
      <p id="aviso" role="status"></p>
    </form>
  </main>
  <script>
    document.querySelector("form").addEventListener("submit", (evento) => {
      evento.preventDefault();
      const campo = document.querySelector("#nome");
      const aviso = document.querySelector("#aviso");
      const vazio = campo.value.trim() === "";
      campo.setAttribute("aria-invalid", String(vazio));
      aviso.className = vazio ? "erro" : "sucesso";
      aviso.textContent = vazio ? "Escreva o seu nome para continuar." : "Tudo certo. Esta é uma demonstração: nada foi enviado.";
      if (vazio) campo.focus();
    });
  </script>
</body>
</html>
`;
  return { html, pendencias, limite: "É uma demonstração. O formulário não envia dados e nada foi publicado." };
}

linhaDeComando(import.meta.url, executar);
