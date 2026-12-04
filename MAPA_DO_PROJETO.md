# Obra Manager / CrewNelo — mapa de continuidade

Auditoria base em 16/10/2026; atualização Estimates em 17/10/2026, America/New_York. Responsável pelo produto: Tiago Elias.

## Comece aqui, em qualquer chat novo

1. Leia este mapa inteiro. Consulte a versão mais recente em `tiagoIA/obra-manager`, branch `main`, arquivo `MAPA_DO_PROJETO.md`. Se GitHub estiver inacessível, use a cópia entregue pelo usuário.
2. Não confunda a branch padrão com a versão em produção. `main` estava atrasada nesta auditoria. O HTML ao vivo corresponde exatamente a `feature/purchase-suggestions-2026-10-16`, commit `9534a413b3f08fe9e64701da1464feb3cbb7002b`; diversos módulos preservados em Hosting vêm de outras branches.
3. Abra `/app.html` para o sistema. A raiz `/` é a apresentação pública CrewNelo. Obra Manager e CrewNelo são nomes presentes na mesma aplicação.
4. Confirme separadamente: GitHub, login do aplicativo, console Firebase, leitura do Firestore, Storage e permissões de publicação. Uma conexão não comprova todas as outras.
5. Antes de editar, compare o arquivo atual de produção, a branch e os hashes. Preserve assets fora do escopo. Consulte o inventário de arquivos ao final.
6. Retome o pedido atual do usuário; não refaça módulos concluídos só porque um resumo antigo os descreve como proposta.

Este documento transfere instruções e evidências, não transfere sessão, senha ou permissões. Acesso pode expirar. Não alegue acesso sem verificar. Não prometa memória automática entre chats.

## Endereços e ambientes

| Destino | Identificação / caminho | Situação nesta auditoria |
|---|---|---|
| Repositório | https://github.com/tiagoIA/obra-manager | Público; leitura e permissões push/admin retornadas pela conexão |
| Página pública | https://obra-manager-4ecc7.web.app/ | CrewNelo; HTTP 200 e interface observada |
| Sistema | https://obra-manager-4ecc7.web.app/app.html | Login concluído; obras e dados reais carregados |
| Firebase produção | https://console.firebase.google.com/project/obra-manager-4ecc7/overview | Console autenticado; projeto `obra-manager`; plano Blaze observado |
| Firestore produção | Produto Firestore no console de produção | Banco `(default)`, região `nam5`; coleções e documento existentes lidos |
| Storage produção | `obra-manager-4ecc7.firebasestorage.app` | Bucket configurado no código; upload/gravação não testados nesta auditoria |
| Firebase teste | Projeto `obra-manager-teste`, nome “Obra Manager Teste” | Console acessível; Spark; Firestore mostra “Criar banco de dados”; Auth mostra “Vamos começar” |
| Piloto empresas | Branch `feature/company-registration-2026-10-16`, pasta `pilot/` | Código e documentação inspecionados; PR #3 aberto; não tratar como implantação pronta |

## Como obter e conferir os acessos

### GitHub

Usar primeiro a conexão GitHub disponível no chat. Operações verificadas: `get_repo` com `repository_full_name: tiagoIA/obra-manager`; `fetch` para árvores, branches e PRs; `fetch_file` para arquivos. A consulta direta pelo nome encontrou o repositório. Uma lista vazia não prova ausência de acesso.

Para checkout local de leitura, `git clone https://github.com/tiagoIA/obra-manager.git` funcionou sem credenciais por ser público. Isso não fornece autenticação de escrita ao terminal. Para gravação, usar a conexão autenticada ou uma configuração git já autorizada. Não extrair credenciais do navegador.

`fetch_file` retorna conteúdo e blob SHA. `update_file` exige o SHA atual; `create_file` só serve para caminho inexistente. Em múltiplas alterações, preservar o pai/HEAD e evitar sobrescrever trabalho concorrente. Conferir a árvore inteira e quaisquer `AGENTS.md` antes da edição.

### Sistema

Na página pública, “Log in” abre `/app.html`. O formulário oferece Email, Password e Enter. O aplicativo usa Firebase Auth `signInWithEmailAndPassword`; o login do Google no console é separado. Um erro “Invalid email or password” foi resolvido por nova tentativa solicitada pelo usuário; não foi necessário recriar conta nem alterar permissões.

Se a sessão não estiver disponível no novo chat, usar o fluxo seguro de autenticação oferecido pelo navegador. Não pedir senhas/códigos em mensagens, não copiá-los para Markdown, Issues, commits ou capturas. Após entrar, verificar perfil e obras carregados; envio do formulário sozinho não confirma sucesso.

### Firebase

Abrir o console do projeto exato. O acesso foi recuperado pelo fluxo seguro de login Google da conta do proprietário; em seguida o console exibiu o projeto e o Firestore. Usar o seletor de projetos para alternar entre produção e “Obra Manager Teste”. Não fazer alterações de cobrança para apenas investigar.

Credenciais de automação são referenciadas pelo nome do secret GitHub `FIREBASE_SERVICE_ACCOUNT`. Os workflows injetam seu valor como `FIREBASE_SA`; não imprimir o valor nem criar cópias em arquivos entregáveis. Os scripts conferem `project_id`. O fato de o secret ser referenciado no YAML não prova que o próximo chat possa lê-lo ou usá-lo localmente.

## Arquitetura e mapa de dados

Frontend vanilla HTML/CSS/JavaScript, PWA, Firebase Web SDK 10.12.0. `app.html` contém grande parte da interface, listeners, autenticação e funções globais. As funcionalidades recentes também usam módulos ES externos. Há service worker e persistência local/IndexedDB; preservar filas de mídia e trabalho não sincronizado.

O código referencia `claudeProxy` na região `us-central1`, projeto de produção, para recursos assistidos. Sua presença no cliente não comprova disponibilidade, autorização, custo nem versão atual do backend. Não trocar o provedor nem criar nova chave de IA como parte da retomada.

Coleções vistas no Firestore de produção:

| Coleção | Papel no código / observação |
|---|---|
| projects | Obras; nome/endereço e campos associados |
| rooms | Unidades/ambientes, vinculados por `projectId` |
| tasks | Tarefas com `projectId`, `roomId`, conclusão, fotos e subtarefas |
| roomNotes | Notas e evidências por ambiente |
| materials | Biblioteca central e registros legados de tarefas/materiais |
| productDB | Base legada de produtos; não presumir equivalência com `materials` |
| shoppingLists | Cabeçalhos/listas e modelos conforme código atual |
| shoppingItems | Itens vinculados à lista e ao material |
| invoices | Cabeçalho de compras/notas, status e anexos |
| invoiceItems | Linhas de compra e vínculo de material |
| jobs | Trabalhos/jobs e acompanhamento |
| clockEntries | Entradas de horas, clock-in/out e pausas |
| reminders | Lembretes |
| users | Perfis; não publicar dados de pessoas |
| userLocations | Localização; não copiar histórico de localização para documentação pública |
| automationBackups | Backups de operações específicas |
| maintenanceOperations | Controle de operações/manutenção e idempotência |

Relação central: `projects` → `rooms.projectId` → `tasks.roomId/projectId`. Nem todos os campos são subcoleções; várias consultas da aplicação usam coleções globais. O piloto multiempresa usa outro modelo. Não instalar as regras do piloto em produção: a documentação alerta que elas negam as coleções legadas.

Um documento de backup existente foi aberto no console, mostrando tarefas e subtarefas com IDs preservados, `done`, `doneAt`, `photos`, `sortOrder`, `createdAt` e `updatedAt`. Isso comprova leitura do banco, não uma restauração integral testada. Não tratar um backup de duas tarefas como backup total do projeto.

## Onde editar cada função

| Área | Arquivos / pontos de entrada |
|---|---|
| Login, Home, obras, unidades, tarefas, Planning, Timeline, horas, navegação | `public/app.html`; localizar handlers antes de editar |
| Página pública CrewNelo | `public/index.html`, `crewnelo.js`, `crewnelo.css`, marca SVG |
| PWA/mobile | `sw.js`, `manifest.json`, `mobile-layout.css`; conferir cache e versões |
| Catálogo e identidade de produtos | `central-catalog-v1.js`, `product-library.js`, `product-search.js`, `product-enrichment.js`, `material-attributes.js` |
| Categorias/filtros e seleção de compras | `shopping-catalog.js`, `shopping-picker-core.js` |
| Compras e Lista Guiada | `shopping-view-v3.js`, `guided-shopping-v2.js`, integração em `app.html` |
| Sugestões de acessórios | `purchase-suggestions.js`, `purchase-suggestions-ui.js` |
| Nota fiscal e custos | `purchasing-core.js`, `invoice-store.js`, `receipt-review.js`, `costs-dashboard.js` |
| Fotos/notas e fila de mídia | `field-media.js`, `note-photos.js` e integração no HTML |
| Resumo de obra e retornos | `project-brief.js`, `unit-followup.js`, `unit-report-language.js`, `unit-report-structure.js` |
| Fotos por Unidade 2.0 e PDF direto | `photo-report.js`, `photo-report-pdf.js`, `photo-report-cover.js`, `report-photo-order.js`, `work-progress.js`, `vendor/pdf-lib.esm.min.js` |
| Empresas/cadastro/convites | Branch do piloto; `pilot/site/`, `pilot/functions/`, regras e testes em `pilot/`; `public/company-scope.js` como base de integração |
| Importação de catálogo | `catalog-expansion/`, `scripts/import_catalog_expansion.py`, `import_box_catalog.py`; scripts com gravação, não simples auditorias |

Handlers úteis em `app.html`: `doLogin`, `openHomePage`, `switchProject`, `openRoom`, `saveTaskEdit`, `toggleTask`, `toggleSubtask`, `renderPlanningPage`, `saveDailyAssignments`, `completeDailyTask`, `openSiteSchedule`, `saveSiteSchedule`, `toggleClockInOut`, `confirmClockIn`, `toggleBreak`, `openChangeJob`, `exportTimesheetCSV`, `generateReport`, `generateShopPDF`, `saveRoomNote`, `saveQuickCapture`.

Localização prática: `rg -n 'nomeDoHandler|nomeDoModulo' public/app.html public/`. Evitar reescrever o HTML inteiro para uma alteração localizada. Conferir imports e dependências, não apenas o arquivo modificado.

## Produção versus branches

| Referência | Uso correto |
|---|---|
| `main` em `168c0143e986ce0c1fa4394eb4c87a77329aa6c5` antes deste mapa | Histórico antigo; não publicar seus assets como se fossem a versão atual |
| `feature/purchase-suggestions-2026-10-16` em `9534a413b3f08fe9e64701da1464feb3cbb7002b` | HTML de produção e módulos recentes de catálogo/compras; melhor ponto inicial para essas áreas |
| `work/catalog-expansion-2026-10-16` em `7948b58998a978b7846b64628373d7cf612292a9` | Manifestos de importação, expansão e filtros; predecessor das sugestões |
| `feature/company-registration-2026-10-16` em `95d3b7174ab03c562b05247b950c127b26fce72a` | Cadastro/convites isolados; PR #3 aberto para `feature/company-isolation-pilot-2026-10-13` |
| `feature/unit-followup-2026-10-09` em `0d50496e3a72f8af08dfdd685745628ddd06dfed` | Código de retornos/brief e auditorias de compras; não representa sozinho toda a produção atual |
| `ops/melrose-progress-2026-10-16` em `123e11e36c6593f13630cef84ea3cb537f7fed40` | Scripts operacionais de atualização/anexos; não executar de novo só para conhecer o sistema |
| `fix/compact-photo-pdf-2026-10-15` | Correções do exportador compacto e paginação |
| `feature/compact-home-selection-2026-10-15` / `fix/pdf-export-followup-2026-10-15` | Referências para service worker e seleção compacta |

O Hosting contém uma composição de arquivos preservados em publicações sucessivas. A branch de sugestões não contém todos os módulos preservados com os mesmos bytes. O inventário abaixo identifica correspondências exatas. Antes de consolidar branches, comparar cada arquivo ao vivo; não usar merge indiscriminado.

## Editar, testar e publicar com segurança

1. Atualizar leitura de HEAD/árvore e dos assets de produção. Guardar hash SHA-256 dos bytes originais e versão/release do Hosting, se a alteração envolver publicação.
2. Criar branch de trabalho apropriada sem descartar os módulos preservados em Hosting. Não colocar produção antiga de `main` por cima da atual.
3. Fazer patch localizado. Para alterações de dados, primeiro ler os documentos alvo, preservar IDs/relações e preparar operação idempotente com backup dos campos afetados.
4. Executar testes pertinentes à área, não todos os scripts operacionais. Teste local não é prova de escrita online nem de publicação.
5. Ler o workflow antes do push: várias branches publicam ou gravam no banco automaticamente ao alterar caminhos específicos. Um commit pode produzir efeitos externos.
6. Publicar somente o escopo autorizado. Os scripts recentes clonam a versão atual do Hosting, substituem um conjunto explícito de arquivos, validam preview e depois live; preservam outros assets e interrompem se o baseline mudou. Não remover essas proteções.
7. Conferir conclusão do workflow, resultado/artifact e os bytes live. Verificar também a tela pertinente. Registrar commit, run, release, dados alterados e limitações no mapa.

Fluxo concreto recente: `.github/workflows/purchase_suggestions.yml` é acionado por push na branch `feature/purchase-suggestions-2026-10-16` quando mudam `public/**`, testes `suggestions*`, manifesto ou o próprio workflow. Roda testes Node/browser e `scripts/publish_suggestions.py`. Usa `scripts/suggestion-publication.json`, com hashes esperados de origem e baseline. O script verifica `app.html` e módulos, clona a versão live, publica preview, verifica, publica live e pode restaurar a versão anterior se a verificação falhar. Concurrency usa `obra-manager-hosting-publication`.

Outros fluxos: `catalog_expansion.yml`, `box_catalog.yml`, `product_library.yml`, `compact_pdf.yml`, `photo_unit_progress.yml`, `partial_progress.yml`, `company_pilot.yml`, `melrose_progress.yml`; localizar na branch correspondente. Alguns importam dados ou executam manutenção. Não disparar todos para “testar acesso”.

O `publish_ui.py` da `main` é antigo, compara a raiz com backup de 09/10 e substitui `/index.html`; não é o método adequado para atualizar o atual `/app.html`. Seu bloqueio por baseline não deve ser contornado para forçar publicação.

### Testes existentes para orientar a retomada

- Catálogo/variantes: `tests/product-core.mjs`, `tests/attributes-core.cjs`, `tests/box-variants.mjs`, testes browser de biblioteca/boxes/catalog.
- Sugestões: `tests/suggestions-core.mjs`, `tests/suggestions-browser.cjs`.
- Relatórios: `scripts/check-direct-photo-pdf.cjs`, `check-photo-pdf-node.cjs`, `check-photo-pdf-layout.py`, `check-compact.cjs`, `check-unit-progress.cjs` nas branches de relatório.
- Planejamento e retornos: `check-schedule.cjs`, `check-schedule-layout.cjs`, `check-unit-followup.cjs`, `check-unit-followup-ui.cjs` na branch de follow-up.
- Piloto: `pilot/test-registration.mjs`, `test-invitations.mjs`, `test-isolation.mjs`, `test-consumption.mjs` e `scripts/check-company-signup.cjs`. Usar emuladores conforme README; não apontar scripts de fixtures a produção.

Nesta auditoria documental não foram reexecutadas suítes de produto nem realizados uploads, clocks, convites, compras, novas tarefas ou mudanças de regras. A validação realizada foi leitura do código, comparação de bytes e navegação autenticada.

## Funcionalidades e resultados observados

| Área | Evidência atual | O que não concluir automaticamente |
|---|---|---|
| Home e obras | Perfil autenticado e seletor de obras carregados | Sessão permanente entre chats |
| Biblioteca | UI: 3.339 produtos ativos; 3.208 Electrical, 121 Fire alarm, 10 Other; categorias e renderização inicial de 24 cards | Que todos os metadados ou fotos estão corretos |
| Compras | Tela com busca, filtros por obra/unidade/loja/status, 4 listas e indicação de PDF | Compra/pagamento automático ou teste de todas as listas |
| Planning | Manager e My Schedule abriram; dia 16/10 sem tarefas/obra atribuídas ao perfil observado | Que o módulo não existe por estar vazio; nem que todas as operações de gravação foram testadas |
| Relatórios | Opções Fotos por Unidade 2.0, Gerar PDF, CSV, WhatsApp e formatos Resumido/Completo presentes | Compartilhamento no iPhone e exportação real testados nesta auditoria |
| Clock/time | Código e coleção `clockEntries` presentes; entrada My Time na Home | Recurso ainda por criar só porque há pedido antigo; nem validação de clock-in real nesta auditoria |
| Multiempresa | Piloto e PR aberto, testes anteriores documentados | Produção já isolada por empresa |

### Catálogo e sugestões: atualização que supera os resumos antigos

`catalog-expansion/completion.json` documenta importação em 16/10: 2.792 novos produtos, piloto de 50 e lote posterior de 2.742; 3.000 produtos identificados por fabricante/modelo, 3.288 registros ativos naquele momento, sem alteração/exclusão de registros existentes. Workflows registrados: 38904694520 e 38904929658. Os totais desse manifesto são históricos e não substituem os 3.339 exibidos agora após expansões posteriores.

Preferência de fornecedores recuperada e documentada: Electric Supply Center (ESC) e Granite City Electric. Não confundir ESC com City Electric Supply. Códigos de loja, modelos e embalagem só por fonte exata. Fotos são referências HTTPS de fornecedores; fotos de referência não comprovam variante. Preços não registrados não são zero.

Os escopos antigos “Escopo-Biblioteca-Produtos.txt”, “Escopo-Sugestoes-de-Compra.txt” e “Lista_Guiada_Plano_Para_Aprovacao.md” eram propostas nas datas em que foram escritos. Hoje há código publicado de busca/filtros, Guided Shopping v2 e sugestões determinísticas de acessórios. Não recomeçar essas funcionalidades do zero. Comparar cada critério da proposta com a implementação antes de dizer que está totalmente concluído.

### Multiempresa: situação exata

Código para CFC Electric e PNV Electric em ambiente isolado, cadastro via callable transacional, convites vinculados a e-mail verificado, token com hash e expiração, aceitação idempotente e revogação. Não envia e-mail de convite automaticamente. README documenta testes anteriores: 23 de cadastro, 33 de convites, 28 de isolamento, 35 browser e 7 cenários de consumo; não reexecutados nesta auditoria.

`pilot/CONSUMPTION.md` já identifica `obra-manager-teste`. Guards antigos aceitam prefixo `obra-company-staging*`; precisam ser ajustados explicitamente para o novo teste sem permitir produção. Firestore e Auth de teste ainda não inicializados, como confirmado no console. Publicação de Functions, permissões e faturamento continuam pré-requisitos separados; não habilitados aqui.

Bloqueios documentados de release: integrar todas as queries/listeners/filas ao escopo de empresa; entrega privada de mídia; permissões operacionais internas; onboarding completo e testes hospedados. Nunca usar regras do piloto em produção nem presumir que testes de emulador comprovam isolamento comercial completo.

## Pendências e sinais encontrados nesta auditoria

1. Consolidar a origem de produção: `main` está atrasada e há módulos servidos por Hosting preservados de branches diferentes. Esta auditoria documenta a composição, mas não faz merge/publicação do produto.
2. Qualidade de atributos: a biblioteca exibiu títulos CANTEX “.5 in.” e “.75 in.” com atributos “5 in.” e “75 in.”; cabos 4/0 também exibiram configuração suspeita “0/4”. Registrar como defeito observado e investigar parser/fonte antes de corrigir. Nenhum cadastro alterado aqui.
3. Indicadores de progresso da obra selecionada mostraram 100% com 20/21 concluídas e uma pendência. Pode envolver subtarefas/arredondamento/regra de agregação; verificar `work-progress.js` e tarefa pendente, sem marcar trabalho físico como concluído por inferência.
4. My Schedule vazio em 16/10 não confirma falha: Manager também não mostrou atribuições naquele dia. Validar atribuição persistida se a próxima tarefa for atualizar agenda.
5. Piloto de empresas ainda requer configuração e publicação isoladas; não é um sistema comercial hospedado pronto.
6. Regras atuais completas de Firestore/Storage, IAM efetivo de deploy, backup/restore integral, backend completo e todos os critérios históricos não foram auditados exaustivamente. Se a próxima tarefa depender deles, inspecionar os recursos pertinentes. Acesso de leitura ao console não é prova de qualquer permissão de escrita.

## Como manter a continuidade

Ao terminar uma etapa, registrar: data/fuso; pedido; código/branch/commit; dados tocados (IDs apenas em cópia privada quando necessário); testes executados e resultado; publicação/run/release; pendências; próximo passo. Distinguir pedido, implementação, teste local, persistência online e implantação. Atualizar o mapa principal e a cópia de passagem quando mudar um caminho ou decisão.

O repositório é público. Manter aqui apenas documentação técnica apropriada; detalhes operacionais privados, credenciais e anexos de clientes não pertencem a este arquivo público. A cópia entregue ao usuário pode acrescentar contexto operacional sem publicá-lo no GitHub. Novos registros devem preservar esse limite.

Mensagem de retomada: “Continue o Obra Manager/CrewNelo pelo MAPA_DO_PROJETO.md de tiagoIA/obra-manager, main. Confirme a versão mais recente e os acessos. Não use main como baseline dos assets sem comparar com produção. Preserve dados e módulos existentes e retome o pedido pendente.”

Se GitHub estiver indisponível, anexar a cópia Markdown. Se também faltar acesso ao sistema, usar a cópia para preparar o trabalho e identificar a dependência concreta; não pedir que Tiago reconte o projeto inteiro. Senhas e sessões continuam sendo tratadas pelos fluxos seguros.

## Inventário verificável de assets

Os hashes e referências abaixo são um retrato de 16/10/2026, não uma autorização para restaurá-los sobre alterações futuras. Cada correspondência foi comparada byte a byte por SHA-256 com o Git, além do código HTML em produção. Revalidar antes de publicar.

| Asset | SHA-256 | Uma branch com os mesmos bytes |
|---|---|---|
| `app.html` | `825b1f89c37399054e4fb9884882a749e4a4fb57a08d99dd20b10aa6c2f81aae` | `feature/purchase-suggestions-2026-10-16` |
| `central-catalog-v1.js` | `81a1160588174850b85f0121e3b13bbe8d56865a6a239be7c6a84baba375272b` | `feature/purchase-suggestions-2026-10-16` |
| `costs-dashboard.js` | `e2c50bef074b388056332987f44e48930eefa62fbc385fe4a9d92cf4ad2112df` | `feature/purchase-suggestions-2026-10-16` |
| `crewnelo.css` | `6a08751e436663da2f4c83f5611d16c91cfc639f2c3c41b237c7788ec7c7010d` | `feature/compact-home-selection-2026-10-15` |
| `crewnelo.js` | `07f7ae921cb1372282f8defd9bb8412d023190f590b9d604885a63a03d300bb4` | `feature/compact-home-selection-2026-10-15` |
| `field-media.js` | `ad902cefc2b616d591529445493929f6d364db078076090d1bc46ae64376f4e9` | `feature/unit-followup-2026-10-09` |
| `guided-shopping-v2.js` | `d8cf494ff05b2909dc5846ec5bd80e24c9a266b01dcb014e3292b4350fd391c4` | `feature/purchase-suggestions-2026-10-16` |
| `invoice-store.js` | `fd30bb81fd0773751f26c18ad04714ed32d9c97e314a0a7fa8cefeb94a5d3bb9` | `feature/purchase-suggestions-2026-10-16` |
| `material-attributes.js` | `ab203d4f3a0a95e5d66684ed4e4e4bc9327211500159d14e5cc0ab572b2b2636` | `feature/purchase-suggestions-2026-10-16` |
| `mobile-layout.css` | `7dee8296f8449bbbbde567e3ab817bae238c264808a834927420f51b3a1bfbfd` | `feature/unit-followup-2026-10-09` |
| `note-photos.js` | `9bedda9c12ce9e2d251f5759055311b1cc06bdf4221dc062ad5f1b51c77e9db8` | `feature/unit-followup-2026-10-09` |
| `photo-report-cover.js` | `2cebf159c87986262ba678b477307b83e33f88bce6b7d3df1ed4a08de39221d8` | `feature/purchase-suggestions-2026-10-16` |
| `photo-report-pdf.js` | `8c53667d36b5c8be87cdf1f8688eb01c96e9b7dd67bf434e03c9e75a2efef1e8` | `feature/purchase-suggestions-2026-10-16` |
| `photo-report.js` | `d952f9d57fa9ac5d6351ce1d6af143372cbea93e9d721299c0a1c29bb15e28d8` | `feature/purchase-suggestions-2026-10-16` |
| `product-enrichment.js` | `2c37998a1f63c3b787c696b3403762a854aa4f6151271d458c04deb3ab0ae04b` | `feature/purchase-suggestions-2026-10-16` |
| `product-library.js` | `a1783f09c884dab8a90581f478f2f873ecc78e4d9a96b52385768201e8fd49b4` | `feature/purchase-suggestions-2026-10-16` |
| `product-search.js` | `b366478d7fe97637dc2cadb9f6eedecb8a19c2590f2919f28ff88cef2282d837` | `feature/purchase-suggestions-2026-10-16` |
| `project-brief.js` | `fa1e021cbca78e2725607de9e39dd7e3f03c00164518afba0634c1e6980aa2bd` | `feature/unit-followup-2026-10-09` |
| `purchase-suggestions-ui.js` | `9de9b29cdf8d3bfc195e7ee8fe874bd80e900ee268d0e8d7347869c6b5dc2cef` | `feature/purchase-suggestions-2026-10-16` |
| `purchase-suggestions.js` | `04666e9855bbfda5893bdd6b449e2645893414f8f4e8d03ac53bbba582f9b654` | `feature/purchase-suggestions-2026-10-16` |
| `purchasing-core.js` | `e5274d321c802715b41b24ba5f1785a358c1b0f306f5d89030d0381660a8d340` | `feature/purchase-suggestions-2026-10-16` |
| `receipt-review.js` | `3dad8accce1c63fed20f3ce91ce0c04dd4e3088161a680c3111870c4380ca216` | `feature/purchase-suggestions-2026-10-16` |
| `report-photo-order.js` | `75594d9f8b6df66ed7b5f42e9268a5d8115394a36ec308a034b9ae2a72fcfc3b` | `feature/purchase-suggestions-2026-10-16` |
| `shopping-catalog.js` | `e1f38ca5bfe37deb97b7035df702c7224e7b0d54c1957588f674db8214d710b1` | `feature/purchase-suggestions-2026-10-16` |
| `shopping-picker-core.js` | `b08bef3eae2b75b4debc44255b7e495e960d0a06b075281aafa6275650327019` | `feature/purchase-suggestions-2026-10-16` |
| `shopping-view-v3.js` | `53d93cdbdd6210b31708be8307729372168e9b2fa05f55b4bd878c3f8719e6cd` | `feature/purchase-suggestions-2026-10-16` |
| `sw.js` | `99ae77f8286049ab22387180b0f1ea0c092113791c6271da70f9f7cb8b19d55c` | `feature/compact-home-selection-2026-10-15` |
| `unit-followup.js` | `c69ba1d5c1c0ad949bcd2d247155165a659180a502e046912d85590f7eac36c7` | `feature/unit-followup-2026-10-09` |
| `unit-report-language.js` | `231a89c5ef9be4ea88e5853f505f77cc5def87757cbc6614d9cf5e0ba9278922` | `feature/unit-followup-2026-10-09` |
| `unit-report-structure.js` | `b07fea52af306207e64b4013cb7fe66ee2c30a8e1b7ddefba1ffcdec8b5493a2` | `feature/compact-home-selection-2026-10-15` |
| `work-progress.js` | `5b1be71bf2fe24d6c97bb96f64b40dad5ed1a382bc46a1832be7bd2ebfe3e189` | `feature/purchase-suggestions-2026-10-16` |

## Índice de branches disponíveis na auditoria

- `origin` — `168c0143e986ce0c1fa4394eb4c87a77329aa6c5`
- `backup/antes-biblioteca-central-2026-10-08` — `01437c6112bc078955313349a01fdcb0dff3ad43`
- `backup/antes-cadastro-central-2026-10-08` — `01437c6112bc078955313349a01fdcb0dff3ad43`
- `backup/antes-classificacao-listas-2026-10-08` — `c7c12d46ac6f2c2eb80e37d7126cd5ce5e834057`
- `backup/antes-layout-mobile-2026-10-10` — `4848b8a00f4abd4cf5ed7168216fb09028307d14`
- `backup/antes-lista-guiada-2026-10-08` — `e254ab89459f2454a82933cfc3ccabde0e44f47b`
- `backup/antes-restaurar-pdf-compras-2026-10-10` — `b6f1c67f3cc2e69b3684a10457c039505c005e0c`
- `backup/before-photo-report-2026-10-13` — `5831d76950c900506280302e1e6f199606321dcc`
- `backup/before-summary-format-2026-10-13` — `5e49fc534238fc4d28138fa1ef46265fabb2ac50`
- `backup/copia-1.0-2026-10-08` — `e254ab89459f2454a82933cfc3ccabde0e44f47b`
- `backup/lista-guiada-v1-antes-interface-2026-10-08` — `6aded5f7ff0499355720080c7c0c3cdfa2b2e13e`
- `backup/lista-guiada-v2-antes-classificacao-2026-10-08` — `c7c12d46ac6f2c2eb80e37d7126cd5ce5e834057`
- `backup/live-before-multiempresa-2026-10-15` — `ad00eb62d647541b535ef87d76ec09afeca36061`
- `backup/photo-report-2.0-before-client-refinement-2026-10-13` — `c4efacb8d631a4123f3c1419e583ad488daadc8c`
- `backup/verificacao-2026-10-08` — `3b8dfeaa254e5e50400bfe952007fb147688f989`
- `feature/compact-home-selection-2026-10-15` — `1f513e5bd63cc56bf53261633ea325fe61de0dfc`
- `feature/company-isolation-pilot-2026-10-13` — `78c276a8a9a08c886bf1bb25af871c42f08b6de8`
- `feature/company-registration-2026-10-16` — `95d3b7174ab03c562b05247b950c127b26fce72a`
- `feature/crewnelo-public-page-2026-10-13` — `5831d76950c900506280302e1e6f199606321dcc`
- `feature/daily-schedule-2026-10-09` — `331c74975fef80304c06042226f2be37973b67fb`
- `feature/lista-guiada-v1` — `9a343f4add00421ea8af9f9a7e554128d3bfbeeb`
- `feature/material-lists-2026-10-09` — `759ff8bb2fd0fac6ffc9c171d08c030ed74c179c`
- `feature/optional-work-types-2026-10-15` — `c582df9e6b7a3a32a20f6e7d4b09da6866d18b2a`
- `feature/photo-cover-2026-10-15` — `4985026315bd3532b91fabf163d8352c39b311fd`
- `feature/photo-unit-progress-2026-10-15` — `abb71f24d2987269752ce6441480458df93d0845`
- `feature/product-dimensions-2026-10-16` — `fbbd33b5a04bd65915ae551f77b031eed78fdb66`
- `feature/product-library-2026-10-16` — `fbbd33b5a04bd65915ae551f77b031eed78fdb66`
- `feature/project-facade-2026-10-15` — `1cf1168861e33567eae8c3b7ea28a9d6ed7be3ea`
- `feature/project-facade-followup-2026-10-15` — `f4aa3c37be323505de9e1504d9cf98d3b1d55957`
- `feature/purchase-suggestions-2026-10-16` — `9534a413b3f08fe9e64701da1464feb3cbb7002b`
- `feature/purchasing-costs-2026-10-09` — `071c312c859cbd208b4d856763c938209b83e6fd`
- `feature/shopping-catalog-2026-10-15` — `62b252777384058c0abfe9fa3bb568f83e75a7dd`
- `feature/shopping-simplification-2026-10-15` — `0b71e74a02d353f7b16557d9717ba76f983c3916`
- `feature/unit-followup-2026-10-09` — `0d50496e3a72f8af08dfdd685745628ddd06dfed`
- `fix/arlington-project-name-2026-10-08` — `567d8123bb17f04bbec97b5ac265e7f3e1ca8390`
- `fix/arlington-report-layout-2026-10-15` — `8b0b7e72e0cc63e7dd4eefb080a4408eb52fec30`
- `fix/compact-photo-pdf-2026-10-15` — `4f62cdb9e5a39bf5cf1dc55946d13d2d8624c722`
- `fix/compact-unit-details-2026-10-12` — `3a983af7dfb20f5834d2b6e971b10518294f98c9`
- `fix/direct-photo-pdf-2026-10-15` — `198454cc73b7ab985e4151b3543c42d71b42cbe9`
- `fix/home-photo-zoom-2026-10-09` — `3912bf318d23f1cbcdab65f012ee1b99fbd9fff8`
- `fix/pdf-export-followup-2026-10-15` — `e0d6ad4bed554799ca80fe4ee4fa2a66272f36b6`
- `fix/photo-report-2026-10-13` — `bb00d2254e839f74452d294ca524604ab99aff2e`
- `fix/report-pdf-names-2026-10-15` — `4c4004fdd493258017b82489031076b60badf432`
- `fix/subtask-progress-2026-10-15` — `8dedd75d2b6bd8a1d6bf88f138395826c1f7b7ab`
- `main` — `168c0143e986ce0c1fa4394eb4c87a77329aa6c5`
- `ops/melrose-progress-2026-10-16` — `123e11e36c6593f13630cef84ea3cb537f7fed40`
- `review/materials-2026-10-08` — `2c82ee30b851c7dd5e77f45dde92e6c565b68e72`
- `setup/firebase-access-check-2026-10-08` — `a7e09ea665b2ce684d361d23884ddf32d8b90059`
- `setup/hosting-preview-test-2026-10-08` — `8836f9b68ca97973fa40eeb88428c8177fa325ca`
- `task/arlington-condensers-2026-10-13` — `efc819ab11a3ad54bd7b5ca0f5c3bdbcf7afc2a1`
- `task/basement-2026-10-15` — `d9b4776161a50db318143203f68c34812991cb3e`
- `task/basement-details-2026-10-15` — `5f4eae9ec9c0ecfaa28ee817063bed7780403e63`
- `task/fire-alarm-guided-20261014` — `b3564612862d04e8cc3a7e1fcdbf0536b6f67d01`
- `task/schedule-2026-10-12` — `46400a724c9e8d97044edb706bd2362a1c3ee051`
- `work/catalog-expansion-2026-10-16` — `7948b58998a978b7846b64628373d7cf612292a9`


## Decisao de produto — Estimates (16/10/2026)

Nova necessidade solicitada: guardar planta/PDF e suas revisoes, fotos, videos e relatos da visita por orcamento; ajudar a levantar pontos e escopo antes de precificar. Ainda em definicao/piloto documental, nao implementado como modulo novo nesta etapa. Nao confundir com invoices existentes de fornecedores.

Permitir escolhas independentes: somente mao de obra ou material e mao de obra; por hora, empreita ou combinacao por linha. Manter materiais internos mesmo quando fornecidos pelo contractor. Separar quantidade desenhada, complemento de escopo e quantidade aprovada; cada item deve apontar folha/pagina ou evidencia. Delimitar existente versus adicao antes de contar; excluir simbolos de legendas e evitar duplicacao entre fotos e plantas. Comandos graficos nao definem automaticamente tipo/SKU; percursos e circuitos precisam de definicao propria.

Pesquisa de referencias concluida: Countfire, Togal, STACK (takeoff), Handoff (arquivos/visita para rascunho de estimate), magicplan (documentacao por ambiente). Pesquisa de funcoes oficiais nao equivale a teste desses produtos ou acesso ao codigo deles. Piloto em planta do usuario iniciado e consolidado em arquivo privado de levantamento; detalhes de obra permanecem na copia privada. Nao ha valor final calculado nem proposta enviada ao cliente. Proximo passo depende do pedido atual: definir precificacao do piloto ou implementar o modulo, sem pressupor que o levantamento visual ja e um detector automatico.


## Estimates — implementado e publicado em 17/10/2026

Esta atualização supera o estado de proposta/piloto documental descrito anteriormente para este módulo.

- Pedido: implementar o protótipo diretamente no Obra Manager; usuário autorizou testar e publicar no sistema habitual, sem revisão prévia em ambiente separado.
- Fonte: branch feature/estimates-2026-10-17, commit 8d3e166a6afe55a828e365852b7922632ba4b435. Arquivo principal em produção corresponde a esta branch; main continua sendo a referência do mapa, não o baseline dos assets.
- Arquivos: public/estimates.js; integração localizada em public/app.html (entrada Owner na Home e bridge Firebase). Outros módulos foram preservados pela clonagem da versão live. Não reimplantar toda a árvore da branch como substituta do Hosting.
- Entregue: lista e cadastro de estimates independentes de obra contratada; vínculo opcional a projeto; ambientes; notas de visita; gravação de áudio quando suportada; upload de PDF/imagem/vídeo/áudio até 50 MB; revisão de serviços/quantidades/fontes; preço por unidade, hora ou verba; materiais do cliente ou da empresa; PDF marcado DRAFT; histórico de revisões e proteção contra sobrescrita concorrente.
- Acesso nesta primeira versão: Owner; registros privados em users/{uid}/estimates/{estimateId}; mídia em estimateFiles/{uid}/{estimateId}/{fileId}. Novas regras Firestore isolam por uid e perfil administrativo. Storage restringe o novo prefixo por uid, tipo e tamanho; comportamento dos demais caminhos preservado. Nenhuma migração ou alteração de tarefas/compras/obras existentes foi executada.
- Upload não é análise por IA. A IA de vídeo/planta ainda NÃO está conectada; não há contagem automática validada. Referência de origem dos serviços é preenchida manualmente. PDF é rascunho e não é enviado ao cliente. Status é controle manual. Impostos não são calculados. Histórico registra metadados, não restauração de versões completas.
- Validação: testes de interface em 390px/1440px com host simulado (cadastro, salvar/reabrir, notas, escopo aprovado, preço ausente, subtotal, PDF e falha de persistência); regressão suggestions-core com sintaxe do app; Firebase emuladores com regras derivadas das atuais (isolamento de usuário, bloqueio anônimo/worker, revisão e mídia privada, preservação de tarefas/fotos legadas). PDF de QA extraído/renderizado. Teste autenticado na conta real do usuário ainda não realizado: navegador desta sessão estava no login; não alegar salvamento real de um estimate de cliente.
- Publicação verificada: workflow 39046702992; Hosting sites/obra-manager-4ecc7/versions/72c80d10e55af0ff; release sites/obra-manager-4ecc7/releases/1792252234854000. SHA-256 app.html 1b2a2db3af1405deb90366c0371179074f452f7e52e3e914ca6360f423a3620a; estimates.js a2cf8e16e019b33f72eacad1f06c9308ce867976cf868b6579a1a57ceb259621. Regras Firestore e Storage publicadas e seus releases conferidos pela API.
- Entrada: https://obra-manager-4ecc7.web.app/app.html, Home → ESTIMATES, perfil Owner; recarregar a página para obter o HTML atualizado. Navegação de app.html usa network first no service worker observado.
- Publicador: scripts/publish_estimates.py e scripts/estimate-publication.json; prepara preview, confere bytes e baseline, aplica regras testadas via release_estimate_rules.py e publica preservando demais assets. Proteção contra mudança concorrente. Antes de repetir, ler os scripts e atualizar o baseline; o preparador de regras foi feito para adicionar a estrutura ao estado anterior, não para ser reexecutado indiscriminadamente depois da publicação.
- Próximo passo: usuário testar criação, salvar/reabrir, anexar e baixar no próprio login; corrigir observações. Depois, integrar análise assistida aproveitando o backend existente somente após verificar sua configuração. Não criar provedor/chave nova por inferência.


## Atualização de permissões Estimates — Supervisor coleta; Owner precifica e aprova (17/10/2026)

Esta seção supera a versão inicial Owner/Master e a proposta intermediária de acesso completo para Supervisor. Pedido final explícito de Tiago: Supervisor visita a obra, grava/envia vídeos/fotos/áudio e informações; somente o dono da empresa vê preços e faz a aprovação final.

- Publicado no app habitual em https://obra-manager-4ecc7.web.app/app.html. Código: feature/estimates-2026-10-17, commit 0b9646f4de12a4bf342781326cc2e73b3dc02ecc; workflow 39047471871 concluído com sucesso. Hosting sites/obra-manager-4ecc7/versions/b1c1c99a6dffe405, release sites/obra-manager-4ecc7/releases/1792252887440000. SHA-256 app.html 40af30e3fc30e26f2e91f6a326164b0c149ff7a60d36331510b0c2215e9acd66; estimates.js fcfadf423c9bcf7ea57b7384ed47f382c126faeb4dec03736425eb5a2b4ea014. Import do módulo atualizado para v=20261017-field-3 para invalidar cache.
- Supervisor: acesso Estimates na Home, modo de coleta de visita, ambientes/notas/mídia e escopo/quantidades. Escolhe explicitamente Company Owner responsible e encaminha com Send visit to Owner. Sem campos de taxa, totais, condições financeiras, PDF de proposta ou aprovação final.
- Capturas separadas em users/{uid}/estimateCaptures/{captureId}; a serialização de coleta não inclui preços, totais ou condições financeiras. Capturas podem ter somente status Draft ou Submitted. Encaminhamento gera referência em users/{owner}/estimateIntake/{sourceUid}~{captureId}. Owner recebe seção Visits from your team e usa Prepare estimate; depois do primeiro salvamento, Open estimate aponta ao orçamento já importado.
- Valores permanecem em users/{owner}/estimates/{estimateId}, com leitura/escrita restritas ao próprio uid E role exata owner nas regras. Supervisor não lê esses documentos nem pela API. Master/admin não têm exceção financeira nesta versão: usam o modo de coleta se não forem role owner. Não alegar herança de valores de Owner para Master.
- Owner importa uma cópia do levantamento para um estimate próprio, preenche valores e condições e usa Approve estimate. Aprovação exige serviços revisados, quantidades e taxas completas. Revisão de quantidade pelo Supervisor NÃO é aprovação comercial. Salvar modificações retorna o estimate a Draft. PDF aprovado é identificado como OWNER APPROVED - CLIENT ACCEPTANCE PENDING; não equivale à aceitação do cliente nem envio automático.
- Anexos em estimateFiles continuam pertencendo ao autor; no encaminhamento, metadata reviewOwner concede leitura ao Owner explicitamente selecionado. Supervisor não recebe anexos do orçamento financeiro. Outros caminhos e políticas legadas de tarefas/mídia preservados. Nenhuma migração de dados existentes.
- Vínculo multiempresa automático ainda não foi concluído na produção: NÃO inferir o dono da empresa por nome ou escolher o primeiro Owner. O responsável é selecionado explicitamente na visita; demais Owners não recebem acesso ao levantamento. Não confundir com isolamento multiempresa comercial integral.
- Validação: interface Owner em mobile/desktop, fluxo de visita Supervisor sem controles financeiros, ausência de rate no item salvo pelo fixture; regras em emuladores: Supervisor cadastra coleta, encaminha e é bloqueado em documento financeiro, inclusive na própria pasta; status Approved e campo total rejeitados em captura; Owner designado lê levantamento/inbox; outro Owner e Worker bloqueados; mídia compartilhada apenas com destinatário escolhido. Regressão de suggestions-core/sintaxe do app passou. Publicação de ambos os arquivos e releases de regras conferida. Validação autenticada em conta real continua pendente; usuário testará no sistema.
- IA de análise de planta/vídeo continua não integrada. Próximo passo é o teste do usuário nos perfis reais e correções específicas. Não ampliar valores ao Supervisor por inferência.
- Publicador/regra preparadora usam hashes das regras e assets anteriores como proteção: antes de nova publicação, atualizar os baselines após leitura da versão live; não reexecutar contra estado diferente ignorando guards.

## Cadastro e projetos por empresa — trabalho em 17/10/2026

Prioridade explícita: novas empresas devem cadastrar-se e usar projetos próprios, sem enxergar outras empresas. Produção ainda NÃO está comercialmente isolada. Não abrir seu cadastro público usando coleções globais legadas.

- Implementação separada em feature/company-workspace-2026-10-17, commit 8cd50a1dc2aa0d46d251c38a7b52ecc5f287b38f, baseada no piloto 95d3b7174ab03c562b05247b950c127b26fce72a. Não publicada.
- pilot/functions/company-projects.cjs: callable saveCompanyProject deriva empresa do índice e valida membership owner no servidor. Criação, edição e arquivamento lógico, revisão otimista e retries idempotentes. Cliente não fornece companyId. pilot/site/projects.js integra lista por empresa e formulário Owner; limpa listener/estado ao trocar conta. UI ainda precisa teste browser hospedado.
- Regras pilot/firestore.rules bloqueiam gravação direta em projects; leitura exige associação à empresa. Demais coleções do piloto ainda precisam auditoria de permissões internas. Não instalar essas regras sobre produção legada.
- CI run 39048905297 concluído com sucesso: 23 verificações de cadastro, 33 de convites, 31 de projetos e 7 cenários de consumo. Somente emulador. Primeira execução 39048719026 falhou por import relativo do teste e foi corrigida; não era falha comprovada de isolamento.
- Acesso Google ao console de teste recuperado nesta sessão. Firestore (default) Standard, nam5 criado no projeto obra-manager-teste com regras iniciais deny-all. Firebase Auth inicializado e E-mail/senha ativado. Não houve importação de dados reais, upgrade ou publicação.
- Bloqueio atual confirmado no console Functions: plano Spark exige upgrade de faturamento para usar Functions. Upgrade NÃO realizado; é decisão financeira do usuário. Credencial de automação existente retornou 403 para recursos de teste na auditoria 39048333065, mas acessou produção. Login humano não concede automaticamente acesso ao CI.
- Próximo: usuário concluir eventual ativação Blaze no ambiente de teste; conferir/conceder apenas permissões necessárias à publicação, com confirmação aplicável; registrar app web/Hosting, publicar backend/regras/frontend e validar cadastro real e duas empresas isoladas. Migração dos módulos operacionais legados, mídia privada, filas/cache e vínculos de perfis continua pendente antes de comercializar o app completo.

## Mudança autorizada de destino e bloqueio exato — 17/10/2026

Tiago autorizou explicitamente usar o projeto atual obra-manager-4ecc7 (já Blaze) para testar com a própria equipe, sem ativar cobrança do segundo projeto. Pediu aviso imediato quando sua intervenção for necessária.

- Branch feature/company-production-2026-10-17, HEAD a505a85595d9ae27796f5151ccb7ca39a49e6cdb. Backend preparado com codebase company-workspace, preservando demais codebases. Contas que já têm perfil legado são impedidas de cadastrar nova empresa automaticamente.
- Tentativa de publicação 39049368469: testes de cadastro (23), convites (33) e projetos (31) aprovados. Deploy PAROU antes de publicar: falta iam.serviceAccounts.ActAs na conta runtime obra-manager-4ecc7@appspot.gserviceaccount.com para a identidade de publicação firebase-adminsdk-fbsvc@obra-manager-4ecc7.iam.gserviceaccount.com. Não afirmar que outras permissões de deploy já passaram.
- Concessão mínima a preparar: papel Service Account User (roles/iam.serviceAccountUser), no recurso da conta runtime acima, para a identidade de publicação acima. Não conceder Owner nem ampliar permissões de faturamento. Concessão ainda NÃO realizada.
- A página oficial indicada pelo Firebase CLI, https://console.cloud.google.com/iam-admin/iam?project=obra-manager-4ecc7, retornou Site Unavailable neste navegador, inclusive uma recarga. Não é prova de bloqueio por bot. Usuário precisa abrir a página em seu navegador e conceder o acesso; login em navegador externo não recupera a sessão deste navegador.
- company-production/firestore.rules e storage.rules são candidatas NÃO publicadas. Bloqueiam contas novas, pendentes e multiempresa em coleções/mídia legadas; conservam acesso dos perfis legados existentes. Nova empresa usa companies/{company}/projects e membership. Importante: não confundir essas candidatas com regras já em produção.
- Workflow 39049460909 concluiu com sucesso: 194 verificações em emuladores de preservação do app legado, bloqueio das coleções globais e mídia para contas novas, consultas por empresa, e bloqueio mesmo com perfil legado acidental. Nenhuma alteração nas regras de produção.
- company-production/site prepara página própria em /companies/ com projetos por empresa; UI publicada e teste browser integrado ainda pendentes. Não publicar esta branch antiga sobre app.html ou landing atuais.
- Próximo: liberar a permissão precisa; repetir somente deploy necessário, resolver eventual próximo erro com evidência; validar UI; publicar regras testadas e /companies/* mediante preservação do Hosting atual e hashes; testar duas empresas reais. Ainda falta levar módulos operacionais legados ao escopo de empresa para comercialização completa. Não declarar tarefa concluída.


## Room movement and photo-report organization — 20/10/2026

- Published branch `fix/report-room-organization-2026-10-20`; final code commit `6160e573691374ef4dcdff60c8b59f4583236773`. Final workflow `39516435285` passed. Earlier runs `39515686248` and `39515994507` published successive tested corrections.
- Compared the current live app/module bytes before edits. Only `app.html`, `photo-report.js`, and `photo-report-pdf.js` were replaced on a clone of current Hosting; unrelated assets preserved. Guards and preview/live byte checks are in `scripts/publish_report_organization.py` and `scripts/report-organization-publication.json`.
- Task editor now provides same-project Unit / Room movement to managers. Transaction preserves task IDs, completion, subtasks, photos and source links; moves directly linked field notes atomically; rejects changed/cross-project destinations and incompatible shared sources. Reversible room-move history is stored in the task record. The initial separate automationBackups write was denied by current rules and replaced; no permission/rule expansion was made.
- Photo-report model excludes explicit administrative-reference records from service totals; deduplicates repeated camera filenames in Firebase upload paths while retaining all task captions/references. Room headers identify floor and room. PDF has a compact index, consolidated no-photo-unit list, and explicitly recorded dates rather than implying physical execution date.
- Validation: module/script syntax; VM regression for atomic movement, note links, history and media/completion preservation; existing 101-photo PDF/share/failure suite. Live authenticated task and linked-note moves persisted. A fresh PDF from the real app was downloaded, extracted, hash-checked for repeated image pixels and visually reviewed in full. Private customer data and evidence remain outside this public repository.
- Canonical main map updated in this step. No separate private continuity-file copy was modified. Next: user regenerates the photo report after reloading the app; investigate only any new specific issue. Other report modes still retain their existing administrative-reference totals; these filtering/layout changes apply to Photos by Unit 2.0.


### Summary photo PDF follow-up — 20/10/2026

- User reported the mostly empty last page as possible task duplication. Live records were compared with the source report: the no-photo appendix listed distinct previously reported work, not newly duplicated tasks. No actual task was removed.
- Summary Photos by Unit 2.0 now omits the no-photo appendix. Complete format retains documentation detail. Change published as `c280eae526482652accd7641a604c431c59a32b7`, branch `fix/report-room-organization-2026-10-20`; workflow `39517546592` succeeded. Live baseline guards preserved unrelated files.
- Existing PDF regression plus a fixture asserting that adding a no-photo unit does not add a summary appendix page passed. Canonical main continuity map updated; no separate private copy changed.

- Cache follow-up: initial browser export retained the previous module despite a successful live-byte publication. Updated explicit import versions in app.html and photo-report.js. Commit `59612fbaae16c4c13655145212256125c6e89b19`, workflow `39517784683` published successfully. Reopen/reload the app before regenerating the summary report. No task data was changed by this follow-up.


## Shopping visibility and automatic drafts — 21/10/2026

- Authorized request: show selected products while building a purchase, expose manual item entry directly, and save the draft automatically from the first item.
- Branch `feature/shopping-drafts-2026-10-21`, initial commit `8dba9a919e447365766bc0cd2b1abc2f00519b6a`; review workflow `39676046297` running. Live baseline compared byte-for-byte with the working inputs before changes. Initial publication is preview-only; do not claim live release yet.
- Implementation: expanded responsive selected-item view and direct manual entry; durable user-scoped local recovery plus shoppingLists draft snapshots with serialized autosave and revision/owner guards. Confirmed lists retain shoppingItems IDs, purchased state and room links. Finalization is transactional and new-list retries are idempotent. Completed edit snapshots are archived, not deleted.
- Local transaction/queue regression passed. Browser regression and cloud preview publication still in progress. No customer purchase data was changed by implementation tests.
- Next: resolve CI results, review mobile/desktop and live preview, publish only the four reviewed shopping assets on a clone of Hosting, verify live bytes and UI, then update this entry. Canonical main map updated; no separate private copy modified.


### Shopping release verified — 21/10/2026

- Final commit `e02bfa11bf9d58cdf56936d908734187b36b8e90`, branch `feature/shopping-drafts-2026-10-21`; workflow `39676818258` succeeded. Earlier preview run `39676046297` and initial live run `39676443369` also passed. Final Hosting version `sites/obra-manager-4ecc7/versions/45a700bbbc902112`, release `1792617172507000`.
- Published only `app.html`, `guided-shopping-v2.js`, `shopping-view-v3.js`, and new `shopping-drafts.js` on a clone of the current Hosting release, with source/baseline hashes and preview/live byte verification. No database rules or permissions changed. Import versions refresh the shopping modules.
- Selected items remain expanded, with photos/quantities, a responsive side panel and bounded mobile scrolling. Direct manual-item actions are available on the list and editor. Draft cards show selected products, status and a Drafts filter. Automatic drafts start with the first item, retain a local recovery copy, sync to the existing shoppingLists collection and resume from Shopping. Error/retry state is explicit. Existing edit drafts are reused; purchased item state and room links are retained. Draft and archived snapshots are excluded from unrelated cost/purchase/library operations.
- Tests: serialized autosave, offline retry, unchanged-save suppression, revision/owner checks, signed-out writes, idempotent new-list finalization, concurrent existing-list edit protection; original shopping regression; mobile/desktop draft visibility, manual entry, close/reload/account-draft recovery and quantity preservation. All passed. CI screenshots reviewed. Live authenticated UI showed the manual form and expanded selected products; a draft snapshot of an existing list was saved in the account and visible in Shopping. Original purchase/product records were not modified by this live check. No test product was added.
- Canonical map on main updated. A local implementation checkout is `/workspace/scratch/shopping-update`; the earlier checkout and its unrelated uncommitted work were preserved. No separate private continuity copy was modified. Remaining operational action: user reloads app and continues the saved draft from Shopping.

## Installation references foundation and access confirmed — 22/10/2026

- Authorized scope: separate References menu, central guide records linked by IDs to materials and tasks, optional consultation without blocking task creation/start; reviewed examples from completed work, manufacturer instructions and Massachusetts code sources. Do not infer the exact product from a generic task title or treat completion/photos alone as technical approval.
- Existing app session loaded profile and project data. GitHub read/write confirmed by creating branch `feature/installation-references-2026-10-22`, commit `b2107945887498dc04db47c5e712e08f43b8bcea`.
- Current production app.html matches the base `e02bfa11bf9d58cdf56936d908734187b36b8e90` byte-for-byte: SHA-256 `057fe965e8484bb2e709d7f924019b39f9738230d5d326fd7b6bda3a704d19fb`. No production assets changed.
- Implemented initial pure data model in public/installation-reference-core.mjs: deduplicated material/task-type IDs, explicit/automatic guide resolution, Draft/Reviewed/Archived states, dated sources, reviewer metadata, revision checks, and return to Draft after changes to instructional content. No UI or persistence adapter has been installed yet.
- Local behavior tests and CI run `39839975289` passed. Read-only Firebase audit used the existing FIREBASE_SERVICE_ACCOUNT secret in CI without exposing it. Hosting release, Firestore one-document read and current Firestore rules were all readable. Current Hosting version `45a700bbbc902112`; ruleset `f6ed10b3-e2c7-468a-ae49-2c76b1cdb33e`. Rules artifact retained for 3 days. These checks confirm reads; they do not prove a new deploy or unrestricted administrative permissions.
- Google console browser session is signed out; that is separate from the functioning service-account automation route. Do not ask for another application login while the existing session works. No customer records, rules, permissions or Hosting releases were modified by the audit.
- Next: inspect the retrieved current rules, add the central guide persistence and References UI, link optional material/task actions, verify mobile/desktop and persistence, publish only reviewed changed assets while preserving Hosting, then review real completed-task examples privately. No guides, manuals or code interpretations have been approved/imported yet.
- Canonical main map updated for this stage. Local foundation lives in /workspace/scratch/installation-references; separate private continuity copy not modified.


## Installation references UI implementation — 22/10/2026

- Implemented central References menu/editor, optional material and task-type links, exact-ID Reviewed suggestions, manual task links, dated sources, photo URLs and completed-work photo-to-Draft action. No work evidence is automatically approved. Draft/Reviewed/Archived states preserve central IDs; instructional changes return Reviewed guides to Draft.
- Branch `feature/installation-references-2026-10-22`, commit `3ebdde6f68c6ea0422ed77af999397788044cd6c`; CI run `39842270704` in progress. Pure model and persistence adapter tests passed locally. Mobile/desktop and isolated Firestore rules tests are queued before release. Do not claim publication until the run and destination checks complete.
- Source adapters use transactional revision checks; the new collection follows the existing library reader/editor roles. Rules publication appends only the guide-collection block to a fresh audited baseline and refuses concurrent source changes. Existing collection permissions remain unchanged. Hosting publication clones the current release and patches five explicit assets with preview/live byte guards.
- Plan: docs/plans/installation-references.md. Local workspace /workspace/scratch/installation-references; unrelated checkouts preserved. Next: resolve CI, inspect authenticated UI/save read-back and update release evidence. Canonical main map updated; no separate private continuity copy modified.


### Installation references released and verified — 22/10/2026

- Final product source commit `4841164a564f6deb1c14c4d004395f25fc1e36de`, branch `feature/installation-references-2026-10-22`. Run `39844058536`: model/store checks, isolated Firestore permission tests, mobile/desktop UI flows and publication all succeeded. Self-review performed; no independent agent review was used.
- Live Hosting version `sites/obra-manager-4ecc7/versions/42024f87036617a4`, release `1792699014819000`. Only app.html, central-catalog-v1.js and the three reference modules were patched on a clone of the previous release. Preview/live hashes and JavaScript MIME types verified. New Firestore ruleset `8c2ffb19-1ac5-4b8d-9b70-de07b900a0f2` appends only installationReferences authenticated-read/admin-write rules, with schema, immutable identity and increasing revision checks. Deletion is not allowed; Archive retains links.
- UI: References appears on Home/header, with search, category/status filters, central guide editor, photos, dated manufacturer/code/field sources, material/task-type selectors, optional task panel and material-library shortcut. Reviewed exact-ID matches are suggested automatically; generic task names do not identify a model. Explicit Draft links remain visibly unreviewed. Content changes reset Reviewed to Draft.
- Live authenticated checks: menu and task panel loaded; a real completed-task example with four existing field photos was saved as one unreviewed guide. It was reopened from the central library after a full reload. Original task completion, quantity, photos and notes were retained. No product identity, manufacturer manual or code compliance was inferred or certified. No test product/purchase/task was created.
- Initial bootstrap run stalled installing browser dependencies. Changed UI testing to the runner's existing Chrome. Corrected the emulator fixture path; subsequent rules/browser tests passed. One superseded bootstrap execution was cancelled through a narrowly guarded one-off workflow (`9236be006fe41f9039da3c189c4deef174dd4966`, run `39844433702`) to release the shared publication queue. Its temporary Actions token expired with that job; no customer data, credentials or browser login was needed. Earlier pending publication was superseded.
- Next content stage: identify exact frequently used product models, obtain manufacturer installation instructions and applicable Massachusetts primary sources, review candidate field examples, and link verified guides to exact materials/task types. No automatic researcher, bulk import or code interpretations have been installed. The initial visual example remains Draft pending identification/review.
- Canonical main map updated. Local implementation remains in /workspace/scratch/installation-references. No separate private continuity copy modified.


## Project facade photo operation — 04/11/2026

- Applied the user-supplied facade image to the requested existing project through its authenticated Home cover control. Project identity was checked before upload; no duplicate project was created. Private project identifiers, street address and media URLs are intentionally omitted from this public record.
- The app confirmed the save; after a full reload and project reselection the same facade image remained visible. Existing work records and source assets were not changed. No Hosting deployment or permission change was required.
- Canonical main continuity map updated. No separate private continuity copy modified. Next: receive the user's additional project information/videos; do not infer work tasks from the facade photo.


## Bedroom operational progress — 04/11/2026

- Saved one English bedroom rough-in field record in the existing basement unit, with seven original user photos and explicit completed/pending scope. Excluded the duplicate upload. Created one source-linked pending task for the missing boxes, four light drivers and finish work; preserved existing tasks and media.
- Completion is reported field progress only: installed mounting plates/cable loops and prepared smoke points do not imply installed detectors, drivers, final devices, testing or inspection approval. Private customer identity, address, IDs and media URLs remain outside this public repository.
- App displayed saved-and-synced evidence and the linked task. No source deployment or permission change. Canonical main continuity map updated; no separate private copy modified.


## Bathroom operational progress — 04/11/2026

- Saved one English bathroom field record with three user-supplied photos in the existing basement unit. Created and completed one source-linked task limited to reported lighting and fan wiring rough-in: recessed point, shower mounting plate/wiring and switch point, relocated old fan cable and loop to the fan point.
- Fan installation and lighting/device finish/testing remain pending; fan point was reported by the user but not photographed. No duplicate finish task was created, and existing tasks/media were preserved. This records field progress, not technical inspection approval.
- App confirmed the field record and all evidence saved and synced, and displayed the rough-in task as completed. No Hosting or permission change. Private customer identifiers, address and media remain outside the public repository. Canonical main map updated; no separate private continuity copy changed.


## Laundry and home-run route progress — 04/11/2026

- Saved one English laundry field record with four user photos. Completed a source-linked task limited to reported washer/dryer cable runs, lighting wiring and switch point. Lighting count remains explicitly unconfirmed (one or two); mounting plates and finish/devices/testing remain pending. No electrical ratings were inferred.
- Updated the existing home-run task, preserving identity, with six new original route/arrival photos. Completed routing only: cables run to panel location and left coiled awaiting termination. Identification, panel entry/termination, breaker connections and testing remain explicitly pending in its note. Did not create a duplicate home-run routing task or alter unrelated records.
- App confirmed saves, showed all six task photos and the laundry source record with four photos. No Hosting or permission changes. Private project identity, address, record IDs and media URLs omitted. Canonical main map updated; no separate private continuity copy modified.


## Unsupported default-task audit — 04/11/2026

- Reviewed the user's exported report against live task cards and the wizard SPACE_TEMPLATES source. Thirty uncompleted, photo-free, note-free and source-unlinked tasks exactly match the kitchen (9), bedroom (6), bathroom (6), living (5) and laundry (4) electrical defaults. These are not confirmed project scope. Two separately reported pending tasks and the completed field-work records must be preserved.
- User requested removing unsupported inferred scope. Current UI deleteTask uses deleteDoc with no trash/restore flow; no deletion was performed before action-time confirmation. Prepared removal scope is exactly those thirty default tasks; all reported field notes/photos and actual work records remain unchanged. Do not mark defaults complete to manipulate progress.
- Canonical main continuity map updated; no separate private copy modified. Next: obtain required permanent-deletion confirmation or use a supported reversible exclusion path if one is implemented; then verify the new report counts and retained media.


## Authorized scope cleanup and room organization — 04/11/2026

- User confirmed permanent deletion of the thirty unsupported wizard-default tasks after reviewing scope and irreversibility. Deleted exactly those pending, media-free, note-free, source-unlinked records through the app UI. Preserved the reported work records and photos; did not complete unsupported template tasks.
- Reorganized the project under one Basement floor with Kitchen, Bedroom, Bathroom, Laundry, Living Room and Common Area / Home Runs. Renamed the existing basement room to the common cable-route area so existing routing history remained. Created five empty rooms without template generation. Used transactional task movement to relocate linked field records/photos with existing task IDs.
- Converted the user's reported work to separate source-linked tasks: kitchen countertop circuits 1/2 (five receptacle points combined; allocation unspecified), microwave, refrigerator, dishwasher, disposal, MC peninsula, splice kit and pump supply; bedroom mounting plates/loops, receptacle/switch rough, smoke cabling/exit box; bathroom recessed/shower/switch/fan wiring; laundry washer/dryer/lighting/switch. Existing broad tasks were renamed/split to avoid double-counting. Cable routing remained a single existing task.
- Preserved explicit pending work: deeper kitchen junction box confirmation/provision, kitchen lighting/hole saw, bedroom shallow box/nail-on smoke box/four drivers, bathroom fan installation, laundry mounting plates/light-count confirmation, living-room outlet backing and panel terminations. No inferred amperage, voltage, device count or testing approval.
- Authenticated audit and a fresh app-generated photo PDF confirmed 33 tasks: 23 completed reported-work items and 10 pending items across six rooms. All 26 unique evidence photos retained and assigned by room: kitchen 5, bedroom 7, bathroom 3, laundry 4, common route 7, living room 0. Exported PDF inspected in text and rendered overview; unsupported template items absent. Photo report summary retains sparse pending-task pages from current exporter; no PDF code change was included.
- No Hosting, rules or permission changes. Customer identifiers, address, media URLs and private export omitted from this public record. Canonical main map updated; no separate private continuity copy modified. Next: user regenerates report and provides further actual work updates; do not repopulate default scope.


## Living-room points and smoke-photo location correction — 04/11/2026

- Recorded the user's three living-room points: high TV receptacle complete as reported, no photo; existing low receptacle still pending wood backing/support; smoke point with prepared ceiling box/conductors, detector installation pending. Preserved the existing lower-outlet task and added two source-linked tasks rather than creating another lower outlet.
- New upload was byte-identical to the smoke image previously labeled bedroom exit. Saved it with Living Room evidence and removed only its duplicate observation association in Bedroom; source file and living-room evidence retained. Bedroom now has six rough-in photos, Living Room one; unique field evidence remains unchanged.
- Corrected bedroom field text and task-note snapshots to avoid counting a second exit smoke point. Separated already-reported bedroom switch and receptacle work into the existing task identities; did not delete work history or infer another device. Bedroom smoke cable and nail-on-box pending tasks remain specific to Bedroom.
- Live UI showed Living Room 1/3 complete, with the two reported pending items. No Hosting/rule/permission change. Canonical main map updated; no separate private copy changed. Private customer identity/media omitted.


## Finish Planner V1 implementation — 04/12/2026

- Authorized room-based finish takeoff integrated into existing Shopping. Source branch feature/finish-planner-2026-12-04, commit dea7a69aec349739f78220b8a4d7999818e5d816; CI 47388076710 queued. Not yet published live.
- Compared app.html and all three modified shopping modules byte-for-byte against current Hosting. Added pure finish dependency/rule engine and room/circuit UI, reusing transactional shopping drafts/list finalization. Plan and bounded edit/research history reside in guidedAnswers.finishPlan; no new collections, provider or permission changes.
- Counts plates per complete box layout and breakers per shared circuit ID. Includes box bonding and entry fittings unless confirmed included, consolidates specifications, deducts explicitly available inventory. Existing task evidence does not become inferred device quantities. Completed purchase lists are preserved; next takeoff creates a new purchase.
- Versioned Massachusetts 2026 and manufacturer references researched. Conditional individual-circuit/single rule, dwelling AFCI and GFCI coverage checks; no appliance-model requirement to begin. V1 is bounded finish takeoff, not autonomous full-code research, rough/service design or inspection certification. Unresolved cases remain checks; research notes do not become validated rules automatically.
- Pure finish tests, existing draft transaction/regression tests, suggestions regression and app module syntax passed locally. Browser binary unavailable locally; CI uses runner Chrome for mobile/desktop, reload persistence and existing shopping regression. Preview-only publication configured until those checks pass. No customer job/task/photo/purchase data modified.
- Next: resolve CI, verify preview and live scoped publication, authenticated draft save/reopen. Canonical main map updated for implementation; no separate private continuity copy modified.


### Finish Planner V1 live and persistence verified — 04/12/2026

- Final source commit d0c9aea1560762001731aaa3e1093d1041ae6efb, branch feature/finish-planner-2026-12-04. Final run 47389418044 succeeded: pure finish checks, existing draft transaction/ownership/idempotency checks, suggestion regression, mobile/desktop finish flow including title recovery after reload, and existing custom/guided Shopping flows.
- Live version sites/obra-manager-4ecc7/versions/888f78af639980f0; release sites/obra-manager-4ecc7/releases/1796406022425000. Scoped six-file patch cloned current Hosting, verified preview/live bytes and checked concurrent live release. Other assets, rules and permissions preserved. Earlier preview run 47388420531 passed; initial run 47388076710 failed on missing explicit control labels, corrected before live publication. Input follow-up saves text immediately rather than relying on blur.
- Entry: Shopping → Finish list, or New list → Finish list guided by room. Rooms/evidence prefill, room-specific optional point suggestions, up to four devices per layout with separate circuit IDs per position, plate/cover arithmetic, metal-box bonding/entries in every room, included-part flags, fixture driver and alarm base reminders, weatherproof cover selection, shared-circuit breaker consolidation, explicit stock deduction, origin/reason/source display, automatic local/cloud drafts and bounded change/research history. Existing completed purchase records remain intact; a subsequent takeoff creates a separate purchase.
- Authenticated live check imported six existing rooms and their task evidence into one real job draft, saved and reopened after full reload, and confirmed the corrected draft title. No device quantities/circuit ratings were inferred, no purchase finalized, and no existing task/media/purchase records modified. Private job names/IDs are intentionally omitted.
- Limits: bounded dwelling finish knowledge based on dated MA 2026 regulation and manufacturer references. Not autonomous full-code research, full installation/load design, rough workflow, or inspection certification. An unknown permit edition, unsupported conditions or unresolved technical selections remain visible checks. Unreviewed research notes are not promoted automatically. V1 materials may need exact catalog matching in existing Shopping.
- Self-review performed; no independent agent used. Canonical main map and implementation checkout updated; no separate private continuity copy modified. Next: user tries the saved takeoff, reports missing dependency scenarios; expand researched rules and exact product matching without presenting suggestions as verified job scope.
