# Plano de validação e publicação

| Verificação | Evidência necessária |
| --- | --- |
| Escopo de publicação e avisos | GitHub Actions e revisão dos caminhos |
| Núcleo e chaveamento | Testes automatizados e demonstração |
| Arena e Overlay | Testes próprios, compilação e instalação limpa |
| Dependências | Revisão do lockfile e relatório npm audit |
| Uso real | Ensaio com dois capitães, OBS e dados fictícios |
| Segurança | Revisão de segredos, autorização, histórico e dependências |
| Publicação científica | Pacote revisado, versão imutável, manifesto e DOI |

Os testes do núcleo não substituem ensaio de ponta a ponta. Registre commit, versão Node, ambiente, resultados e limitações.

## Antes de uma release

- Confirmar a rotação da chave de criptografia exposta anteriormente, com migração segura dos dados criptografados quando aplicável.
- Revisar o histórico público e materiais de terceiros; remoção do commit atual não apaga o histórico.
- Testar instalação limpa, banco novo, draft, reconexão, troca de sala e fontes OBS.
- Capturar imagens reais com times fictícios, sem convites, credenciais ou dados pessoais.
- Confirmar autoria, licença e escopo de redistribuição.
- Criar tag e release após os testes. Criar nova versão no Zenodo sem alterar a edição demonstrativa anterior.

## Integração contínua

O workflow inclui jobs separados para o núcleo público, segurança do Overlay e instalação/testes/build/auditoria de dependências de produção do Arena. A aprovação desses jobs não comprova funcionamento ponta a ponta nem ausência de vulnerabilidades. Consulte a aba Actions para os resultados efetivos.
