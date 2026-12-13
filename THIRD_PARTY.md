# Escopo da licença e materiais de terceiros

A PolyForm Noncommercial License 1.0.0 aplica-se ao código original do Kings Lêndeas publicado por seus autores, inclusive aos testes originais. O software reúne contribuições conjuntas de Igor Santos Barros e Pedro Gustavo de Sousa Beckman.

A licença não abrange componentes não publicados, marcas, imagens, dados ou outros materiais de terceiros. A revisão dos materiais adicionais dos aplicativos é necessária antes de uma redistribuição integral. A divulgação do código não concede direitos sobre esses elementos. Consulte os termos das fontes antes de redistribuir o material.

| Arquivo no núcleo arena-core | Origem identificada no código |
|---|---|
| lib/champion-snapshot.ts | Catálogo de campeões do Data Dragon 16.22.1 da Riot Games |
| lib/champion-role-snapshot.ts | Dados de posições do cliente disponíveis via [CommunityDragon 16.22](https://raw.communitydragon.org/16.22/plugins/rcp-fe-lol-champion-statistics/global/default/rcp-fe-lol-champion-statistics.js) |

O Kings Lêndeas é um projeto independente. League of Legends e as marcas associadas pertencem aos seus respectivos titulares.

## Inventário preliminar dos aplicativos

| Material | Origem identificada | Ação antes do depósito integral |
| --- | --- | --- |
| Catálogos de campeões e orientações de composição | Riot Data Dragon | Confirmar permissões de redistribuição ou substituir por dados sintéticos |
| Dados de posições e fixture de cliente | CommunityDragon | Conferir termos e atribuição |
| Teste historical-matchups.test.mjs | Resposta sintética construída localmente, sem amostra copiada | Preservar identificação como sintética |
| riot-root.cer | Certificado público Riot, conforme README do conector | Conferir procedência e condições |
| scripts/vite/sites-vite-plugin.ts | OpenAI, licença MIT incluída | Preservar licença adjacente |
| vendor/shadcn-tailwind-4.13.0.css | shadcn, licença MIT incluída | Preservar licença adjacente |
| Dependências npm | Licenças individuais | Revisar inventário do lockfile antes de redistribuir dependências |

Este inventário não comprova autorização para redistribuição. Não inclua materiais sem autorização confirmada no pacote científico integral.

## Revisão de redistribuição

A política [Legal Jibber Jabber](https://www.riotgames.com/pt-br/juridico) e as [políticas de desenvolvedores](https://developer.riotgames.com/policies/general) da Riot não equivalem a uma licença irrestrita de redistribuição de dados. O [CommunityDragon](https://explore.communitydragon.org/lol/) identifica os materiais como pertencentes à Riot. A [API LoLalytics](https://a3.lolalytics.com/) informa restrição de uso de seus dados. A fixture copiada foi removida da versão corrente e substituída por dados sintéticos nos testes. Isso não remove cópias do histórico nem autoriza a integração em produção. Outros catálogos, textos, fontes e serviços ainda exigem análise específica. Não publicar pacote integral antes de autorização ou substituição validada.
