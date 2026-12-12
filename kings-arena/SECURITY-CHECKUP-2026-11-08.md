# Checkup de segurança · 08/11/2026

## Resultado e escopo

Revisão do código do controlador e gateway, configuração atual de acesso na hospedagem, dependências completas, artefatos de publicação, histórico Git e testes locais de autorização/concorrência. Não é uma certificação de segurança nem um teste de invasão de toda a infraestrutura da hospedagem.

O controlador permanece restrito ao proprietário: um usuário permitido, sem grupos ou visitantes externos. O gateway continua público para entregar as páginas genéricas do OBS e dos capitães; os dados dependem de assinatura por etapa/saída ou de convite válido da sala. Não foi alterada a audiência, a chave Riot, o segredo de criptografia nem o segredo principal dos overlays.

## Correções aplicadas

1. **Limites de requisição antes da leitura completa:** JSON é lido com limite real de bytes, sem confiar apenas em Content-Length; solicitações inválidas, arrays e tipos de conteúdo indevidos são rejeitados. Protege configuração Riot, controlador, recuperação, links e ações dos capitães.
2. **Proteção das salas:** uma sala inexistente não cria registros de limitação no banco; o orçamento de escrita passa a ser por sala, impedindo contorná-lo trocando a identificação do navegador. A autorização, a aprovação e a vez do capitão são verificadas antes de consultas externas de campeões. Acesso direto autenticado também exige a origem correta.
3. **Tentativas inválidas no gateway:** assinaturas formalmente válidas mas rejeitadas na origem passam a contar para o limite. Fontes já verificadas podem continuar consultando durante o bloqueio de tentativas inválidas do mesmo IP; cada consulta continua sendo autorizada na origem, inclusive após revogação. Retry-After é preservado e limitado.
4. **Chave Riot:** envio permitido exclusivamente por HTTPS para americas.api.riotgames.com e br1.api.riotgames.com, nos caminhos Riot/LoL. Redirecionamentos não são acompanhados. Atualização da chave e sincronização recebem limites adicionais.
5. **Privacidade no navegador:** respostas de API não podem ser armazenadas em cache; referrers são desativados e tipos MIME são protegidos. Painel e sala removem da tela os dados carregados quando o servidor informa perda de autorização. Falhas internas de banco não são devolvidas integralmente ao visitante.
6. **Dependências:** atualização coordenada de React, renderizador do servidor, Vinext, Vite, Cloudflare e dependências transitivas. O npm audit final, incluindo desenvolvimento, terminou com zero alertas conhecidos. Os ajustes de dependências foram validados por compilação, testes e verificação das migrações.

## Evidências

- 87 testes do sistema + 9 testes do gateway: **96 aprovados**.
- 29 verificações sem autenticação no site publicado: identidade forjada rejeitada, APIs administrativas ocultas no gateway, links adulterados negados e ausência de dados privados nas respostas observadas.
- Teste HTTP local: origens externas rejeitadas em seis APIs; limites reais de corpo; capitães sem privilégio administrativo; aprovação obrigatória; controle de vez; ação duplicada concorrente sem gravação dupla; sala revogada negada; seis feeds limitados à saída autorizada sem dados internos.
- Recuperação local: cópia/restauração, revogação individual e ida/volta do ensaio preservando a configuração real de teste.
- Conferência no navegador com a versão atualizada: painel e Operação carregam; ao encerrar a sessão em outra aba, os dados da aba já aberta desaparecem e o login passa a ser exigido.
- Compilação e tipos aprovados; verificação de migrações aprovada; treze arquivos de navegador gerados aceitos pela lista restrita de rotas do gateway.
- Nenhuma credencial encontrada pelos padrões verificados nos arquivos rastreados e nos históricos Git disponíveis: 19 commits do controlador e 5 do gateway antes desta atualização. A busca não imprime valores de possíveis credenciais.
- Varredura do pacote não encontrou os segredos locais de teste. Nenhum dado de campeonato de produção foi usado em testes de escrita.

## Limites que permanecem

- Links do OBS e das salas são convites privados: quem os receber pode acessar o conteúdo concedido. O convite da sala permite tentar ocupar uma vaga; a organização deve conferir os capitães antes de aprovar. Isso preserva o fluxo solicitado de um único link por série.
- O limite de leitura do gateway é por instância da borda. O limite de escrita por sala é persistido no banco e compartilhado pelas instâncias. Esta revisão não equivale a proteção completa contra ataques distribuídos de grande volume.
- Backups permanecem no banco privado da hospedagem, não em um provedor independente. Restaurar recupera todo o espaço daquela cópia e revoga as salas restauradas.
- A ausência de alertas no momento da auditoria não elimina a necessidade de futuras atualizações.

## Referências de correções verificadas

- [Aviso do Vite para caminhos alternativos no Windows](https://github.com/advisories/GHSA-fx2h-pf6j-xcff).
- [Aviso do ws sobre esgotamento de memória](https://github.com/advisories/GHSA-96hv-2xvq-fx4p).
- A seleção final de versões também foi confrontada com os requisitos publicados no registro npm e a auditoria do package-lock completo.
