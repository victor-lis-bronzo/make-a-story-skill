/* data.js: gerado pelo /review-runner a partir das issues do GitHub. Este é um EXEMPLO fictício (padaria Crumb & Co).
   Contrato completo: references/data-contract.md
   lang ('pt'|'en'), project{name,repo}, source{kind,label,command}, runId (namespace do localStorage/IndexedDB),
   issues[]{n,title,url,labels[],summary[],criteria[],prereq?,steps[]{do,expect}} */
window.REVIEW_DATA = {
  runId: 'crumb-pre-orders-138-145',
  lang: 'pt',                           // 'pt' ou 'en': idioma da interface, igual ao das issues
  generatedAt: '2026-12-16',
  project: { name: 'Crumb & Co · Pré-pedidos', repo: 'crumb-co/pre-orders' },
  source: { kind: 'Intervalo', label: '#138 a #145', command: '/review-runner #138-#145' },
  issues: [
    {
      n: 138, title: 'Mostrar vagas restantes por item no checkout',
      url: 'https://github.com/crumb-co/pre-orders/issues/138', labels: ['feature', 'checkout'],
      summary: [
        'Hoje o checkout só diz "Sábado lotado" quando o dia enche. Lena não sabe se 2 pães ainda cabem ou se o dia acabou de vez.',
        'Depois desta issue, ao escolher o dia de retirada, cada item mostra quantas unidades ainda cabem ("restam 2 de 4 sourdoughs").'
      ],
      criteria: ['Cada item do carrinho mostra as vagas restantes do dia escolhido.', 'O texto muda ao trocar o dia de retirada.', 'Item sem vagas aparece como "esgotado neste dia".'],
      prereq: 'Dia de teste: sábado com 118 de 120 vagas já preenchidas (seed "sabado-quase-lotado").',
      steps: [
        { do: 'Entre como Lena e adicione 4 sourdoughs e 6 croissants ao carrinho.', expect: 'Carrinho mostra os 2 itens com as quantidades escolhidas.' },
        { do: 'Escolha sábado como dia de retirada.', expect: 'Sourdough mostra "restam 2 de 4"; croissants mostram "cabem os 6".' },
        { do: 'Troque a retirada para domingo.', expect: 'Os avisos de vagas somem ou mudam para os números de domingo.' },
        { do: 'Volte para sábado e aumente os sourdoughs para 5.', expect: 'O aviso passa a "restam 2 de 5" e o botão de finalizar continua visível.' }
      ]
    },
    {
      n: 139, title: 'Corrigir capacidade contada por pedido em vez de por item',
      url: 'https://github.com/crumb-co/pre-orders/issues/139', labels: ['bug', 'capacidade'],
      summary: [
        'O limite diário compara o número de pedidos, não o de itens. Maya aceitou 4 sourdoughs com apenas 2 vagas e faltou pão no sábado às 07:00.',
        'A correção reserva a capacidade por item, de forma atômica, e recusa o que passa do limite.'
      ],
      criteria: ['A capacidade é debitada por item, não por pedido.', 'Dois pedidos simultâneos não ultrapassam o limite.', 'Ao exceder, o checkout informa quantas vagas restam.'],
      prereq: 'Duas abas/sessões abertas, uma como Lena e outra como Sam.',
      steps: [
        { do: 'Com sábado em 118/120, faça um pedido de 2 baguetes como Sam.', expect: 'Pedido aceito. O painel da padaria mostra 120/120.' },
        { do: 'Na outra sessão, peça 1 baguete para sábado como Lena.', expect: 'Checkout recusa e diz "sábado esgotado".' },
        { do: 'Zere o dia (seed) e envie os dois pedidos de 2 itens ao mesmo tempo.', expect: 'No máximo um é aceito quando só cabe um; a contagem nunca passa de 120.' },
        { do: 'Peça 4 sourdoughs com 2 vagas.', expect: 'Mensagem "só restam 2 para sábado" e nada é cobrado.' },
        { do: 'Confira o painel da padaria depois dos testes.', expect: 'Total de itens do dia bate com a soma dos pedidos aceitos.' }
      ]
    },
    {
      n: 140, title: 'Lembrete de retirada por e-mail 24h antes',
      url: 'https://github.com/crumb-co/pre-orders/issues/140', labels: ['feature', 'notificações'],
      summary: [
        'Theo perde pedidos de fim de semana porque o cliente esquece o dia da retirada. A issue envia um e-mail 24 horas antes, com horário e endereço da loja.',
        'O cliente pode desativar o lembrete no perfil.'
      ],
      criteria: ['E-mail enviado 24h antes da retirada.', 'Contém itens, horário e endereço.', 'Quem desativou o lembrete não recebe.'],
      prereq: 'Caixa de e-mail de teste (Mailpit) ligada em localhost.',
      steps: [
        { do: 'Crie um pedido de Lena para amanhã às 10:00.', expect: 'Pedido confirmado. Nenhum lembrete ainda.' },
        { do: 'Rode o job de lembretes (comando "reminders:run --now").', expect: 'Um e-mail chega ao Mailpit para a Lena.' },
        { do: 'Abra o e-mail e confira o conteúdo.', expect: 'Itens, horário 10:00 e endereço da loja aparecem corretos.' },
        { do: 'Desative o lembrete no perfil da Lena e rode o job de novo.', expect: 'Nenhum e-mail novo é enviado.' },
        { do: 'Rode o job duas vezes seguidas com o lembrete ativo.', expect: 'Só um e-mail por pedido, sem duplicar.' }
      ]
    },
    {
      n: 142, title: 'Permitir pedido parcial quando o dia de retirada esgota',
      url: 'https://github.com/crumb-co/pre-orders/issues/142', labels: ['feature', 'checkout', 'prioridade'],
      summary: [
        'Quando o pedido não cabe no dia, o checkout rejeita tudo. Lena queria 4 sourdoughs e 6 croissants; só 2 sourdoughs cabiam, mas ela saiu do app e comprou pão no mercado.',
        'Com esta issue, o cliente fica com o que cabe no dia escolhido e move o resto para o próximo dia com vaga, pagando uma vez só.'
      ],
      criteria: ['Checkout mostra quanto de cada item cabe no dia.', 'O cliente divide o pedido: o que cabe fica, o resto vai para o próximo dia com vaga.', 'O painel mostra o pedido dividido como um cliente com duas retiradas.'],
      prereq: 'Sábado em 118/120 e domingo livre.',
      steps: [
        { do: 'Como Lena, monte 4 sourdoughs e 6 croissants para sábado.', expect: 'Checkout diz "2 de 4 sourdoughs e os 6 croissants cabem no sábado".' },
        { do: 'Toque em "dividir o restante".', expect: 'Os 2 sourdoughs restantes vão para domingo, com horário de retirada próprio.' },
        { do: 'Finalize e pague.', expect: 'Uma única cobrança e uma única confirmação listando as duas retiradas.' },
        { do: 'Abra o painel da Maya.', expect: 'Lena aparece como um cliente com duas retiradas (sábado e domingo).' },
        { do: 'Repita com domingo também lotado.', expect: 'O app sugere segunda ou deixa Lena escolher o dia; nunca falha em silêncio.' }
      ]
    },
    {
      n: 143, title: 'Painel da padaria: agrupar retiradas do mesmo cliente',
      url: 'https://github.com/crumb-co/pre-orders/issues/143', labels: ['feature', 'painel'],
      summary: [
        'Maya vê a lista de retiradas por pedido. Quando um cliente tem pedidos em dias diferentes, ela o enxerga como duas pessoas e confere duas vezes.',
        'A issue agrupa as retiradas por cliente, com um resumo por dia.'
      ],
      criteria: ['A lista de retiradas agrupa por cliente.', 'Cada grupo mostra os dias e os itens.', 'Filtrar por dia mostra só as retiradas daquele dia.'],
      steps: [
        { do: 'Abra o painel como Maya e vá para "Retiradas da semana".', expect: 'Lista agrupada por cliente.' },
        { do: 'Localize a Lena (pedido dividido sábado/domingo).', expect: 'Um único grupo "Lena" com duas linhas de retirada.' },
        { do: 'Filtre por sábado.', expect: 'Só aparece a retirada de sábado da Lena e dos demais clientes do dia.' },
        { do: 'Limpe o filtro e ordene por horário.', expect: 'A ordem muda, mas o agrupamento por cliente é mantido.' }
      ]
    },
    {
      n: 144, title: 'Lista de espera para dias esgotados',
      url: 'https://github.com/crumb-co/pre-orders/issues/144', labels: ['feature', 'checkout'],
      summary: [
        'Quando um dia esgota, quem queria comprar não tem como avisar a padaria. Sam encomenda para o escritório toda sexta e desiste se o sábado está cheio.',
        'A issue permite entrar numa lista de espera e ser avisado se uma vaga abrir (cancelamento).'
      ],
      criteria: ['Dia esgotado oferece "avisar se abrir vaga".', 'Cancelamento libera a vaga para o primeiro da fila.', 'O cliente recebe aviso com prazo para confirmar.'],
      prereq: 'Sábado em 120/120 e um pedido cancelável.',
      steps: [
        { do: 'Como Sam, tente pedir 2 baguetes para sábado lotado.', expect: 'Aparece a opção "Avisar se abrir vaga".' },
        { do: 'Entre na lista de espera.', expect: 'Confirmação com a posição na fila.' },
        { do: 'Como Maya, cancele um pedido de sábado de 2 itens.', expect: 'A vaga é liberada e o Sam recebe um aviso.' },
        { do: 'Como Sam, abra o aviso e confirme dentro do prazo.', expect: 'Pedido criado para sábado com as 2 baguetes.' }
      ]
    },
    {
      n: 145, title: 'Cancelar uma das retiradas de um pedido dividido',
      url: 'https://github.com/crumb-co/pre-orders/issues/145', labels: ['bug', 'pedidos'],
      summary: [
        'Se Lena cancela a retirada de sábado de um pedido dividido, hoje o sistema cancela tudo ou não deixa cancelar. Faltou decidir o que acontece com o domingo e com o reembolso.',
        'A issue permite cancelar só uma das retiradas e reembolsar apenas a parte cancelada.'
      ],
      criteria: ['O cliente cancela uma retirada sem afetar a outra.', 'O reembolso cobre só os itens cancelados.', 'O painel reflete a mudança imediatamente.'],
      prereq: 'Depende da #142: precisa de um pedido já dividido.',
      steps: [
        { do: 'Abra o pedido dividido da Lena em "Meus pedidos".', expect: 'Duas retiradas listadas, cada uma com botão "cancelar".' },
        { do: 'Cancele só a de sábado.', expect: 'Pedido passa a ter uma retirada (domingo).' },
        { do: 'Confira o reembolso.', expect: 'Valor reembolsado = itens de sábado; domingo continua pago.' },
        { do: 'Abra o painel como Maya.', expect: 'Lena aparece só com a retirada de domingo; sábado liberou as vagas.' }
      ]
    }
  ]
};
