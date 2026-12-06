/* Guia dos Pais — Sementinhas da Palavra
 * O mesmo conteúdo aparece dentro do app (aba Guia) e no PDF para imprimir.
 */
window.GUIA = [
  {
    id: 'proposito', emoji: '🌱', titulo: 'Por que ensinar a Palavra em casa',
    html: `
      <p>Os pais são os primeiros pastores dos filhos. A igreja é uma grande parceira, mas é na rotina da família, no café da manhã, no carro e antes de dormir, que a fé cria raízes.</p>
      <blockquote>"Estas palavras que hoje te ordeno estarão no teu coração; tu as inculcarás a teus filhos e delas falarás assentado em tua casa, andando pelo caminho, ao deitar-te e ao levantar-te." <cite>Deuteronômio 6:6-7</cite></blockquote>
      <p>Os <b>Sementinhas da Palavra</b> são cards de pergunta e resposta curtas, baseados nos quatro Evangelhos. No centro de tudo estão <b>Jesus</b>, <b>Deus Pai</b>, o <b>Espírito Santo</b> e a <b>Palavra de Deus</b>. O objetivo é que a criança saiba responder com as próprias palavras quem é Deus, quem é Jesus, o que Ele fez por nós e como o Espírito Santo nos ajuda.</p>
      <p>Você não precisa ser teólogo. O conteúdo está pronto, cada card tem a referência bíblica e uma dica curta para você. Basta alguns minutos por dia, constância e muito carinho.</p>`
  },
  {
    id: 'como-aprendem', emoji: '🧠', titulo: 'Como as crianças pequenas memorizam',
    html: `
      <p>Alguns princípios simples, comprovados pela pesquisa sobre aprendizagem infantil, guiam todo o app:</p>
      <ul>
        <li><b>Perguntar antes de mostrar.</b> Quando a criança tenta lembrar (mesmo errando), a memória fica muito mais forte do que quando ela só escuta. Por isso o card mostra primeiro a pergunta e a figura, e a resposta só depois.</li>
        <li><b>Repetição espaçada.</b> Revisar um pouco a cada dia, com intervalos que vão aumentando (1 dia, 2, 4, 7, 14, 30...), é o jeito mais eficiente de guardar algo para sempre. O app calcula esses intervalos sozinho.</li>
        <li><b>Pouco tempo, muitas vezes.</b> A atenção de uma criança dura, em média, de 2 a 5 minutos por ano de idade. Cinco minutos todos os dias valem mais do que uma hora no domingo.</li>
        <li><b>Imagem + palavra + gesto.</b> A criança lembra melhor quando vê uma figura, ouve a frase e faz um gesto junto (dedo para cima em "um só Deus", mão no coração em "amar a Deus").</li>
        <li><b>Emoção boa fixa a memória.</b> Riso, abraço, comemoração e voz animada fazem o cérebro marcar aquilo como importante. Medo e pressão fazem o contrário.</li>
        <li><b>O sono guarda o que foi aprendido.</b> Durante o sono o cérebro consolida a memória. Uma revisão rapidinha antes de dormir é ouro.</li>
        <li><b>Do concreto para o abstrato.</b> Primeiro a criança guarda a frase ("Jesus é o Filho de Deus"); o entendimento profundo vem com o tempo. Não se preocupe se ela ainda não entende tudo.</li>
      </ul>
      <p>As perguntas e respostas estão em <b>letras maiúsculas (letra de forma)</b> nos cards impressos, que é a primeira letra que as crianças aprendem na escola no Brasil. Assim, com o tempo, ela começa a reconhecer as palavras sozinha.</p>`
  },
  {
    id: 'quantos', emoji: '🔢', titulo: 'Quantos cards por dia (por idade)',
    html: `
      <table>
        <thead><tr><th>Idade</th><th>Cards novos por dia</th><th>Revisões por dia</th><th>Tempo total</th></tr></thead>
        <tbody>
          <tr><td>2 a 3 anos</td><td>1</td><td>até 5</td><td>3 a 5 min</td></tr>
          <tr><td>4 a 5 anos</td><td>2</td><td>até 8</td><td>5 a 8 min</td></tr>
          <tr><td>6 a 8 anos</td><td>3</td><td>até 12</td><td>8 a 12 min</td></tr>
        </tbody>
      </table>
      <ul>
        <li>O app já sugere esses números quando você escolhe a idade em <b>Ajustes</b>. Você pode mudar a qualquer momento.</li>
        <li><b>Regra de ouro:</b> pare enquanto a criança ainda está gostando. É melhor terminar com "quero mais!" do que com choro.</li>
        <li>Pratique pelo menos <b>5 dias por semana</b>. Um dia de descanso não atrapalha; o app reorganiza as revisões.</li>
        <li>Se a criança errar muito (o painel mostra menos de 60% de acertos), <b>diminua os cards novos</b> por uma semana e foque nas revisões e no modo Assistir.</li>
        <li>Se ela acertar quase tudo (mais de 85%) e estiver animada, aumente 1 card novo por dia.</li>
      </ul>`
  },
  {
    id: 'horarios', emoji: '⏰', titulo: 'Os melhores horários',
    html: `
      <ul>
        <li><b>☀️ De manhã (o momento principal).</b> Logo depois de acordar ou no café da manhã a criança está descansada e atenta. Troque os vídeos da manhã por 5 minutos de cards: comece com o modo <b>Assistir</b> e depois faça as perguntas.</li>
        <li><b>🌙 Antes de dormir (a melhor revisão).</b> Revise 2 ou 3 cards já conhecidos e ore juntos. O sono ajuda a fixar.</li>
        <li><b>🚗 No carro ou na fila.</b> Faça perguntas de cabeça, sem tela: "Quem é Jesus?". É ótimo para cards dominados.</li>
        <li><b>🍽️ Nas refeições.</b> Agradeçam juntos antes de comer (card "O que Jesus fazia antes de comer?") e pergunte um card no fim.</li>
        <li><b>🛁 Momentos-gancho.</b> No banho, lembre do rio Jordão; vendo passarinhos, lembre que Deus cuida deles. Ligar o card à vida real é o que mais grava.</li>
      </ul>
      <p><b>Evite:</b> quando a criança está com fome, com sono, no meio de uma birra, ou quando você está com pressa. Um momento tenso ensina que "Bíblia é chato".</p>`
  },
  {
    id: 'roteiro', emoji: '📋', titulo: 'Roteiro de um momento de 5 minutos',
    html: `
      <ol>
        <li><b>Oração curtinha (20 s).</b> "Senhor Jesus, ensina a gente a te conhecer. Amém!"</li>
        <li><b>Revisão (2 min).</b> No app, toque em <b>Começar</b>. Leia a pergunta com voz animada (ou toque 🔊). <b>Espere 5 segundos</b> em silêncio: esse tempinho de pensar é onde a mágica acontece. Se ela não lembrar, dê uma pista: a primeira sílaba, um gesto ou a figura. Depois mostre a resposta e peça para ela repetir.</li>
        <li><b>Card novo (1 min).</b> Conte a história em 2 ou 3 frases (a dica do card ajuda), mostre a figura, diga a resposta e façam o <b>eco</b>: você fala, ela repete, três vezes, com um gesto.</li>
        <li><b>Brincadeira (1 min).</b> Jogue uma rodada de "Qual é a figura?" ou assista aos cards do dia.</li>
        <li><b>Aplicação e comemoração (30 s).</b> Pergunte "Como você pode fazer isso hoje?", dê um abraço e comemore as estrelinhas.</li>
      </ol>
      <p>Depois de cada card, toque no botão que representa como foi (veja "Como avaliar no app"). É assim que o app sabe quando mostrar aquele card de novo.</p>`
  },
  {
    id: 'tecnicas', emoji: '🎯', titulo: 'Técnicas que ajudam a memorizar',
    html: `
      <ul>
        <li><b>Eco:</b> você diz a resposta, a criança repete. Depois troque: ela pergunta e você responde (crianças adoram ser "a professora").</li>
        <li><b>Gestos:</b> invente um gesto para cada resposta. Ex.: "Doze" = mostrar as mãos e mais dois dedos; "Ele ressuscitou!" = pular com os braços para cima.</li>
        <li><b>Complete a frase:</b> "Jesus disse: Eu sou a luz do..." e espere ela completar: "mundo!".</li>
        <li><b>Ritmo e música:</b> cante a resposta numa melodia conhecida. Ritmo gruda na memória.</li>
        <li><b>Voz engraçada:</b> sussurrando, voz de gigante, voz de passarinho. Repetir fica divertido.</li>
        <li><b>Objetos concretos:</b> uma lanterna para "luz do mundo", pão para "pão da vida", uma pedra para "casa na rocha".</li>
        <li><b>Card do dia na geladeira:</b> com os cards impressos, deixe um card à vista e pergunte várias vezes no dia.</li>
        <li><b>Elogie o esforço, não só o acerto:</b> "Você pensou direitinho!" ensina a criança a não desistir.</li>
      </ul>`
  },
  {
    id: 'avaliar', emoji: '✅', titulo: 'Como avaliar no app',
    html: `
      <p>Depois de mostrar a resposta, toque no botão que descreve o que aconteceu. Seja honesto: a avaliação não é nota, é só para o app saber quando repetir.</p>
      <table>
        <thead><tr><th>Botão</th><th>Quando usar</th><th>O que o app faz</th></tr></thead>
        <tbody>
          <tr><td>😟 Não lembrou</td><td>Não respondeu ou respondeu errado.</td><td>Repete no mesmo dia e recomeça o ciclo.</td></tr>
          <tr><td>🤔 Com ajuda</td><td>Precisou de pista (sílaba, gesto, figura).</td><td>Mostra de novo amanhã.</td></tr>
          <tr><td>😊 Acertou</td><td>Respondeu sozinho, pensando um pouco.</td><td>Aumenta o intervalo (2, 4, 7, 14 dias...).</td></tr>
          <tr><td>🤩 Fácil!</td><td>Respondeu na hora, com segurança.</td><td>Pula um degrau: intervalo maior.</td></tr>
        </tbody>
      </table>
      <p><b>Estágios de cada card:</b> 🆕 Novo → 🌱 Aprendendo → 🌿 Firme → 🌳 Dominado (quando o intervalo chega a 7 dias ou mais). Um card dominado ainda volta de vez em quando, para não ser esquecido.</p>`
  },
  {
    id: 'progresso', emoji: '📈', titulo: 'Como ler o painel de progresso',
    html: `
      <ul>
        <li><b>Nível da criança:</b> 🌱 Sementinha → 🌿 Brotinho → 🪴 Plantinha → 🌳 Arvorezinha → 🍎 Árvore frutífera → 🌟 Luz do mundo. Sobe conforme os cards são dominados.</li>
        <li><b>Taxa de acerto (7 dias):</b> soma de "Acertou" e "Fácil". Entre 70% e 90% é o ponto ideal: desafiador, mas gostoso.</li>
        <li><b>Por trilha:</b> mostra onde a criança está mais firme e onde precisa de reforço.</li>
        <li><b>Precisa de atenção:</b> os cards que ela mais esqueceu ou precisou de ajuda. Use o modo Assistir com eles, invente um gesto novo ou ligue a história a algo do dia a dia.</li>
        <li><b>Aprendeu fácil:</b> as verdades que já estão no coração. Comemore!</li>
        <li><b>Recomendações:</b> o app sugere ajustes automáticos conforme o desempenho (diminuir ou aumentar cards novos, focar numa trilha).</li>
      </ul>
      <p><b>Sinais de sobrecarga:</b> choro, "não quero", acerto abaixo de 60%. Diminua para 1 card novo, faça só revisões por alguns dias e use mais o modo Assistir.<br>
      <b>Sinais para avançar:</b> pede para brincar, acerta acima de 85%, responde fora do momento dos cards.</p>`
  },
  {
    id: 'telas', emoji: '📱', titulo: 'Telas com sabedoria',
    html: `
      <p>A Sociedade Brasileira de Pediatria recomenda <b>evitar telas antes dos 2 anos</b> e, <b>de 2 a 5 anos, no máximo 1 hora por dia, sempre com um adulto junto</b>. Por isso:</p>
      <ul>
        <li>Use o app <b>junto com a criança</b>, nunca como babá eletrônica. Ele foi feito para ser conduzido por você.</li>
        <li>Para crianças menores de 3 anos, prefira os <b>cards impressos</b> e use o celular só para você acompanhar o progresso.</li>
        <li>O modo <b>Assistir</b> é curto de propósito (5 a 10 cards). Depois, desligue a tela e façam as perguntas olho no olho.</li>
        <li>Deixe o celular no modo "não perturbe" durante o momento dos cards.</li>
      </ul>`
  },
  {
    id: 'coracao', emoji: '💛', titulo: 'Coração antes da cabeça',
    html: `
      <p>Decorar não é o fim; é o começo. O alvo é que a criança <b>conheça e ame a Jesus</b>.</p>
      <ul>
        <li><b>Fale do evangelho com simplicidade e alegria:</b> Deus nos ama; o pecado nos separa dele; Jesus morreu e ressuscitou para nos salvar; quem crê em Jesus é perdoado, recebe o Espírito Santo e vive com Ele para sempre.</li>
        <li><b>Nunca use a fé como ameaça ou castigo</b> ("Jesus não gosta de você quando..."). A criança precisa associar Deus a amor, verdade e segurança.</li>
        <li><b>Seja o exemplo:</b> deixe seu filho ver você orando, lendo a Bíblia e pedindo perdão.</li>
        <li><b>Ore pelo seu filho</b> e com ele. A memorização planta; quem faz crescer é Deus (1 Coríntios 3:6).</li>
        <li><b>Converse quando ele perguntar.</b> Dúvidas são ótimas. Se não souber responder, diga "Vamos descobrir juntos na Bíblia" ou pergunte ao pastor.</li>
        <li><b>Leve à igreja</b> com alegria: o Espírito Santo também age por meio da família da fé.</li>
      </ul>`
  },
  {
    id: 'plano', emoji: '🗓️', titulo: 'Plano das primeiras 4 semanas',
    html: `
      <table>
        <thead><tr><th>Semana</th><th>Foco</th><th>Dica</th></tr></thead>
        <tbody>
          <tr><td>1</td><td>Trilha <b>Deus, nosso Pai</b> + criar o hábito</td><td>Mesmo horário todo dia. Comece com 1 card novo.</td></tr>
          <tr><td>2</td><td>Trilha <b>Jesus nasceu</b></td><td>Inclua o modo Assistir de manhã e uma revisão à noite.</td></tr>
          <tr><td>3</td><td>Trilha <b>Jesus chama amigos</b></td><td>Comece o jogo "Qual é a figura?". Ajuste os cards novos pelo painel.</td></tr>
          <tr><td>4</td><td>Trilha <b>A cruz e a vida nova</b></td><td>Conte o evangelho completo com os cards da Páscoa. Comemore o 1º mês!</td></tr>
        </tbody>
      </table>
      <p>Depois siga as trilhas na ordem (o app faz isso sozinho no modo "Seguir a ordem"). Quando a criança dominar boa parte dos Evangelhos, novas trilhas com outros livros da Bíblia podem ser adicionadas.</p>`
  },
  {
    id: 'impressos', emoji: '🖨️', titulo: 'Usando os cards impressos',
    html: `
      <ul>
        <li><b>Papel:</b> papel cartão ou couché fosco de <b>240 g a 300 g</b>. Na gráfica, peça "impressão colorida em papel cartão, frente e verso, sem margem" (o arquivo de verso é opcional).</li>
        <li><b>Tamanhos:</b> o arquivo <b>GRANDE</b> (4 por folha A4, 9,5 × 13,5 cm) é o melhor para crianças pequenas verem a figura. O <b>PADRÃO</b> (9 por folha, tamanho de baralho 6,3 × 8,8 cm) é mais fácil de guardar e levar na bolsa.</li>
        <li><b>Frente e verso:</b> imprima as folhas de frente e, no verso, as folhas "VERSO" (virar pela borda longa). Se a gráfica não fizer frente e verso, imprima só a frente.</li>
        <li><b>Cortar:</b> corte pelas linhas cinza finas. A borda colorida tem folga, então pequenos desvios não aparecem.</li>
        <li><b>Plastificar:</b> recomendado para crianças pequenas (resiste a babas e dedinhos). Cantos arredondados evitam machucados.</li>
        <li><b>Guardar:</b> uma caixinha ou envelope por trilha, com a cor da trilha.</li>
      </ul>
      <p><b>Brincadeiras com os cards impressos:</b> caça ao card escondido pela casa; varal de cards no quarto; "card sorteado" no café; jogo da memória (imprima o arquivo duas vezes); deixar a criança "ser a professora" e perguntar para a família.</p>`
  },
  {
    id: 'dois-celulares', emoji: '👨‍👩‍👦', titulo: 'Pai e mãe usando em dois celulares',
    html: `
      <p>O app funciona no iPhone e no Android, e o progresso fica guardado no próprio aparelho (sem cadastro, sem senha, sem enviar dados para a internet).</p>
      <ul>
        <li><b>Opção simples:</b> escolham um celular como principal para as sessões de estudo. O outro pode usar Assistir, Jogar e o Guia à vontade.</li>
        <li><b>Para levar o progresso de um celular para o outro:</b> em <b>Ajustes → Exportar progresso</b>, envie o arquivo pelo WhatsApp para o outro celular. No outro, toque em <b>Ajustes → Importar progresso</b> e escolha o arquivo.</li>
        <li><b>Instalar como app:</b> no iPhone (Safari), toque em <b>Compartilhar</b> ⬆️ e depois <b>Adicionar à Tela de Início</b>. No Android (Chrome), toque no menu ⋮ e em <b>Instalar app</b> (ou "Adicionar à tela inicial").</li>
        <li>Depois de aberto uma vez com internet, o app funciona <b>sem internet</b>. Em Ajustes há um botão para baixar todas as figuras de uma vez.</li>
      </ul>`
  },
  {
    id: 'faq', emoji: '❓', titulo: 'Perguntas frequentes',
    html: `
      <p><b>Meu filho ainda não fala bem. Vale a pena?</b><br>Sim! Ele está guardando sons, figuras e significados. Aceite respostas aproximadas, apontar para a figura ou um gesto como resposta.</p>
      <p><b>E se ele não quiser?</b><br>Não force. Tente outro horário, use o modo Assistir ou o jogo, ou faça só 1 card. Volte no dia seguinte com alegria.</p>
      <p><b>Ele decora, mas parece não entender.</b><br>Normal. Entender vem com o tempo, com as histórias e com o exemplo. As verdades guardadas na infância serão lembradas pelo Espírito Santo na hora certa (João 14:26).</p>
      <p><b>Posso pular trilhas?</b><br>Pode. Em Trilhas, escolha qual trilha está ativa. Perto do Natal, por exemplo, ative "Jesus nasceu"; perto da Páscoa, "A cruz e a vida nova".</p>
      <p><b>Os versículos são de qual tradução?</b><br>São paráfrases simples para crianças, fiéis ao sentido do texto, sempre com a referência. Quando a criança crescer, leia o versículo na sua Bíblia com ela.</p>
      <p><b>Perdi o progresso ao trocar de celular.</b><br>Use Exportar/Importar progresso (veja "Pai e mãe usando em dois celulares"). Faça uma exportação de vez em quando como cópia de segurança.</p>`
  }
];
