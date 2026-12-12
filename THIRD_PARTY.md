# Escopo da licença e materiais de terceiros

A PolyForm Noncommercial License 1.0.0 aplica-se ao código original do Kings Lêndeas publicado por seus autores, inclusive aos testes originais. O software reúne contribuições conjuntas de Igor Santos Barros e Pedro Gustavo de Sousa Beckman.

A licença cobre o código original publicado neste repositório, inclusive a aplicação em `kings-arena` e o gateway em `kings-overlay`. Ela não concede direitos sobre marcas, imagens, dados ou outros materiais de terceiros. Consulte os termos das fontes antes de redistribuir esses materiais.

| Arquivo no núcleo arena-core | Origem identificada no código |
|---|---|
| lib/champion-snapshot.ts | Catálogo de campeões do Data Dragon 16.22.1 da Riot Games |
| lib/champion-role-snapshot.ts | Dados de posições do cliente disponíveis via [CommunityDragon 16.22](https://raw.communitydragon.org/16.22/plugins/rcp-fe-lol-champion-statistics/global/default/rcp-fe-lol-champion-statistics.js) |
| kings-arena/lib/champion-role-snapshot.ts | Snapshot de posições de campeões do CommunityDragon, patch 16.22 |
| kings-arena/tests/fixtures/client-roles-16.22.json | Fixture de teste derivada de dados e código estático de posições distribuídos pelo CommunityDragon; o teste não executa o código do fixture |
| kings-arena/tests/fixtures/lolalytics-shen-nocturne-30.json | Fixture reduzida de estatísticas públicas do confronto Shen contra Nocturne, fonte LoLalytics; usada para testar o parser sem acessar o serviço |
| kings-arena/vendor/shadcn-tailwind-4.13.0.css | CSS de terceiros; licença MIT e aviso incluídos em `kings-arena/vendor/shadcn-tailwind-4.13.0.LICENSE.md` |

O Kings Lêndeas é um projeto independente. League of Legends e as marcas associadas pertencem aos seus respectivos titulares.
