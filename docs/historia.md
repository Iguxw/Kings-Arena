# História, objetivos e escopo do Kings Arena

## Origem

O Kings Arena surgiu da experiência de Igor Santos Barros na organização do campeonato comunitário Kings Lêndeas. Na primeira edição, a ausência de uma solução tecnológica integrada dificultou a gestão de equipes, jogadores e drafts. Na segunda, o uso de plataformas gratuitas disponíveis na web ajudou a organizar etapas, mas não eliminou a fragmentação das ferramentas. Na terceira edição, a necessidade motivou a concepção de um sistema próprio, desenvolvido em colaboração com Pedro Gustavo de Sousa Beckman.

A narrativa acima é um relato dos autores sobre a motivação do projeto; não constitui um estudo comparativo controlado entre edições.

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

A edição demonstrativa original foi arquivada no Zenodo com dados sintéticos. A futura versão integral será identificada separadamente. Consulte [validação](validacao.md), [reprodução](reproducao.md), [publicação](publicacao.md) e [autoria](../AUTHORS.md).
