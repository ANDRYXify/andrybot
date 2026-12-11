// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
//
// IL FRASARIO: LA MODERAZIONE. Il richiamo a chi scrive una parola vietata
// (features/handler.js), una volta ogni trenta secondi per chat. Le regole di
// scrittura sono in testa a frasario/diretta.js: chi viene richiamato non ha un
// genere noto, e la frase richiama il linguaggio, non la persona.

export const GRUPPO = { id: 'moderazione', titolo: ['La moderazione', 'Moderation', 'La moderación'] };

export const MOMENTI = {
  richiamo: {
    titolo: ['Il richiamo per le parole vietate', 'The call-out for banned words', 'El aviso por palabras prohibidas'],
    quando: ['Quando qualcuno scrive una delle tue parole vietate (i moderatori no).', 'When someone writes one of your banned words (not mods).', 'Cuando alguien escribe una de tus palabras prohibidas (los mods no).'],
    dati: { nome: 'sempre' },
    esempio: { nome: 'Luna' },
    spegnibile: true,
    frasi: {
      it: {
        scherzoso: [
          '@{nome} ehi, quella parola qui la lasciamo fuori dalla porta {:🙏}',
          '@{nome} linguaggio pulito, che qui c\'è gente sensibile {:😇}',
          '@{nome} quella parola è in panchina per tutta la live {:😅}',
          '@{nome} piano con le parole, la chat ha le orecchie delicate {:🙏}',
          '@{nome} frena! Quella parola qui non entra {:🛑}',
          '@{nome} ripassiamo il vocabolario della chat? Quella no {:😄}',
        ],
        amichevole: [
          '@{nome} evitiamo questo linguaggio qui, grazie {:🙏}',
          '@{nome} quella parola qui non la usiamo, grazie per capire {:💜}',
          '@{nome} teniamo la chat pulita per tutti, grazie {:🙏}',
          '@{nome} occhio alle parole: qui certe le lasciamo fuori {:😊}',
          '@{nome} niente parole così, per favore: grazie {:💜}',
          '@{nome} restiamo sereni con le parole, grazie mille {:🙏}',
        ],
        serio: [
          '@{nome} quella parola non è ammessa in questa chat.',
          '@{nome} evita quel linguaggio, per favore.',
          '@{nome} in questa chat certe parole non si usano.',
          '@{nome} ti chiedo di non usare quella parola.',
          '@{nome} mantieni un linguaggio adatto, grazie.',
          '@{nome} quel termine qui non è accettato.',
        ],
      },
      en: {
        scherzoso: [
          '@{nome} hey, that word stays outside the door here {:🙏}',
          '@{nome} clean language please, chat has sensitive ears {:😇}',
          '@{nome} that word is benched for the whole stream {:😅}',
          '@{nome} easy with the words, chat is delicate {:🙏}',
          '@{nome} whoa! That word doesn\'t get in here {:🛑}',
          '@{nome} quick chat vocabulary review? Not that one {:😄}',
        ],
        amichevole: [
          '@{nome} let\'s keep the language clean here, thanks {:🙏}',
          '@{nome} we don\'t use that word here, thanks for understanding {:💜}',
          '@{nome} let\'s keep chat nice for everyone, thanks {:🙏}',
          '@{nome} careful with the words: some stay out of here {:😊}',
          '@{nome} no words like that, please: thank you {:💜}',
          '@{nome} let\'s keep it friendly with the words, thanks a lot {:🙏}',
        ],
        serio: [
          '@{nome} that word is not allowed in this chat.',
          '@{nome} please avoid that language.',
          '@{nome} some words are not used in this chat.',
          '@{nome} please do not use that word.',
          '@{nome} keep your language appropriate, thank you.',
          '@{nome} that term is not accepted here.',
        ],
      },
      es: {
        scherzoso: [
          '@{nome} eh, esa palabra la dejamos fuera de la puerta {:🙏}',
          '@{nome} lenguaje limpio, que aquí hay oídos sensibles {:😇}',
          '@{nome} esa palabra se queda en el banquillo todo el directo {:😅}',
          '@{nome} despacio con las palabras, el chat es delicado {:🙏}',
          '@{nome} ¡frena! Esa palabra aquí no entra {:🛑}',
          '@{nome} ¿repasamos el vocabulario del chat? Esa no {:😄}',
        ],
        amichevole: [
          '@{nome} cuidemos el lenguaje aquí, gracias {:🙏}',
          '@{nome} esa palabra aquí no la usamos, gracias por entender {:💜}',
          '@{nome} mantengamos el chat bonito para todos, gracias {:🙏}',
          '@{nome} ojo con las palabras: algunas se quedan fuera {:😊}',
          '@{nome} nada de palabras así, por favor: gracias {:💜}',
          '@{nome} tranquilidad con las palabras, muchas gracias {:🙏}',
        ],
        serio: [
          '@{nome} esa palabra no está permitida en este chat.',
          '@{nome} evita ese lenguaje, por favor.',
          '@{nome} en este chat ciertas palabras no se usan.',
          '@{nome} te pido que no uses esa palabra.',
          '@{nome} mantén un lenguaje adecuado, gracias.',
          '@{nome} ese término aquí no se acepta.',
        ],
      },
    },
  },
};
