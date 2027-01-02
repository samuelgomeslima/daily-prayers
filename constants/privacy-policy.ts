type PolicySection = { title: string; paragraphs: string[]; items?: string[] };

// The policy describes what the code does. Whoever changes what the app stores, or sends to
// another service, must update the text and the date here, and the data forms of the stores.
export const PRIVACY_UPDATED_ON = '2027-01-02';

export const PRIVACY_POLICY: PolicySection[] = [
  {
    title: 'Em resumo',
    paragraphs: [
      'Você pode usar o app sem conta. Com uma conta, o app guarda o que você marca e anota para mostrar em qualquer aparelho. Ele não vende dados, não mostra anúncios e não usa ferramentas de rastreamento.',
    ],
  },
  {
    title: 'O que fica na sua conta',
    paragraphs: [
      'Estes dados revelam sua religião, e a lei os trata como sensíveis. Por isso, o app só os guarda na conta com o seu consentimento, dado ao criá-la, e apenas para mostrá-los a você e fazer o app funcionar.',
    ],
    items: [
      'Seu e-mail e sua senha, que é guardada de forma cifrada e ninguém consegue ler.',
      'Suas anotações.',
      'Os terços que você rezou, com data e hora, e as orações marcadas em cada dia.',
      'Seu plano de vida e o que você cumpriu dele.',
      'Os dias em que você foi à missa.',
      'As datas das suas confissões e se o lembrete está ligado. Os pecados nunca vão para a conta.',
      'As novenas das quais você quer receber lembrete, com o nome e a data da festa das que você adicionar.',
      'O número da sua conversa com o bot do Telegram, se você o conectar para receber lembretes, e quando cada lembrete foi enviado.',
      'As respostas da IA que você denunciar, com o seu comentário. Na Doutrina, a pergunta vai junto. Quem mantém o app lê essas denúncias.',
      'Quantas vezes por dia você usou a IA, para respeitar o limite de uso.',
    ],
  },
  {
    title: 'O que fica só no aparelho',
    paragraphs: [],
    items: [
      'O exame de consciência: o que você marcou e escreveu nele nunca sai do aparelho.',
      'O idioma e o tema escolhidos, a sua permissão para o uso da IA e a última retrospectiva de cada mês.',
      'Uma cópia do que você marca, para o app funcionar sem internet. Sem conta, ela fica só ali. Se você entrar em uma conta nesse aparelho, ela passa para essa conta.',
    ],
  },
  {
    title: 'O que vai para a inteligência artificial',
    paragraphs: [
      'Alguns recursos usam a IA de uma empresa externa, a Groq, dos Estados Unidos. O app pede sua permissão antes do primeiro uso, e você pode retirá-la em Configurações. Eles só enviam algo quando você os usa. O app não envia seu nome nem seu e-mail à Groq, e o servidor do app não guarda o conteúdo enviado.',
    ],
    items: [
      'Doutrina: a pergunta que você escreveu ou gravou.',
      'Assistente da tela Hoje: o que você escreve nele e os nomes e os dias das práticas do seu plano, para saber o que registrar.',
      'Áudio: a gravação, para virar texto.',
      'Plano de vida por áudio: o texto da gravação e o seu plano atual.',
      'Busca nas anotações pelo sentido: só as palavras da busca. As anotações não são enviadas.',
      'Retrospectiva do mês: quantidades de orações, terços e missas, e os nomes das orações mais rezadas. Anotações e confissões não são enviadas.',
    ],
  },
  {
    title: 'Quem mais trata os dados',
    paragraphs: [
      'O app usa estes serviços, que tratam os dados para ele funcionar:',
    ],
    items: [
      'Supabase: guarda as contas e os dados, em servidores no Brasil.',
      'Microsoft Azure: hospeda o site e o servidor do app.',
      'Groq: processa os pedidos de IA. Pelas regras dela, os pedidos não são guardados por padrão, mas podem ficar por até 30 dias, nos Estados Unidos, para investigar falhas ou abusos.',
      'Telegram: só se você conectar o bot. Ele entrega os lembretes de confissão e de novenas, com o nome de cada novena, e recebe o que você escrever ao bot. Essas conversas ficam nos servidores do Telegram, fora do Brasil. Para parar, desconecte em Configurações ou envie /parar ao bot.',
    ],
  },
  {
    title: 'Segurança e registros técnicos',
    paragraphs: [
      'Os dados trafegam cifrados, e o banco só permite que cada pessoa leia o que é dela. O responsável pelo app administra o banco e tem acesso técnico a ele.',
      'Como em qualquer site, o Supabase e a Microsoft podem registrar o endereço IP e a hora de cada acesso, pelo prazo que cada um define.',
      'Quando algo falha, o app registra no banco a hora, a tela ou a função em que aconteceu e o tipo do erro, para que possa ser corrigido. Esse registro não diz quem você é nem contém o que você escreveu, e é apagado depois de 30 dias.',
    ],
  },
  {
    title: 'Por quanto tempo',
    paragraphs: [
      'Os dados ficam na conta até você apagá-los ou excluir a conta. A exclusão apaga tudo do banco na hora e não pode ser desfeita. Em outro aparelho em que você usava a conta, apague também os dados do app ou do navegador.',
    ],
  },
  {
    title: 'Seus direitos',
    paragraphs: [
      'Você pode ver e apagar seus dados no próprio app. Para retirar o consentimento, exclua a conta em Minha conta. A Lei Geral de Proteção de Dados também garante o direito de pedir acesso, correção, cópia e informações sobre o uso dos seus dados, e de reclamar à Autoridade Nacional de Proteção de Dados (ANPD).',
    ],
  },
  {
    title: 'Crianças',
    paragraphs: [
      'Menores de 12 anos só devem criar uma conta com a autorização da mãe, do pai ou do responsável legal.',
    ],
  },
  {
    title: 'Links e mudanças',
    paragraphs: [
      'O app abre sites de outras pessoas, como o da Canção Nova, o do Vaticano e o Google Maps. Cada um tem a própria política.',
      'Se esta política mudar, a data no início da página muda também.',
    ],
  },
];
