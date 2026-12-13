# Preparação de uma versão do Kings Arena

Kings Arena é o nome do software; Kings Lêndeas permanece como a origem histórica e o título da edição já arquivada no Zenodo.

1. Confirme as verificações do GitHub Actions no commit escolhido e faça um ensaio de ponta a ponta com dados fictícios.
2. Confirme a revogação ou rotação da credencial anteriormente exposta; revise o histórico e os materiais de terceiros.
3. Em um clone limpo do commit aprovado, na raiz, execute `node .github/preparar-pacote.mjs`.
4. O script cria uma pasta candidata em dist/ com arquivos versionados, SOURCE-COMMIT.txt e MANIFEST.sha256, sem incluir o histórico Git ou arquivos locais não versionados.
5. Revise o candidato: exclua ou substitua materiais sem autorização confirmada, documente diferenças e recalcule os checksums se houver mudanças. Não publique o candidato automaticamente.
6. Depois das aprovações, crie uma tag e release v1.0.0 no GitHub, com notas e link para a evidência de testes. Arquive uma nova versão no Zenodo e preserve o DOI histórico.
7. Atualize o CITATION.cff para a nova edição somente com o DOI efetivamente atribuído.

A licença dos autores permanece PolyForm Noncommercial 1.0.0. Não confunda publicação de código-fonte com garantia de confidencialidade ou autorização para redistribuir materiais de terceiros.

Antes de publicar, preencha a evidência real em [homologação](homologacao.md). A geração automática de arquivos não autoriza distribuição.

## Transição dos metadados do Zenodo

Mantenha o DOI 10.5281/zenodo.25134081 associado à edição demonstrativa até a publicação efetiva da versão integral. Após obter o DOI de versão, atualize o badge e o texto de citação nos dois READMEs, CITATION.cff (título, versão, data, DOI, resumo e escopo), AUTHORS.md e guias pertinentes. Registre o DOI anterior como edição histórica, preserve seus arquivos e não altere retroativamente a citação da demonstração. Use o DOI de versão para identificar o código específico e o DOI conceitual somente quando adequado. Não use DOI fictício nem declare a publicação antes de confirmá-la.

## Estado do novo depósito — 13/12/2026

A release GitHub v1.0.0 foi publicada. O novo registro independente no Zenodo tem DOI reservado [10.5281/zenodo.25142532](https://doi.org/10.5281/zenodo.25142532), informado pelo autor. A resolução pública e o escopo do depósito ainda não foram verificados. A confirmação pública precede a atualização definitiva de CITATION.cff e do badge. O identificador anterior permanece apenas como referência histórica; não se presume que o registro anterior esteja disponível.

Atualização: por solicitação do autor, o DOI informado passou a constar no badge e no CITATION.cff. Isso não comprova resolução pública nem liberação dos materiais externos.
