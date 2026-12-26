/**
 * Otras palabras italianas igual de buenas para una palabra SUELTA de las lecciones («felicitaciones por un logro» → complimenti, pero también
 * felicitazioni). Sin la frase alrededor no hay nada que descarte la otra, y salía tachada como error (docs/loop/ronda-06-principiante.md, G2).
 *
 * Solo sirven para ACEPTAR. Escritas por una IA (2026-12-23), sin revisión de un hablante nativo: ante la duda, la palabra no está. No entran las
 * que otra lección enseña a distinguir (largo / lungo, burro, dirección…). Con artículo si la palabra es un sustantivo.
 */
const SETS: Record<string, string[]> = {
  quel: ["quello"], quei: ["quelli", "quegli"], quegli: ["quelli", "quei"],   // «aquellos», sin nada detrás, también es «quelli» (docs/loop/ronda-21-profesor.md, I2)
  film: ["la pellicola"], cuscino: ["il guanciale"], complimenti: ["congratulazioni", "felicitazioni"], prego: ["di niente", "di nulla"], arrivederci: ["arrivederla"], grazie: ["grazie mille", "mille grazie", "molte grazie"], scusi: ["mi scusi"], scusa: ["scusami"], buonasera: ["buon pomeriggio"],
  cellulare: ["il telefonino", "il telefono cellulare"], sacchetto: ["la busta"], foto: ["la fotografia"], fotografia: ["la foto"], gomma: ["la gomma da cancellare"], lingua: ["l'idioma"], arancione: ["arancio"],
  magro: ["snello"], magra: ["snella"], gentile: ["cortese"], errore: ["lo sbaglio"], bugia: ["la menzogna"], gioia: ["l'allegria"],
  adesso: ["ora"], spesso: ["di frequente", "frequentemente"], subito: ["immediatamente"], dopo: ["poi"], poi: ["dopo"], stanotte: ["questa notte"], stamattina: ["questa mattina", "stamani"], stasera: ["questa sera"],
  lavandino: ["il lavabo"], hobby: ["il passatempo"], giornale: ["il quotidiano"], vacanze: ["le ferie"], però: ["tuttavia", "ma"], allora: ["dunque", "quindi"], ma: ["però"], quindi: ["perciò", "dunque"], certo: ["certamente"], forse: ["può darsi", "magari"], purtroppo: ["sfortunatamente"], cosa: ["che", "che cosa"],
  stanza: ["la camera"], camera: ["la camera da letto"], parete: ["il muro"], televisione: ["la tv"], tavolo: ["la tavola"], strada: ["la via"], albergo: ["l'hotel"],
  qui: ["qua"], là: ["lì"], accanto: ["di fianco", "a fianco"], macchina: ["l'auto", "l'automobile"], macchine: ["le auto", "le automobili"], automobile: ["l'auto", "la macchina"], bicicletta: ["la bici"], moto: ["la motocicletta"], metropolitana: ["la metro"], binario: ["la banchina"], aereo: ["l'aeroplano"],
  zuppa: ["la minestra"], minestra: ["la zuppa"], bibita: ["la bevanda"], frigorifero: ["il frigo"], cibo: ["il pasto"], spuntino: ["la merenda", "lo snack"], prendo: ["ordino"], panna: ["la crema di latte"],
  maglione: ["il pullover"], vestito: ["l'abito"], taglia: ["la misura"], soldi: ["il denaro"], contanti: ["il contante"], ricevuta: ["lo scontrino"], portafoglio: ["il portafogli"], panificio: ["la panetteria", "il forno"], spazzolino: ["lo spazzolino da denti"],
  molto: ["tanto"], molta: ["tanta"], molti: ["tanti"], molte: ["tante"], viso: ["il volto", "la faccia"], temporale: ["la tempesta"], mucca: ["la vacca"], maiale: ["il porco"],
  penna: ["la biro"], medico: ["il dottore"], dottore: ["il medico"], stipendio: ["il salario", "la paga"], poliziotto: ["l'agente di polizia"], medicina: ["il farmaco", "il medicinale"], pastiglia: ["la pillola", "la compressa"],
  pietra: ["il sasso"], chiamata: ["la telefonata"], mail: ["l'e-mail", "l'email", "la posta elettronica"], sito: ["il sito web"], applicazione: ["l'app"], schermo: ["il monitor"],
  tranquillo: ["calmo"], tranquilla: ["calma"], calmo: ["tranquillo"], spaventato: ["impaurito"], spaventata: ["impaurita"], orgoglioso: ["fiero"], orgogliosa: ["fiera"], orgogliosi: ["fieri"], costume: ["l'abitudine"],
  municipio: ["il comune"], impiegato: ["il dipendente"], tassa: ["l'imposta"], tasse: ["le imposte"], telegiornale: ["il notiziario", "tg", "il tg"], sposa: ["la moglie"], femmina: ["la bambina"], software: ["il programma"], matrimonio: ["le nozze"], single: ["celibe", "nubile"],
  invitato: ["l'ospite"], invitati: ["gli ospiti"], ospite: ["l'invitato", "l'ospite"], ospiti: ["gli invitati", "gli ospiti"], fermo: ["immobile"], azienda: ["l'impresa", "la ditta"], ditta: ["l'azienda", "l'impresa"], mappa: ["la cartina"], campeggio: ["il camping"], frontiera: ["il confine"], autista: ["il conducente"], rabbia: ["l'ira", "la collera"],
  colloquio: ["il colloquio di lavoro"],
  // barrido de la ronda 8 (dos revisores IA)
  officina: ["l'autofficina"], parcheggio: ["il posteggio"], sorpresi: ["stupiti"], erede: ["l'erede"], nipote: ["il nipote", "la nipote"], nipoti: ["i nipoti"], parente: ["il parente"], aumento: ["l'aumento di stipendio", "l'aumento di salario"], cliente: ["la cliente", "il cliente"], clienti: ["i clienti"], collega: ["la collega", "il collega"], dipendente: ["la dipendente", "il dipendente", "l'impiegato", "l'impiegata"], dipendenti: ["i dipendenti", "gli impiegati"], disoccupata: ["senza lavoro"], disoccupato: ["senza lavoro"], elettricista: ["l'elettricista"], ingegnere: ["l'ingegnere"], paga: ["lo stipendio", "il salario"], professionista: ["il professionista", "la professionista"], divano: ["il sofà"], azzurra: ["celeste"], azzurro: ["celeste"], nuvola: ["la nube"], auguri: ["tanti auguri"], euro: ["l'euro"], visita: ["la visita medica"], americana: ["statunitense"], americani: ["statunitensi"], funghi: ["gli champignon"], dritto: ["diritto"], su: ["sopra"], morbido: ["soffice"], bancomat: ["lo sportello automatico"], multa: ["la contravvenzione"], bambina: ["la bimba"], bambino: ["il bimbo"], mattina: ["il mattino"], facile: ["semplice"], vasca: ["la vasca da bagno"],
  edicola: ["il chiosco dei giornali"], naturalmente: ["ovviamente", "certamente", "certo"], furioso: ["furibondo"], imbarazzo: ["il disagio"], permesso: ["l'autorizzazione"], sorpreso: ["stupito"], ansia: ["l'ansietà"], mostra: ["l'esposizione"], puntata: ["l'episodio"],
};
const bare = (s: string) => s.replace(/^(?:il|lo|la|i|gli|le)\s+|^l'/i, "");
/** Las otras respuestas que valen para esa palabra suelta, con y sin artículo. */
export const synonymsOf = (form: string): string[] => [...new Set((Object.hasOwn(SETS, form.toLowerCase()) ? SETS[form.toLowerCase()] : []).flatMap((x) => [x, bare(x)]))].filter((x) => x.toLowerCase() !== form.toLowerCase());
