# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Use Node.js 20

   The Expo SDK 54 toolchain bundled with this project requires Node.js **20.19.4 or newer**. If you use [`nvm`](https://github.com/nvm-sh/nvm), you can switch to the correct version with:

   ```bash
   nvm use
   ```

   The repository includes an [`.nvmrc`](.nvmrc) file to simplify selecting the right runtime. If you do not use `nvm`, install Node.js 20.19.4 manually before proceeding.

2. Install dependencies

   ```bash
   npm install
   ```

3. Configure environment variables

   Copy the example environment file and fill in the Expo variables required by the client app.

   ```bash
   cp .env.example .env
   ```

   - `EXPO_PUBLIC_CHAT_BASE_URL` (**required**) – full URL of your deployed Static Web App (e.g. `https://white-ground-0a882961e.1.azurestaticapps.net/`).
   - `EXPO_PUBLIC_API_BASE_URL` (optional) – fallback base URL if the chat URL is not defined.
   - `EXPO_PUBLIC_SITE_URL` (optional) – secondary fallback used in development builds.

   The runtime now resolves these endpoints in a strict order: **chat first, then API, then site**. If you define multiple values, the app always uses `EXPO_PUBLIC_CHAT_BASE_URL` when present. When that value is missing, it falls back to `EXPO_PUBLIC_API_BASE_URL`, and only uses `EXPO_PUBLIC_SITE_URL` if both other variables are absent.

   If you plan to run the Azure Functions locally, copy the API template and fill in `GROQ_API_KEY`.

   ```bash
   cp api/local.settings.example.json api/local.settings.json
   ```

   - `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (optional) – only needed to check sessions against another Supabase project.

### Contas, terços e anotações (Supabase)

O login e os dados de cada pessoa ficam no projeto **Daily Prayers** do [Supabase](https://supabase.com/dashboard/project/chzlmjsqkfjywnwoakzh). O app fala direto com o Supabase, sem passar pelas Azure Functions, e as políticas de RLS garantem que cada pessoa só acesse o que é dela.

- O plano de vida, as orações marcadas e as missas passam por [`contexts/devotion-context.tsx`](contexts/devotion-context.tsx): cada marcação é gravada primeiro no aparelho e depois enviada ao Supabase. Sem login, ela fica só no aparelho e vai para a primeira conta que entrar. Marcar um terço no plano também grava a linha dele em `rosary_completions`, com um id que sai da prática e do dia, e desmarcar a apaga.
- As tabelas e funções estão em [`supabase/migrations`](supabase/migrations). Toda mudança no banco deve entrar como uma nova migração.
- A URL e a chave publicável já estão em [`utils/supabase.ts`](utils/supabase.ts); elas são públicas por natureza. Para usar outro projeto, defina `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- O envio de e-mails padrão do Supabase só entrega para membros da organização. Por isso, em **Authentication → Sign In / Providers → Email**, a opção **Confirm email** precisa ficar desligada, ou é preciso configurar um servidor SMTP próprio.
- Da tela de confissão, só as datas e a opção do lembrete vão para o banco. As marcações do exame de consciência ficam apenas no aparelho e não devem ser enviadas ao Supabase nem à IA.
- O lembrete mensal de confissão também pode chegar pelo Telegram, em Configurações. O `pg_cron` chama `private.send_confession_reminders()` de manhã, e o `pg_net` envia. O bot fala com `telegram_webhook()`, direto no banco. Para ligar um bot: guarde o token no **Vault** do Supabase como `telegram_bot_token` e rode `select private.configure_telegram_bot('NomeDoBot', '<chave publicável>');`. Se o token mudar, troque-o no Vault e rode de novo.
- Os lembretes de novenas ficam em `novena_reminders`, uma linha por novena, com o nome e a regra da festa copiados de [`constants/novenas.ts`](constants/novenas.ts) ou escritos pela pessoa. Se mudar a data de uma novena da lista, atualize também as linhas já gravadas. `private.send_novena_reminders()` envia pelo Telegram, das 8h às 13h do primeiro dia, uma mensagem com todas as novenas que começam nele. Se o envio falhar, ele tenta por mais dois dias. A tela Hoje mostra a novena da véspera ao último dia.
- O lembrete de confissão por e-mail está pronto, mas desligado, e a opção só aparece quando existir `resend_api_key` no Vault. Antes disso, verifique o domínio no [Resend](https://resend.com) e inclua o Resend na política de privacidade.
- `delete_account()` apaga a conta de quem chama, e as tabelas apagam o resto em cascata. Toda tabela nova com dados pessoais precisa de `references auth.users (id) on delete cascade`, e toda chave nova no aparelho deve terminar com o id da pessoa e ser gravada com `saveOnDevice()` ([`utils/device-data.ts`](utils/device-data.ts)).
- A política de privacidade fica em [`constants/privacy-policy.ts`](constants/privacy-policy.ts). Atualize o texto e a data quando mudar o que o app guarda ou envia a outro serviço. O e-mail de contato fica em [`constants/contact.ts`](constants/contact.ts). As lojas usam os endereços `/privacy` e `/delete-account`.
- `consume_ai_request()` conta o uso da IA e diz qual modelo responde. Os limites ficam em `private.ai_limits`: 20 pedidos por pessoa e 85 no total por dia, somando o áudio, e 10 mil no total por mês, o que mantém o gasto abaixo de 50 dólares por mês mesmo no plano pago do Groq. As Azure Functions chamam essa função com o token da pessoa, recebido no cabeçalho `X-Session-Token`. O `Authorization` não serve, porque o Azure Static Web Apps o substitui antes de chamar as funções.

   > [!TIP]
   > `EXPO_PUBLIC_CHAT_BASE_URL` must be available **wherever the Expo bundle is built** so that native apps can call the proxy. When Azure Static Web Apps builds the project via the generated GitHub Action, define this variable as a GitHub repository secret (Settings → Secrets and variables → Actions) and expose it in the workflow. If you build elsewhere, configure the same variable in that environment before running `expo start`/`expo export`.

4. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Guia de implementação

### Layout, navegação e cores litúrgicas

- O app tem cinco áreas, cada uma em um grupo de `app/(tabs)`: Hoje, Rezar, Sacramentos, Doutrina e Meu espaço. Os grupos não aparecem no endereço, então `/prayers` ou `/life-plan` continuam valendo. A barra fica embaixo no celular e vira menu lateral a partir de 900 px ([`components/navigation/app-tab-bar.tsx`](components/navigation/app-tab-bar.tsx)).
- Um link para uma tela de outra área precisa de `withAnchor` (ou `leavesArea`, em `Button` e `LinkRow`), para que exista o caminho de volta.
- A cor segue o dia litúrgico no Brasil, calculado em [`utils/liturgical-calendar.ts`](utils/liturgical-calendar.ts): tempos, solenidades e festas. As memórias mantêm a cor do tempo, e o calendário próprio de cada diocese não entra. As datas foram conferidas com o [GCatholic](https://gcatholic.org/calendar/2027/BR-pt).
- As cores ficam em [`constants/theme.ts`](constants/theme.ts). Nas telas, use `usePalette()`; `Colors` só tem as cores que não mudam com o dia. Um teste confere o contraste de cada combinação.

### Idiomas

- O app existe em português do Brasil, inglês dos Estados Unidos e italiano. Ele começa no idioma do aparelho, ou em inglês se não o tiver, e a pessoa pode trocar em Configurações. A escolha fica só no aparelho.
- Os textos são escritos em português no código e passam por `t('...')`, de `useLanguage()`. As traduções ficam em [`constants/translations`](constants/translations), com o texto em português como chave. Um teste falha quando um texto novo não tem tradução.
- As mensagens de erro continuam em português nos hooks e no servidor, e a tela as traduz com `t(error)`.
- As orações em [`constants/translated-prayers.ts`](constants/translated-prayers.ts) seguem os textos publicados pela Igreja em cada idioma, e não traduções do português. O início do arquivo diz a fonte de cada uma e o que não tem fonte oficial.
- O app envia o idioma à IA no cabeçalho `X-Language`. A biblioteca da Doutrina está em português: em outro idioma, a pergunta é traduzida antes da busca, e os trechos citados, depois da resposta. São três chamadas ao Groq, que contam como um pedido e juntas ficam abaixo de US$ 0,004.
- Seguem só em português os horários de missa, que vêm da fonte, e os lembretes por Telegram e e-mail, cujos textos estão no banco. O calendário litúrgico é sempre o do Brasil.

### Doutrina: respostas com base em documentos

- `POST /api/doctrine` procura os trechos mais próximos da pergunta na biblioteca ([`api/src/lib/library.js`](api/src/lib/library.js)) e pede ao gpt-oss, modelo aberto da OpenAI hospedado no Groq, uma resposta só com eles. Uma resposta sem citação não é mostrada. Perguntas sobre suicídio, em qualquer dos três idiomas, recebem um contato de ajuda, como o CVV, sem passar pela IA ([`api/src/lib/crisis.js`](api/src/lib/crisis.js)).
- A chave fica em `GROQ_API_KEY`, nas variáveis do Azure Static Web Apps. O plano gratuito aceita, em cada modelo, 100 pedidos por dia e 8 mil tokens por minuto, divididos com os outros apps que usam o Groq. Por isso, `private.ai_models` dá a este app 45 pedidos por dia no `gpt-oss-120b` e, quando eles acabam, 40 no `gpt-oss-20b`. Essa conta é de chamadas ao Groq: uma pergunta à Doutrina em outro idioma gasta três.
- Cada documento é um arquivo em `api/src/data/library`, com `passages` de `ref`, `section`, `text` e, quando a norma mudou, `note`. Só entram textos em domínio público ou com autorização escrita. Os textos do site do Vaticano, como o Catecismo atual e as encíclicas recentes, exigem essa autorização.
- A biblioteca tem o Catecismo de São Pio X (1912) e trechos escolhidos do Catecismo Romano (1566) e de seis encíclicas de Leão XIII. Tudo foi traduzido por IA, do italiano ou de versões antigas em inglês, e precisa de revisão. O campo `omitted` diz o que ficou de fora.
- Nos trechos sem pergunta própria, `heading` guarda, com palavras nossas, as perguntas que o trecho responde. Ele só ajuda a busca e não aparece na tela.
- A pergunta também pode ser gravada, em até 1 minuto. O áudio vira texto em `/api/transcribe` e a pergunta segue sozinha, o que gasta dois pedidos.

### Áudio nas anotações e no plano de vida

- `POST /api/transcribe` recebe até 3 minutos de áudio e devolve o texto, com o `whisper-large-v3-turbo` no Groq. As gravações vão até 10 minutos nas anotações e 5 no plano; o navegador as divide em partes de até 3, cortando nas pausas, e cada parte conta como um pedido. Ele também converte cada parte para WAV mono de 16 kHz ([`utils/voice.ts`](utils/voice.ts)). Nesse formato o tamanho do arquivo diz a duração, que é o que o Groq cobra, e o servidor recusa qualquer outro.
- `POST /api/life-plan` recebe o texto e o plano atual e devolve mudanças sugeridas pelo gpt-oss ([`api/src/lib/life-plan.js`](api/src/lib/life-plan.js)). Com `isRoutine`, a pessoa conta a rotina dela e o modelo sugere um plano inicial; o app só oferece isso com o plano vazio. A função não grava nada: a pessoa confere as mudanças e o app salva as que ela escolher.
- As duas usam a mesma `GROQ_API_KEY` e contam em `consume_ai_request()`, um pedido cada. Um plano por áudio de até 3 minutos gasta dois pedidos, e uma anotação de 10 minutos, quatro. No plano pago, um pedido de qualquer tipo custa menos de US$ 0,004, então 10 mil por mês ficam abaixo de US$ 40. Refaça essa conta ao mudar um modelo ou um limite.
- O áudio fica só na memória e não é guardado pelo app. A gravação funciona no navegador; nos aplicativos nativos, o botão não aparece.

### Assistente para registrar orações

- Na tela Hoje, a pessoa escreve o que rezou ou fez, e o app registra. `POST /api/record` recebe o texto e uma lista de títulos: as práticas do plano, os terços, a Missa, a confissão, as orações do app e as sugestões. O gpt-oss só devolve quais itens da lista ela fez, em que dia e quantas vezes ([`api/src/lib/record.js`](api/src/lib/record.js)). Nenhum texto escrito pela IA aparece na tela.
- O que marcar é decidido no aparelho, por [`utils/record-request.ts`](utils/record-request.ts), com as mesmas regras das telas: um terço marca a prática do plano que espera por ele e conta uma vez só. O registro é feito na hora, e cada um pode ser desfeito.
- Vale para hoje e os 14 dias anteriores. Cada pedido conta um em `consume_ai_request()` e custa menos de US$ 0,002 no plano pago do Groq.

### Busca nas anotações pelo sentido

- `POST /api/notes-search` recebe só o texto da busca e devolve palavras ligadas ao assunto, escolhidas pelo gpt-oss no Groq. O aparelho procura essas palavras nas anotações ([`utils/notes-search.js`](utils/notes-search.js)). As anotações são íntimas e não devem ser enviadas à IA por essa busca.
- Cada busca conta como um pedido em `consume_ai_request()`. Sem a IA, a busca usa só as palavras que a pessoa escreveu.

### Teste fechado do Google Play

- O convite aos testadores fica em `/testers`, e os dois links dele, em [`constants/android-test.ts`](constants/android-test.ts). Sem o grupo, a página diz que as inscrições não abriram, e o convite em Meu espaço não aparece. Sem o link do Google Play, ela avisa que o app ainda não pode ser instalado.
- Os e-mails dos testadores ficam em um Grupo do Google, indicado como lista de testadores no Play Console, e não passam pelo banco do app. Se um dia forem guardados aqui, atualize a política de privacidade e a exclusão de dados.
- Quando o Google liberar a produção, esvazie os dois links.

### Vídeos de como usar

- A página `/how-to-use` toca os vídeos, e cada pessoa pode baixá-los, compartilhá-los ou enviar o link de um deles, sem conta. Para acrescentar um, ponha `<id>.mp4` e a capa `<id>.jpg` em [`public/videos`](public/videos) e inclua-o em [`constants/how-to-use-videos.ts`](constants/how-to-use-videos.ts).
- Use MP4 com H.264 e AAC, de até 10 MB cada um: o plano gratuito do Azure Static Web Apps limita o site a 250 MB.
- Os vídeos só existem no site: nos aplicativos nativos, a página não aparece em Meu espaço.

### Doações por Pix

- O cartão no início da tela Hoje ([`components/pix-donation-card.web.tsx`](components/pix-donation-card.web.tsx)) mostra o QR Code e o código "copia e cola". Ele só existe no site: os aplicativos nativos não o recebem, porque as lojas têm regras próprias para doações.
- A chave, o nome do titular e a cidade ficam em [`constants/donation.ts`](constants/donation.ts). Enquanto faltar um deles, o cartão não aparece. Só preencha com uma chave já cadastrada no banco, e faça um Pix de teste depois de publicar.

### Aplicativo Android

- O fluxo **Android** do GitHub Actions gera um APK e abre o app em um emulador quando `app.json` ou as dependências mudam. Ele também pode ser iniciado à mão, em Actions. O APK serve para testar em um celular, não para a loja.
- O pacote da loja sai do serviço da Expo, na conta `serviamapps`: em Actions, rode o fluxo **Expo build** com o perfil `production`. O perfil `preview` gera um APK, e `status` mostra como estão as últimas gerações. O número da versão sobe sozinho e a chave de assinatura fica guardada na Expo.
- Esse fluxo precisa do segredo `EXPO_TOKEN` no GitHub, com um token de acesso criado na Expo. Nunca ponha o token no código.
- O identificador `br.com.santificaivos.app` não pode mudar depois da publicação.
- O backup automático do Android fica desligado (`allowBackup`), porque levaria o exame de consciência para o Google Drive.

### Permissão e denúncia da IA

- Tudo o que envia algo à IA fica dentro de [`AiConsent`](components/ai-consent.tsx), que pede a permissão da pessoa. Um recurso novo de IA precisa dele e, se mostrar um texto gerado, de [`ReportAnswer`](components/report-answer.tsx).
- As denúncias ficam na tabela `ai_reports`. O app só grava; a leitura é pelo [painel do Supabase](https://supabase.com/dashboard/project/chzlmjsqkfjywnwoakzh/editor).

### Registro de erros

- Os erros das telas e das Azure Functions vão para `monitoring.app_errors`, pela função `report_error()`. O painel do dono lê essa tabela e depende do nome dela, das colunas e dos valores `tela` e `servidor` em `source`.
- O texto de um erro pode repetir o que a pessoa escreveu. Por isso, só vão para a tabela o rótulo escrito no código, o tipo e o código do erro e a posição no arquivo, escolhidos por [`summarizeError()`](api/src/lib/error-summary.js). O rótulo nunca pode ter dados da pessoa.
- Nas telas, use `logFailure()` ([`utils/error-report.ts`](utils/error-report.ts)) no lugar de `console.warn`. Nas funções, use `await logError()` ([`api/src/lib/error-report.js`](api/src/lib/error-report.js)) no lugar de `context.error`. Falhas de internet no aparelho e erros em desenvolvimento não são registrados.
- O banco aceita por dia 200 erros de cada origem e 20 iguais, e o `pg_cron` apaga os de mais de 30 dias. Como o app funciona sem conta, qualquer pessoa pode chamar `report_error()`: trate o que está na tabela como texto sem confiança.

### Recursos oficiais do Vaticano

- Acesse diretamente o portal [vatican.va](https://www.vatican.va/content/vatican/pt.html) para consultar constituições apostólicas, homilias e documentos litúrgicos da Santa Sé, preservando a experiência original publicada pelo Vaticano.
- As notícias em português do [vaticannews.va](https://www.vaticannews.va/pt.html) são abertas no navegador do dispositivo, evitando bloqueios de incorporação e seguindo as diretrizes canônicas de uso dos portais oficiais.

### Fluxo da Liturgia Diária (Canção Nova)

- Sincronização diária com [liturgia.cancaonova.com](https://liturgia.cancaonova.com/pb/) garantindo que leituras, salmos e orações sigam a publicação oficial disponibilizada pela comunidade Canção Nova.
- Implementamos cache local apenas para uso offline de curto prazo e exibimos aviso sobre a procedência da fonte em todas as telas relacionadas.

### Santo do Dia com cache e créditos

- Dados carregados de portais autorizados (ex.: [Canção Nova](https://santo.cancaonova.com/)) e armazenados por 24 horas. Após esse período, uma nova requisição é realizada e os créditos são mantidos visíveis no card do santo.
- Implementamos fallback para quando não há conteúdo atualizado, exibindo mensagem amigável e link direto para a fonte.

### Horários de missa e confissões

- A tela **Missas e Confissões** lê `GET /api/mass-times`, que obtém os horários de [missadiariabh.com](https://www.missadiariabh.com/missadiaria), mantido por Bárbara Drummond e colaboradores. A cobertura é Belo Horizonte, com algumas igrejas de Nova Lima.
- A função consulta o site no máximo duas vezes por dia por instância e guarda o resultado em memória. Se o site falhar, ela continua servindo a última cópia válida; sem cópia, responde 502 e a tela mostra o link do site.
- O site não tem API. O leitor em `api/src/lib/mass-times.js` depende do formato das páginas e recusa o resultado quando encontra horários de menos, em vez de mostrar uma lista incompleta.
- O crédito e a data de atualização da fonte aparecem no topo da tela.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
