# Como contribuir

Proponha mudanças em uma branch separada e abra um pull request para `main`. Explique o problema, o comportamento esperado e como reproduzir o resultado. Use equipes e partidas fictícias. Inclua apenas material que possa compartilhar sob a [licença](LICENSE) e indique a origem de eventuais componentes externos.

## Conferência antes do envio

Use Node.js 24 na raiz do projeto. Não é preciso instalar dependências.

```sh
git diff --cached --name-only
git diff --cached
node .github/verificar-publicacao.mjs
node --test exemplos/arena-core/tests/*.test.mjs exemplos/chaveamento/chaveamento.test.mjs
node exemplos/arena-core/demo.mjs
```

Revise também o conteúdo dos arquivos. O verificador só examina nomes rastreados e avisos de autoria. Ele não detecta todo segredo e a execução remota acontece após o envio ao GitHub. Mantenha a aplicação privada em outra pasta, fora deste repositório.

Preserve os [avisos](NOTICE) ao distribuir cópias. Para incidentes, consulte [SECURITY.md](SECURITY.md).
