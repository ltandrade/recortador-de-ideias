/* Textos de exemplo e cartas de desvio. Tudo original deste projeto. */
(function (root) {
  'use strict';

  const Dados = {
    verbasizer: {
      cidade: [
        'O café esfriou enquanto eu esperava a chuva passar na janela',
        'A prefeitura fechou a ponte velha para reformas até março',
        'Um cavalo azul falava comigo numa língua que eu entendia',
        'Néon nas poças e rádios ligados em quartos vazios',
        'Minha irmã não atendeu o telefone a noite inteira',
        'O metrô vai funcionar até mais tarde durante o feriado',
        'O teto se abriu e começou a cair neve quente',
        'Ninguém sabe o nome de quem mora no apartamento ao lado',
        'A fita da secretária eletrônica guardava vozes de outro ano',
        'Os ônibus atravessam a cidade levando gente sozinha'
      ].join('\n'),
      marca: [
        'Somos uma empresa familiar com quarenta anos de história no sul',
        'Queremos parecer modernos sem perder a confiança de sempre',
        'Quem reforma a primeira casa tem medo de errar na escolha',
        'O profissional de obra valoriza rapidez e preço justo',
        'Mãos sujas de cimento e orgulho no fim do dia',
        'O cheiro de tinta fresca numa parede recém pintada',
        'A planta no papel finalmente vira casa de verdade',
        'Concreto aparente, madeira crua e aço escovado',
        'Uma lona azul esticada sobre o telhado em dia de vento'
      ].join('\n')
    },
    cutup: {
      cidade: { n: ['Diário', 'Notícia', 'Sonho', 'Tema'], t: [
        'Acordei tarde e o café já estava frio na mesa da cozinha. Liguei para minha irmã e ninguém atendeu. Fiquei olhando a chuva bater na janela do terceiro andar.',
        'A prefeitura anunciou o fechamento da ponte velha para reformas. Motoristas enfrentaram filas de duas horas na avenida principal. O metrô vai funcionar até mais tarde durante o feriado.',
        'Eu corria por um corredor de espelhos que não terminava nunca. Um cavalo azul falava comigo em uma língua que eu entendia. O teto se abria e caía neve quente.',
        'A cidade à noite parece um animal respirando devagar. Néon nas poças, gente sozinha nos ônibus, rádios ligados em quartos vazios. Ninguém sabe o nome de quem mora ao lado.'] },
      marca: { n: ['Cliente', 'Público', 'Sensação', 'Material'], t: [
        'Somos uma marca familiar de materiais de construção com quarenta anos de história no sul do país. Queremos parecer modernos sem perder a confiança de quem compra conosco desde sempre.',
        'Pessoas que estão reformando a primeira casa e têm medo de errar. Profissionais de obra que valorizam rapidez, preço justo e atendimento que entende o que eles falam.',
        'Mãos sujas de cimento e orgulho no fim do dia. O cheiro de tinta fresca numa parede nova. A calma de ver a planta virar casa de verdade.',
        'Concreto aparente, madeira crua, aço escovado, fita crepe amarela, régua de alumínio, poeira dourada no fim da tarde, lona azul esticada sobre o telhado.'] }
    },
    foldin: {
      cidade: [
        'O trem das seis atravessou a ponte sem fazer barulho.\nNa vitrine da farmácia um relógio marcava a hora errada.\nAs luzes do estádio ficaram acesas depois do jogo.\nUm homem de casaco vermelho vendia mapas de cidades que não existem.',
        'A carta chegou dobrada em quatro partes iguais.\nEla guardava conchas numa caixa de sapatos debaixo da cama.\nO piano do vizinho tocava sempre a mesma música triste.\nAprendemos a nadar num rio que já secou.'
      ],
      marca: [
        'Cada parede começa com uma decisão pequena.\nA obra parou porque faltou o cimento certo.\nO balcão da loja tem marcas de quarenta anos de uso.\nO vendedor desenhou a solução num pedaço de papelão.',
        'O verão entra pela janela que você escolheu.\nA casa nova ainda tem cheiro de serragem.\nUma criança escreveu o próprio nome no concreto fresco.\nA luz da tarde muda a cor do piso inteiro.'
      ]
    },
    grade: {
      cidade: [
        { nome: 'Quem', palavras: 'o estranho, minha irmã, o cavalo azul, a cidade, ninguém, um rádio', peso: 100 },
        { nome: 'Faz', palavras: 'atravessa, esquece, queima, espera, chama, desmonta', peso: 100 },
        { nome: 'O quê', palavras: 'a ponte, o néon, a neve quente, o telefone, a fita, os espelhos', peso: 90 },
        { nome: 'Como', palavras: 'devagar, em silêncio, de olhos fechados, sem pressa, ao contrário', peso: 50 },
        { nome: 'Onde', palavras: 'no terceiro andar, na avenida, debaixo da chuva, no último ônibus', peso: 60 }
      ],
      marca: [
        { nome: 'Quem', palavras: 'a família, o pedreiro, a casa nova, o vendedor, a primeira obra', peso: 100 },
        { nome: 'Faz', palavras: 'constrói, segura, levanta, entende, transforma, protege', peso: 100 },
        { nome: 'O quê', palavras: 'a parede, o sonho, o fim de semana, a confiança, o telhado', peso: 90 },
        { nome: 'Como', palavras: 'com as mãos, há quarenta anos, sem pressa, do jeito certo', peso: 50 },
        { nome: 'Onde', palavras: 'no sul, na esquina, no canteiro, em cada tijolo', peso: 60 }
      ]
    },
    cartas: [
      'Troque o narrador: quem mais estaria nessa cena?',
      'Leia a linha de trás para frente.',
      'Fique só com o verbo. Jogue o resto fora.',
      'Qual é a palavra mais estranha? Construa tudo em volta dela.',
      'Escreva isso como um anúncio de rádio antigo.',
      'Mude o lugar para dentro de um elevador.',
      'Corte pela metade. Depois corte de novo.',
      'Transforme o substantivo em cor.',
      'O que essa frase está escondendo?',
      'Faça a versão que você teria vergonha de mostrar.',
      'Junte a primeira e a última linha.',
      'Diga o mesmo com metade das palavras.',
      'Imagine isso sussurrado ao telefone às três da manhã.',
      'Tire o sujeito. Deixe a ação flutuando.',
      'Dê um título a isso como se fosse uma pintura.',
      'Qual seria o erro mais bonito aqui?',
      'Repita a tira fixada três vezes e veja o que muda.',
      'Escreva o oposto e mantenha o ritmo.',
      'Onde está o silêncio? Coloque-o no meio.',
      'Use isso como legenda de uma foto que não existe.',
      'Troque todos os tempos verbais para o futuro.',
      'Que personagem diria essa linha? Dê um nome a ele.',
      'Transforme a linha num refrão: o que você repetiria?',
      'Apague o adjetivo mais óbvio.',
      'Faça uma pergunta a partir dessa frase.'
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Dados;
  else root.Dados = Dados;
})(typeof window !== 'undefined' ? window : globalThis);
