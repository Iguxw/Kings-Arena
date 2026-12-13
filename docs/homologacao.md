# Homologação final — Kings Arena

Base previamente validada: 425fdf1f54dd4f7322c396b785bac7d057c5fed3, 355 testes automatizados aprovados. Essa evidência não se estende automaticamente a novos commits.

## Confirmação dos desenvolvedores

Em 13/12/2026, Igor confirmou na conversa de preparação do lançamento que as pendências poderiam ser encaminhadas. A confirmação é declaratória; não inclui logs individuais de rotação nem evidências detalhadas de cada caso OBS/VPN. A última execução automatizada na base 0e2ed34838c1196b6962fa408d8d0f709786dc51 foi aprovada: https://github.com/Iguxw/Kings-Arena/actions/runs/49061475508. Não se presume autorização de terceiros a partir dessa confirmação.

## Credencial anteriormente exposta

O segredo INTEGRATION_ENCRYPTION_KEY protege a chave Riot e a raiz de assinatura OBS armazenadas nas tabelas integration_secrets e overlay_access. Não substitua o segredo às cegas. A chave mestra não deve ser colocada em Git, argumentos de terminal, capturas ou logs.

Em janela de manutenção, o administrador deve identificar se a chave exposta foi exclusivamente local ou reutilizada em produção. Se exclusivamente local, descarte o ambiente de teste afetado (somente após confirmar que não contém dados necessários), gere outra chave usando o script de configuração de rede local em uma pasta sem .dev.vars e confirme que a antiga não é usada em nenhum ambiente. Se houver reutilização em produção, faça backup privado, bloqueie escritas, migre os registros criptografados ou recrie as integrações afetadas com uma nova chave mestra e revogue os segredos derivados. Revogue a chave Riot antiga no portal, configure uma nova, revogue os links OBS e gere novos. Não apague o estado do campeonato. Verifique o acesso legítimo e a rejeição dos links antigos. Registre somente data, ambiente e resultado, nunca valores das chaves. A remoção de arquivos da branch não apaga o histórico.

## Ensaio operacional (dados fictícios)

| Caso | Resultado esperado | Resultado real |
| --- | --- | --- |
| Instalação limpa e migração D1 | Build e banco novo funcionam | Pendente de execução física |
| Dois capitães e draft | Turnos, lados, bans e picks corretos | Pendente |
| Segundo jogo Fearless | Bloqueios da série respeitados | Pendente |
| OBS fonte navegador 1920 × 1080 | Placar e draft correspondem ao painel | Pendente |
| Revogação de link OBS | Link antigo rejeitado; novo funciona | Pendente |
| Pausa, reconexão e troca de partida | Sem dados de partida anterior | Pendente |

Registre commit, sistema operacional, versões Node e OBS, data, responsável e evidências sem tokens. Não marque aprovado sem observar o resultado real.

## Condição para publicação

Confirme a rotação da credencial, os direitos de terceiros ou as substituições e o ensaio físico. O pacote automatizado é apenas candidato até que as três condições sejam comprovadas.
