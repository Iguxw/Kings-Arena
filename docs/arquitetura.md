# Arquitetura e funcionamento

O Kings Lêndeas é uma plataforma web de organização e produção audiovisual para campeonatos comunitários de League of Legends. A transmissão é uma projeção dos dados operacionais da competição, e não o sistema que autoriza mudanças nesses dados.

## Visão da aplicação integral

```mermaid
flowchart LR
  O[Organização] --> A[Kings Arena]
  C[Capitães] --> A
  A <--> D[(Cloudflare D1)]
  R[Riot API e catálogo de campeões] --> A
  G[Fontes agregadas de confrontos] --> A
  L[LoL em modo observador] --> N[Conector local]
  N --> A
  A --> P[Gateway de transmissão]
  P --> OBS[OBS Studio - fontes de navegador]
```

O diagrama é conceitual e descreve os componentes da aplicação, incluindo serviços que exigem configuração própria de hospedagem. A implementação web utiliza TypeScript, React, Drizzle ORM e Cloudflare D1. Cada overlay possui configuração e finalidade próprias. O gateway separa as visualizações de transmissão do painel administrativo, com acesso restrito por links. A chave Riot permanece no servidor; a configuração da conexão do observador é temporária e não deve ser publicada.

## Ciclo da competição

Campeonatos contêm fases configuráveis: pontos corridos, grupos e eliminatórias. Séries MD1, MD3 e MD5 encerram quando uma equipe atinge a maioria das vitórias. O chaveamento pode encaminhar vencedores e perdedores para confrontos posteriores. Também é possível registrar partidas extras de desempate por decisão do organizador.

## Integridade do draft

A sala mantém as identidades dos capitães, escolha de lado, número do jogo, turno e histórico da série. O servidor valida a confirmação e a expiração do turno. O padrão é 45 segundos por ação, com uma janela de tolerância definida no código para confirmações atrasadas. A expiração consome o ban ou sorteia um pick elegível. O mecanismo evita que respostas antigas substituam uma confirmação já processada. A próxima partida da série depende de autorização da organização.

- Normal: não carrega bloqueios de jogos anteriores.
- Fearless: os picks anteriores da série ficam indisponíveis para ambas as equipes.
- Ironman: picks e bans anteriores são bloqueados.

## Leituras estatísticas

A análise de composição compara campeões por posição com taxas históricas de confrontos. Se uma posição estiver sem dados, ela não é substituída por uma taxa inventada: a média considera somente os confrontos válidos, informa a cobertura e não apresenta percentual sem nenhuma observação. A taxa agregada é descritiva, não uma probabilidade de vitória validada. Fontes agregadas e versões anteriores podem servir de contingência quando a cobertura do patch atual é insuficiente.

Durante a partida, o conector recebe dados da API local do cliente LoL em modo observador. O módulo de destaques considera medidas observáveis, como ritmo de farm, recuperação, nível e assistências. A política de exibição usa critérios de relevância, alternância quando possível e supressão de repetições. Não há inferência de métricas que a fonte não fornece.

## Validação reproduzível

Os exemplos publicados não acessam serviços externos nem exigem credenciais. A suíte de testes verifica regras de séries, classificação, desempate, progressão de fases, tempo de draft, confirmações atrasadas, bloqueios de campeões, médias parciais e seleção de cards. Para reproduzir, consulte [núcleo executável](../exemplos/arena-core/README.md).

As verificações locais são evidências de comportamento funcional em casos testados, não constituem avaliação experimental de latência, escalabilidade, segurança ou usabilidade. Uma avaliação dessas propriedades exige metodologia, dados e condições de teste próprias.
