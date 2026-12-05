/* Textos de exemplo e cartas de desvio, em português, inglês e espanhol. Tudo original deste projeto. */
(function (root) {
  'use strict';

  const Dados = {
    pt: {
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
    },

    en: {
      verbasizer: {
        cidade: [
          'The coffee went cold while I waited for the rain to pass the window',
          'The city closed the old bridge for repairs until March',
          'A blue horse spoke to me in a language I understood',
          'Neon in the puddles and radios playing in empty rooms',
          'My sister did not pick up the phone all night',
          'The subway will run late during the holiday weekend',
          'The ceiling opened and warm snow began to fall',
          'Nobody knows the name of the neighbor next door',
          'The answering machine tape kept voices from another year',
          'The buses cross the city carrying lonely people'
        ].join('\n'),
        marca: [
          'We are a family business with forty years of history in the south',
          'We want to look modern without losing the trust we have earned',
          'People renovating their first home are afraid of choosing wrong',
          'Builders care about speed and a fair price',
          'Hands covered in cement and pride at the end of the day',
          'The smell of fresh paint on a newly finished wall',
          'The plan on paper finally becomes a real house',
          'Exposed concrete, raw wood and brushed steel',
          'A blue tarp stretched over the roof on a windy day'
        ].join('\n')
      },
      cutup: {
        cidade: { n: ['Diary', 'News', 'Dream', 'Theme'], t: [
          'I woke up late and the coffee was already cold on the kitchen table. I called my sister and nobody answered. I sat watching the rain hit the third-floor window.',
          'The city announced the closure of the old bridge for repairs. Drivers faced two-hour lines on the main avenue. The subway will run later during the holiday.',
          'I was running down a hallway of mirrors that never ended. A blue horse spoke to me in a language I understood. The ceiling opened and warm snow fell.',
          'The city at night looks like an animal breathing slowly. Neon in the puddles, lonely people on the buses, radios playing in empty rooms. Nobody knows the name of the person next door.'] },
        marca: { n: ['Client', 'Audience', 'Feeling', 'Material'], t: [
          'We are a family-owned building supply brand with forty years of history in the south of the country. We want to look modern without losing the trust of people who have always bought from us.',
          'People renovating their first home who are afraid of getting it wrong. Builders who value speed, a fair price and service that speaks their language.',
          'Hands covered in cement and pride at the end of the day. The smell of fresh paint on a new wall. The calm of watching the plan become a real house.',
          'Exposed concrete, raw wood, brushed steel, yellow masking tape, an aluminum ruler, golden dust in the late afternoon, a blue tarp stretched over the roof.'] }
      },
      foldin: {
        cidade: [
          'The six o’clock train crossed the bridge without a sound.\nIn the pharmacy window a clock showed the wrong time.\nThe stadium lights stayed on after the game.\nA man in a red coat sold maps of cities that don’t exist.',
          'The letter arrived folded into four equal parts.\nShe kept seashells in a shoebox under the bed.\nThe neighbor’s piano always played the same sad song.\nWe learned to swim in a river that has since dried up.'
        ],
        marca: [
          'Every wall starts with a small decision.\nThe job stopped because the right cement ran out.\nThe store counter carries forty years of wear.\nThe salesman sketched the solution on a piece of cardboard.',
          'Summer comes in through the window you chose.\nThe new house still smells of sawdust.\nA child wrote her name in the wet concrete.\nThe afternoon light changes the color of the whole floor.'
        ]
      },
      grade: {
        cidade: [
          { nome: 'Who', palavras: 'the stranger, my sister, the blue horse, the city, nobody, a radio', peso: 100 },
          { nome: 'Does', palavras: 'crosses, forgets, burns, waits for, calls, takes apart', peso: 100 },
          { nome: 'What', palavras: 'the bridge, the neon, the warm snow, the phone, the tape, the mirrors', peso: 90 },
          { nome: 'How', palavras: 'slowly, in silence, with eyes closed, in no hurry, backwards', peso: 50 },
          { nome: 'Where', palavras: 'on the third floor, on the avenue, under the rain, on the last bus', peso: 60 }
        ],
        marca: [
          { nome: 'Who', palavras: 'the family, the builder, the new house, the salesman, the first project', peso: 100 },
          { nome: 'Does', palavras: 'builds, holds, raises, understands, transforms, protects', peso: 100 },
          { nome: 'What', palavras: 'the wall, the dream, the weekend, the trust, the roof', peso: 90 },
          { nome: 'How', palavras: 'by hand, for forty years, in no hurry, the right way', peso: 50 },
          { nome: 'Where', palavras: 'in the south, on the corner, on the job site, in every brick', peso: 60 }
        ]
      },
      cartas: [
        'Change the narrator: who else would be in this scene?',
        'Read the line backwards.',
        'Keep only the verb. Throw the rest away.',
        'Which word is the strangest? Build everything around it.',
        'Write it as an old radio ad.',
        'Move the scene inside an elevator.',
        'Cut it in half. Then cut it again.',
        'Turn the noun into a color.',
        'What is this sentence hiding?',
        'Make the version you would be embarrassed to show.',
        'Join the first and the last line.',
        'Say the same thing with half the words.',
        'Imagine it whispered on the phone at three in the morning.',
        'Remove the subject. Leave the action floating.',
        'Give it a title as if it were a painting.',
        'What would the most beautiful mistake be here?',
        'Repeat the pinned strip three times and see what changes.',
        'Write the opposite and keep the rhythm.',
        'Where is the silence? Put it in the middle.',
        'Use it as the caption for a photo that doesn’t exist.',
        'Change every verb to the future tense.',
        'Which character would say this line? Give them a name.',
        'Turn the line into a chorus: what would you repeat?',
        'Delete the most obvious adjective.',
        'Turn this sentence into a question.'
      ]
    },

    es: {
      verbasizer: {
        cidade: [
          'El café se enfrió mientras esperaba que pasara la lluvia en la ventana',
          'El ayuntamiento cerró el puente viejo por obras hasta marzo',
          'Un caballo azul me hablaba en un idioma que yo entendía',
          'Neón en los charcos y radios encendidas en cuartos vacíos',
          'Mi hermana no contestó el teléfono en toda la noche',
          'El metro funcionará hasta más tarde durante el feriado',
          'El techo se abrió y empezó a caer nieve tibia',
          'Nadie sabe el nombre de quien vive en el piso de al lado',
          'La cinta del contestador guardaba voces de otro año',
          'Los autobuses cruzan la ciudad llevando gente sola'
        ].join('\n'),
        marca: [
          'Somos una empresa familiar con cuarenta años de historia en el sur',
          'Queremos parecer modernos sin perder la confianza de siempre',
          'Quien reforma su primera casa tiene miedo de equivocarse',
          'El profesional de obra valora la rapidez y el precio justo',
          'Manos sucias de cemento y orgullo al final del día',
          'El olor a pintura fresca en una pared recién pintada',
          'El plano en papel por fin se convierte en casa de verdad',
          'Hormigón visto, madera cruda y acero cepillado',
          'Una lona azul tendida sobre el tejado en un día de viento'
        ].join('\n')
      },
      cutup: {
        cidade: { n: ['Diario', 'Noticia', 'Sueño', 'Tema'], t: [
          'Me desperté tarde y el café ya estaba frío en la mesa de la cocina. Llamé a mi hermana y nadie contestó. Me quedé mirando la lluvia golpear la ventana del tercer piso.',
          'El ayuntamiento anunció el cierre del puente viejo por obras. Los conductores enfrentaron filas de dos horas en la avenida principal. El metro funcionará hasta más tarde durante el feriado.',
          'Corría por un pasillo de espejos que nunca terminaba. Un caballo azul me hablaba en un idioma que yo entendía. El techo se abría y caía nieve tibia.',
          'La ciudad de noche parece un animal que respira despacio. Neón en los charcos, gente sola en los autobuses, radios encendidas en cuartos vacíos. Nadie sabe el nombre de quien vive al lado.'] },
        marca: { n: ['Cliente', 'Público', 'Sensación', 'Material'], t: [
          'Somos una marca familiar de materiales de construcción con cuarenta años de historia en el sur del país. Queremos parecer modernos sin perder la confianza de quienes nos compran desde siempre.',
          'Personas que están reformando su primera casa y tienen miedo de equivocarse. Profesionales de obra que valoran la rapidez, el precio justo y una atención que entiende lo que dicen.',
          'Manos sucias de cemento y orgullo al final del día. El olor a pintura fresca en una pared nueva. La calma de ver el plano convertirse en casa de verdad.',
          'Hormigón visto, madera cruda, acero cepillado, cinta de carrocero amarilla, regla de aluminio, polvo dorado al final de la tarde, lona azul tendida sobre el tejado.'] }
      },
      foldin: {
        cidade: [
          'El tren de las seis cruzó el puente sin hacer ruido.\nEn el escaparate de la farmacia un reloj marcaba la hora equivocada.\nLas luces del estadio quedaron encendidas después del partido.\nUn hombre de abrigo rojo vendía mapas de ciudades que no existen.',
          'La carta llegó doblada en cuatro partes iguales.\nElla guardaba caracolas en una caja de zapatos debajo de la cama.\nEl piano del vecino tocaba siempre la misma canción triste.\nAprendimos a nadar en un río que ya se secó.'
        ],
        marca: [
          'Cada pared empieza con una decisión pequeña.\nLa obra se detuvo porque faltó el cemento adecuado.\nEl mostrador de la tienda tiene marcas de cuarenta años de uso.\nEl vendedor dibujó la solución en un trozo de cartón.',
          'El verano entra por la ventana que elegiste.\nLa casa nueva todavía huele a serrín.\nUna niña escribió su nombre en el hormigón fresco.\nLa luz de la tarde cambia el color de todo el suelo.'
        ]
      },
      grade: {
        cidade: [
          { nome: 'Quién', palavras: 'el extraño, mi hermana, el caballo azul, la ciudad, nadie, una radio', peso: 100 },
          { nome: 'Hace', palavras: 'cruza, olvida, quema, espera, llama, desarma', peso: 100 },
          { nome: 'Qué', palavras: 'el puente, el neón, la nieve tibia, el teléfono, la cinta, los espejos', peso: 90 },
          { nome: 'Cómo', palavras: 'despacio, en silencio, con los ojos cerrados, sin prisa, al revés', peso: 50 },
          { nome: 'Dónde', palavras: 'en el tercer piso, en la avenida, bajo la lluvia, en el último autobús', peso: 60 }
        ],
        marca: [
          { nome: 'Quién', palavras: 'la familia, el albañil, la casa nueva, el vendedor, la primera obra', peso: 100 },
          { nome: 'Hace', palavras: 'construye, sostiene, levanta, entiende, transforma, protege', peso: 100 },
          { nome: 'Qué', palavras: 'la pared, el sueño, el fin de semana, la confianza, el tejado', peso: 90 },
          { nome: 'Cómo', palavras: 'con las manos, desde hace cuarenta años, sin prisa, como se debe', peso: 50 },
          { nome: 'Dónde', palavras: 'en el sur, en la esquina, en la obra, en cada ladrillo', peso: 60 }
        ]
      },
      cartas: [
        'Cambia el narrador: ¿quién más estaría en esta escena?',
        'Lee la línea al revés.',
        'Quédate solo con el verbo. Tira el resto.',
        '¿Cuál es la palabra más rara? Construye todo a su alrededor.',
        'Escríbelo como un anuncio de radio antiguo.',
        'Lleva la escena al interior de un ascensor.',
        'Córtalo por la mitad. Después córtalo otra vez.',
        'Convierte el sustantivo en un color.',
        '¿Qué esconde esta frase?',
        'Haz la versión que te daría vergüenza mostrar.',
        'Une la primera y la última línea.',
        'Di lo mismo con la mitad de las palabras.',
        'Imagínalo susurrado por teléfono a las tres de la mañana.',
        'Quita el sujeto. Deja la acción flotando.',
        'Ponle un título como si fuera un cuadro.',
        '¿Cuál sería el error más bonito aquí?',
        'Repite la tira fijada tres veces y mira qué cambia.',
        'Escribe lo contrario y mantén el ritmo.',
        '¿Dónde está el silencio? Ponlo en el medio.',
        'Úsalo como pie de foto de una imagen que no existe.',
        'Pasa todos los verbos al futuro.',
        '¿Qué personaje diría esta línea? Ponle nombre.',
        'Convierte la línea en un estribillo: ¿qué repetirías?',
        'Borra el adjetivo más obvio.',
        'Haz una pregunta a partir de esta frase.'
      ]
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Dados;
  else root.Dados = Dados;
})(typeof window !== 'undefined' ? window : globalThis);
