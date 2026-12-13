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

## Revisão das políticas — 13/12/2026

- Riot: [API Terms and Conditions](https://support-developer.riotgames.com/hc/en-us/articles/22698917218323-API-Terms-and-Conditions), [General Policies](https://support-developer.riotgames.com/hc/en-us/articles/22698591841939-General-Policies) e [League of Legends](https://developer.riotgames.com/docs/lol). Os termos permitem distribuição de aplicações que exibem informações do jogo sob condições específicas, sem transferir os direitos sobre os materiais ou autorizar sublicenciamento indiscriminado. Cada instalação deve utilizar credenciais próprias e respeitar as condições aplicáveis.
- CommunityDragon: [aviso de titularidade](https://raw.communitydragon.org/). A atribuição à Riot não comprova licença independente de redistribuição.
- OP.GG: [termos](https://op.gg/lol/policies/agreement) e [orientação de dados](https://help.op.gg/hc/en-us/articles/31091405109401-Can-I-use-OP-GG-data). Não presumir autorização de redistribuição ou uso automatizado de dados por terceiros.
- LoLalytics: [aviso da API](https://a3.lolalytics.com/). Não redistribuir dados obtidos do serviço sem autorização. A fixture sintética substituiu a captura original; isso não autoriza consultas ao serviço.
- Certificado Riot: manter fora de um depósito científico enquanto sua procedência e redistribuição não forem confirmadas. Não enfraquecer validação TLS para contornar a ausência do certificado.

A revisão documental está concluída para estas fontes, mas a liberação jurídica de todos os materiais e integrações não foi demonstrada. O pacote integral permanece candidato. O código funcional não foi modificado para ocultar ou contornar essas restrições.
