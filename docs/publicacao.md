# Preparação de uma versão do Kings Arena

Kings Arena é o nome do software; Kings Lêndeas permanece como a origem histórica e o título da edição já arquivada no Zenodo.

1. Confirme as verificações do GitHub Actions no commit escolhido e faça um ensaio de ponta a ponta com dados fictícios.
2. Confirme a revogação ou rotação da credencial anteriormente exposta; revise o histórico e os materiais de terceiros.
3. Em um clone limpo do commit aprovado, na raiz, execute `node .github/preparar-pacote.mjs`.
4. O script cria uma pasta candidata em dist/ com arquivos versionados, SOURCE-COMMIT.txt e MANIFEST.sha256, sem incluir o histórico Git ou arquivos locais não versionados.
5. Revise o candidato: exclua ou substitua materiais sem autorização confirmada, documente diferenças e recalcule os checksums se houver mudanças. Não publique o candidato automaticamente.
6. Depois das aprovações, crie uma tag e release versionadas no GitHub, com notas e link para a evidência de testes. Arquive a versão correspondente no Zenodo.
7. Atualize o CITATION.cff para a nova edição somente com o DOI efetivamente atribuído.

A licença dos autores permanece PolyForm Noncommercial 1.0.0. Não confunda publicação de código-fonte com garantia de confidencialidade ou autorização para redistribuir materiais de terceiros.

Antes de publicar, preencha a evidência real em [homologação](homologacao.md). A geração automática de arquivos não autoriza distribuição.

## Transição dos metadados do Zenodo

Utilize o DOI específico da versão para citar o depósito correspondente e o DOI conceitual para citar o conjunto de versões. Preserve o histórico do Git sem apresentar referências descontinuadas como registros ativos.

## Estado dos depósitos — 13/12/2026

Registro atual: [v2.0.0-beta.1](https://github.com/Iguxw/Kings-Arena/releases/tag/v2.0.0-beta.1), DOI de versão [10.5281/zenodo.25143618](https://doi.org/10.5281/zenodo.25143618). Trata-se de uma versão experimental. Os nomes e ORCIDs dos dois autores constam do depósito. Use este DOI no `CITATION.cff` para citar a beta e não o confunda com os depósitos anteriores.

### Histórico

A release GitHub v1.0.0 e seu registro independente no Zenodo foram publicados em 13/12/2026. DOI de versão: [10.5281/zenodo.25142532](https://doi.org/10.5281/zenodo.25142532); DOI conceitual: [10.5281/zenodo.25142531](https://doi.org/10.5281/zenodo.25142531).

A publicação está documentada na página do registro apresentada pelo autor. A publicação não comprova, por si só, autorização de redistribuição de materiais externos.
