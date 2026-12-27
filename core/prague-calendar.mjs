// === CONTEXT ===
// Purpose:     Prague calendar plate (below the astronomical dial): what is written on it, and how it stands on a day.
// Decisions:   DAYS are the inscriptions of Josef Mánes' plate of 1866 (public domain), after Stan Marušák's table of both
//              plates, orloj.eu/download/Desky_1866_1946+tabulka.pdf (January 2012). Rejected: the copy of 1946 that hangs on
//              the tower; it has more slips of the brush. Two words that can no longer be read on the plate of 1866 (4 September,
//              30 August) come from the copy.
//              Red feasts: read from a photo of the plate of today; where it is too small, they may be incomplete.
//              Each entry is name/syllable. The syllables of a month read as a verse, the Cisiojan of the 16th century.
//              Leap year: the plate rests on 24 February and is one day behind until 29 February, as the machine does it.
//              The plate moves on at midnight of the system's time zone.
// Constraints: Plain ES module for browser, Node and QML. Angles are degrees clockwise from the top.
// Invariants:  DAYS has 365 entries, 12 lines with the days of the months. The days run anticlockwise, so the plate turns
//              clockwise. The pointer is at the top.
// Related:     art/prague-calendar.js draws the plate with these functions, core/scene.mjs places the parts.
// Tests:       tests/core.test.mjs
// === END CONTEXT ===
import { pose as dial } from './prague.mjs';

export const DAY = 360 / 365;
/** A star marks the feasts written in red. */
export const DAYS = `
Nový rok*/Ob|Ochtáb s. Štěpána/re|Ochtáb s. Jana ev./zán|Ochtáb mláďátek/Kri|Simeona papeže/stus|Tří králův*/Mudr|Juliána muč./ci|Erharta bisk./jdou|Pamucia/zla|Pavla poust./to|Higinia pap./dra|Hilama bisk./hou|Ochtáb tří králů/mir|Šťastného kněze/ru|Maura opata/ne|Marcella mučedl./sou|Antonia opata/An|Prišky panny/to|Marty panny/ní|Fabiána a Sebast./na|Anežky panny/mráz|Vincencia mučedl./pro|Zasnoub. p. Marie*/jí|Timothea bisk./má|Obrácení s. Pavla*/Pa|Polykarpa bisk./vel|Jana Zlatoústého/ví|Karla Velikého/ru|Ottilie panny/při|Adelgundy panny/jí|Virgilia bisk./má.
Brigidy panny/Máš|Den hromnic*/Hrom|Blažeje bisk./nic|Veroniky um./pan|Háty panny/no|Doroty panny*/Dů|Romualda/ro|Luciána Cyr. m./jdi|Apollony panny/do|Skolastiky panny/Ško|Eufroziny panny/ly|Eulálie panny/čas|Ocht. s. Doroty/sků|Valentina muč./ro|Faustina muč./pů|Juliány panny/jde|Politronia/br|Konkordie/zo|Gabina muč./za|Korony panny/te|Faustina/bou|Stolov. s. Petra/Pe|Celsa bisk./tr|Matěje apost.*/Ma|Valburgy panny/těj|Nestora bisk./k po|Leandra bisk./sle|Makaria muč./dou.
Albína bisk./Bře|Simplicia pap./zen|Kunhuty panny/při|Přeneš. s. Václava/ná|Fóky mučedl./ší|Viktora/pod|Tomáše z Aquina/le|Jana Božího/tí|Cyrilla a Method./čá|Čtyřiceti mučedl./pi|Roziny panny/za|Řehoře pap.*/Ře|Eufrazie panny/ho|Zachariáše bisk./řem|Longina muč./le|Cyriaka mučedl./tí|Kedruty panny/Ke|Anzelma bisk./dru|Josefa pěstouna*/ta|Joachima vyznav./od|Benedikta opata/Be|Natanaele/ne|Jetřicha/di|Gabriela archand./kta|Zvěst. p. Marie*/zvě|Hastala mučedl./stu|Ruperta bisk./je|Pigmenta/pan|Eustachia poust./ně|Knirína muč./Kri|Kvidona pap./sta.
Theodory panny/Du|Františka z Pauly/ben|Abrahama/se|Ambrože bisk./sAm|Vincencia/bro|Celestína pap./žem|Marianny panny/bou|Albrechta biskupa/ří|Marie Egypt./z ze|Ezechiela proroka/mě|Lva papeže/se|Julia papeže/kou|Eufemie panny/ří|Tiburc. a Valer./sTi|Heleny vdovy/bur|Onezima muč./cím|Rudolfa An. pap./tr|Aniecta muč./pí|Hermogena/mi|Sulpicia muč./le|Anselma bisk./ško|Genesia muč./du|Jiřího ryt.*/Ji|Vojtěcha bisk.*/ří|Marka evang.*/vMar|Anakléta/ko|Anastazia pap./vu|Vitalise muč./pro|Tita muč./vo|Marka pap./du.
Filipa a Jakuba*/Ja|Zikmunda krále/kub|Nalezení s. kříže*/kříž|Gotharta bisk./sFi|Floriána/li|S. Jana v oleji/pem|Domicilly panny/na|Stanislava bisk./šel|Řehoře Naz./do|Gordiána a Epim./le|Mamerta muč./sa|Pankracia muč./Pan|Servacia vyzn./kra|Epifania/cí|Žofie panny/sŽof|Peregrina/kou|Torpeta muč./šel|Dioskora/mi|Podenciany panny/lost|Bernhardina muč./né|Valeria/ja|Heleny královny/ro|Desideria bisk./ztra|Elebora/til|Urbana papeže/Ur|Elentera muč./ban|Bídy kněze/lé|Viléma knížete/to|Přenešení s. Prokopa/na|Viganda/vrá|Petronilly panny/til
Nikodema muč./Čer|Marcella pap./ven|Erazima bisk./trá|Moniky/vu|Bonifacia bisk./ko|Benigny kn./sí|Luciana/vá|Medarda bisk./Me|Prima a Feliciána/dard|Olivy panny/de|Barnabáše apost./ště|Basilida Eirina/mí|Antonína Pad./vá|Basilia Vel./a|Víta mučedl.*/Vít|Diogena/se|Pauly panny/trá|Marka a Marcell./pí|Protasia a Geroasia/hor|Silveria pap./kým|Albana muč./ve|Deset tisíc rytířův/drem|Johanny/i|Jana Křtitele*/Jan|Elogia zlat./Křti|Jana Burjana/tel|Sedmi spáčův/s bra|Lva papeže/trem|Petra a Pavla apošt.*/Pe|Památka s. Pavla/trem.
Ocht. s. Jana Křtitele/Jižť|Navštívení p. Marie/Má|Přenešení s. Tomáše/řa|Prokopa opata*/Pro|Voldřicha/kop|M. Jana Husi*/Jan|Vilibalda bisk./Hus|Kiliána muč./Ki|Zenona/li|Sedmi Bratří/an|Přeneš. s. Benedikta/jdou|Hermogena/žat|Markety panny/Mar|Bonaventury/ket|Rozeslání apoštolův*/ro|Fausta muč./ze|Aleria vyznav./slán|Arnolda bisk./vza|Rufiny panny/li|Eliáše proroka/El|Proxedy panny/še|Máří Magdaleny*/Man|Apolináře mučedl./dě|Kristiny panny/včest|Jakuba apoštola/Ja|Anny vdovy*/kub|Ladislava/La|Pantaleona mučedl./děk|Marty panny*/sMar|Abdona mučedl./tou|Jeremiáše proroka/jest.
Petra v okovách/Pe|Štěpána pap./tr|Nalez. s. Štěpána/vsa|Justiny panny/zen|P. Marie Sněžné*/Pán|Proměn. Krista P.*/pro|Donata bisk./mě|Cyrialla s tovar./něn|Romana muč./a|Vavřince muč.*/Vá|Zuzany panny/vra|Kláry panny/pe|Hippolyta muč./čen|Eusebia/vtom|Nanebevzetí p. Marie*/Mat|Rocha vyzn./ka|Veroniky/do|Agapita muč./ne|Vratislava/be|Štěpána krále/jest|Anastasia vyzn./vza|Timot. a Symtec./ta|Filippa bisk./drou|Bartoloměje apošt.*/Bar|Ludvíka krále/to|Zefirina pap./mě|Rufa mučedl./hla|Augustina bisk./va|Stětí s. Jana*/Jan|Šťastného a zbož./sťa|Paulina vyzn./ta.
Jiljího opata/Jil|Daniela proroka/jí|Magna/pod|Lazara žeb./zim|Viktorina muč./za|Zachariáše pror./čí|Reginy panny/ná|Naroz. p. Marie*/Ma|Gorgonia muč./ri|Posv. kaply s. Václava/je|Prota a Jacinta/zro|Tobiáše/ze|Materna bisk./na|Povýšení s. Kříže*/Kříž|Nikodéma/výš|Lidmily mučedl.*/Lid|Lamperta bisk./sLam|Methodia/per|Pelagia vyzn./tem|Eustachia muč./jež|Matouše apošt.*/Ma|Mauricia s tov./touš|Tekly panny/za|Početí s. Jana/hnal|Kleofáše/v pa|Cypriána muč./tách|Kosmy a Damiána/jde|S. Václava muč.*/Vác|Michala archang.*/Mi|Jeronyma uč./chal.
Remigia vyzn./Re|Leodegaria bisk./mi|Gaudentia/gi|Františka vyzn./us|Placida muč./hro|Fidy panny/zny|Marka vyzn./sbí|Demetria muč./rá|Diviše s tovar./jež|Gerevna a Viktora/Vi|Firmiána muč./ktor|Maxmiliána/li|Purkharda/sem|Kalixta pap./sví|Hedviky králov./rá|Havla opata/Ha|Luciny/vel|Lukáše evang.*/Luk|Ptolomia a Lucia/a|Severa/po|Voršily s pannami/što|Korduly panny/lo|Severina bisk./vi|Kolumbána bisk./mráz|Krišpina muč./při|Mardochea/ná|Iva poust./ší|Šimona a Judy*/Ši|Narciska bisk./mo|Volfganga bisk./no|Hyintína muč./vi.
Všech svatých*/Všic|Dušiček/kni|Eustachia/sva|Jonáše pror./tí|Zachariáše a Alžběty/jsou|Linharta vyzn./ne|Villibroda bisk./ra|Čtyr korunovaných/di|Theodora/že|Přeneš. s. Lidmily/Lid|Martina bisk.*/Mar|Pěti bratří/tin|Brikcího bisk./sBrik|Jukunda/cím|Huberta/va|Otmara opata/dí|Hugona bisk./jimž|Ocht. s. Mart./to|Alžběty vdovy*/Bě|Porciany panny/ty|Obět. p. Marie*/Ma|Cecilie panny/rje|Klimenta pap./přej|Chrisogona muč./za|Kateřiny panny*/Ka|Lina pap./te|Agrikola/ři|Sostenesa muč./nou|Saturnina bisk./jde|Ondřeje apošt.*/Dřej.
Longina ryt./Po|Bibiany muč./sně|Kasiány/hu|Barbory panny*/Bá|Sáby opata/ra|Mikuláše bisk.*/sMi|Ocht. s. Ondřeje/ku|Početí pan. Marie*/lá|Leokadie panny/šem|Abunda/šla|Damazia pap./v no|Alexandra muč./ci|Lucie panny/Luc|Pikazia bisk./ka|Přemysla/len|Ananiaše muč./pře|Moudrosti boží*/dla|Lazara/po|Dionezia muč./vě|Kristiny/děl|Tomáše apošt.*/To|Zdenka vyz./máš|Theodosia/tre|Štědrý den/stán|Narození Krista P.*/Na|Štěpána muč.*/ro|Jana evang.*/dil|Mlaďátek/se|Tobiáše bisk./Kri|Davida krále/stus|Silvestra pap./Pán
`.trim().split('\n').map(l => l.split('|').map(d => d.split('/')));
const FLAT = DAYS.reduce((a, m) => a.concat(m), []);

/** Place of day n (1 to 365) on the unturned plate, and of the picture of a month (0 to 11). */
export const onDisc = n => -(n - 0.5) * DAY, ofMonth = m => -(m + 0.5) * 30;
export const dayLetter = n => 'abcdefg'[(n - 1) % 7];

/** Number of the day on the plate; in a leap year 25 February still shows the 24th, and so on until the 29th. */
export function dayOfPlate(y, month, day) {
  let n = day; for (let m = 0; m < month; m++) n += DAYS[m].length;
  return n - (month === 1 && day > 24 && new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1 ? 1 : 0);
}
/** Letters of the Sundays of a year; a leap year has two, the first until 24 February. */
export function sundayLetter(y) {
  const at = (m, d) => dayLetter(((7 - new Date(Date.UTC(y, m, d)).getUTCDay()) % 7) + dayOfPlate(y, m, d)), a = at(0, 1), b = at(2, 1);
  return a === b ? a : a + b;
}

export function pose(ms, zone) {
  const sky = zone ? dial(ms, zone) : dial(ms), wall = zone ? zone.wall : -new Date(ms).getTimezoneOffset();
  const d = new Date(ms + wall * 6e4), y = d.getUTCFullYear(), n = dayOfPlate(y, d.getUTCMonth(), d.getUTCDate()), [name, syllable] = FLAT[n - 1];
  return { hand: sky.hand, dec: sky.dec, day: n, disc: -onDisc(n), month: d.getUTCMonth(), name: name.replace('*', ''), syllable, letter: dayLetter(n), sundays: sundayLetter(y) };
}
