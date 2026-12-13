# História, objetivos e escopo do Kings Arena

## Origem

O Kings Arena surgiu da experiência dos desenvolvedores Igor Santos Barros e Pedro Gustavo de Sousa Beckman com o campeonato comunitário Kings Lêndeas. Na primeira edição, a organização sem uma ferramenta integrada dificultou a gestão das equipes, dos jogadores e dos drafts. Na segunda, utilizamos plataformas gratuitas disponíveis na web, mas ainda era necessário alternar entre ferramentas. Na terceira, decidimos reunir essas atividades em um sistema próprio: o Kings Arena.

Esse histórico descreve a experiência dos autores, sem pretender medir comparativamente o desempenho das três edições.

## Problema e objetivo geral

Integrar a organização de competições comunitárias de League of Legends, o gerenciamento das decisões competitivas e a produção de transmissões em uma plataforma configurável, com o objetivo de reduzir intervenções manuais e facilitar a operação.

## Objetivos específicos

- Centralizar os cadastros de equipes, jogadores e campeonatos.
- Apoiar sorteios, definição de participantes, fases, chaveamentos e resultados.
- Organizar picks, bans, regras de draft e interação dos capitães.
- Integrar fontes de navegador do OBS Studio com os dados da competição.
- Preservar o histórico das competições e permitir personalização de identidade visual.
- Documentar as regras e possibilitar a reprodução dos testes com dados fictícios.

## Escopo e limites

O software foi concebido para campeonatos comunitários. Não cria partidas pela Tournament API, não controla o cliente do jogo e não constitui ferramenta oficial da Riot. As integrações externas dependem de disponibilidade, credenciais e termos dos respectivos provedores. A distribuição independente e a operação por VPN estão em homologação; não se presume compatibilidade universal.

A avaliação de redução de esforço, tempo operacional, usabilidade e latência exige experimentos específicos. Os testes automatizados verificam comportamento nos casos executados, não resultados de desempenho do campeonato.

## Continuidade acadêmica

A edição demonstrativa original utilizava dados sintéticos ([DOI histórico](https://doi.org/10.5281/zenodo.25134081)). A versão [v1.0.0](https://doi.org/10.5281/zenodo.25142532) foi publicada no Zenodo em 13/12/2026. O registro científico mais recente é o [Kings Arena v2.0.0-beta.1](https://doi.org/10.5281/zenodo.25143618), uma edição experimental. Consulte [validação](validacao.md), [reprodução](reproducao.md), [publicação](publicacao.md) e [autoria](../AUTHORS.md).
