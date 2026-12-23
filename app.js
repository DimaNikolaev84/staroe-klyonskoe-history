'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.toLowerCase().replaceAll('ё','е').replaceAll('лепех','лепих').trim();
const docs=[
 ['1858','Ревизская сказка','Семья Григория Ачкасова','ГАРО 129/54/108, т. 3, двор № 113','gr eg peac',['20210831_152913.jpg','20210831_152916.jpg']],
 ['1876','Метрическая книга','Венчание Никиты и Епистимии','17 октября по старому стилю · часть II, № 18','nik epis eg peac',['IMG_6317.JPG']],
 ['1893','Метрическая книга','Рождение Петра Никитовича','9 июня по старому стилю · часть I, № 58','petr nik marfa',['IMG_8263.JPG']],
 ['1906','Исповедная роспись','Дом Ивана Абрамовича Ожерельева','Погореловка · ГАРО 627/165/16, двор № 222','ivanabr zot mat ir eli sta and',['20210826_144555.jpg','20210826_144602.jpg']],
 ['1912','Метрическая книга','Венчание Петра и Ирины','1 октября по старому стилю · часть II, № 17','petr ir',['IMG_8173.JPG']],
 ['1913','Метрическая книга','Рождение Петра Петровича','21 августа по старому стилю · часть I, № 119','pp petr ir',['IMG_8243.JPG']],
 ['1664','Сметная книга','Степан Данилов и его сыновья','РГАДА 210/6е/15, л. 162–162 об.','sty yuda fed',['20221226_180954.jpg','20221226_180958.jpg']],
 ['1675','Сметная книга','Юдка Степанов на городовой службе','РГАДА 210/6е/23, л. 190, расшифровка на с. 131','yuda',['20221227_155913.jpg']],
 ['1697','Разборная книга','Служба Юды в Клёнском','РГАДА 210/6д/169, л. 362','yuda',['IMG_0636.JPG']],
 ['1795','Ревизская сказка','Семья Филиппа Лепихова','ГАРО 129/7/77, л. 830','phil art er',['20210907_135739.jpg']],
 ['1834','Ревизская сказка','Три поколения семьи Ерофея','ГАРО 129/32/163, двор № 188','er ivaner ivani',['20210816_145934.jpg','20210816_145946.jpg']],
 ['1944','Алфавитная карта','Пётр Петрович на службе','Форма № 1 · сведения о службе за 1944 год','pp',['00000117.jpg']],
 ['1939–1955','Учётно-послужная картотека','Служба Григория Лепихова','Подольский РВК · Черноморский флот','gp',['2026-11-16_16-30-47.png','2026-11-16_16-30-14.png']],
 ['1944','Наградной лист','Медаль Ушакова','21 апреля 1944 года · Григорий Петрович Лепихов','gp',['00000298.jpg']],
 ['1945','Наградной лист','Орден Красной Звезды','30 сентября 1945 года · Григорий Петрович Лепихов','gp',['00000972.jpg']],
 ['1944–1954','Картотека награждений','Награды Григория Лепихова','Медали и два ордена Красной Звезды','gp',['2026-11-16_16-32-25.png']]
];
const extracts=[
 'В одном дворе с Григорием Семёновым записаны сыновья Егор, 10 лет, и Пётр, 6 лет. Епистимия в этом дворе не названа.',
 'Никита Иванович Лепихов и Епистимия Григорьевна Ачкасова венчались 17 октября. Поручителями по невесте были Пётр и Егор Григорьевичи Ачкасовы. Их родство с невестой требует проверки.',
 'Пётр родился и был крещён 9 июня. Его родители — Никита Иванов Лепихов и Марфа Матвеева. В записи отмечен второй брак Никиты и первый брак Марфы.',
 'В семье Зота Ивановича и Матрёны Алексеевны указаны две дочери. Ирине 11 лет, Елисавете 8.',
 'Жениху Петру Никитину Лепихову 19 лет, невесте Ирине Зотовой Ожерельевой 17. По новому стилю венчание состоялось 14 октября.',
 'У Петра и Ирины родился сын Пётр. Его крестили в день рождения, 3 сентября по новому стилю.',
 'Степан Данилов состоял на городовой службе. В записи названы Фетька в рейтарах, Юдка 17 лет и Якушка 10 лет. Который из двух возможных тёзок в писцовой книге был рейтаром, пока неизвестно.',
 'По расшифровке, Юдка Степанов состоял на городовой службе. В записи также упомянут его брат Якушка.',
 'В книге указано, что Юда нёс городовую службу без жалованья с поместья в селе Клёнском.',
 'В ревизии однодворцев указано, что Филипп умер в 1792 году. В семье перечислены его сыновья Дмитрий, Артемий и Кузьма.',
 'В списке однодворцев записаны глава двора Ерофей, его сын Иван и внук Иван.',
 'На карте с фотографией указаны имя и отчество Петра Петровича, год рождения 1913 и звание рядового. Дата составления карты не указана.',
 'В картотеке указаны служба на эсминце «Бодрый», звание капитана и окончание службы 18 января 1955 года. Сводная запись приводит две даты рождения.',
 'В наградном листе Григорий назван старшим краснофлотцем. В документе упомянуто его участие в обороне Одессы.',
 'В наградном листе описано, как в июле 1942 года в Поти Григорий тушил пожар на корабле.',
 'В картотеке указаны два ордена Красной Звезды, медаль Ушакова, медали «За боевые заслуги», «За оборону Одессы», «За оборону Севастополя» и «За оборону Кавказа».'
];
// A social estate alone does not establish a trade. Keep uncertain identities explicit.
const estate1795='ГАРО 129/7/77, л. 830 (№ 272 по внутренней описи)';
const estate1834='ГАРО 129/32/163, двор № 188';
const wedding1912='Метрическая книга, 1912, часть II, № 17';
const serviceQuotes={
 sty:{
  text:'Степан Данилов сын Лепехов в городовой службе на мерине с пищалью Государевою.',
  page:125,doc:6
 },
 yuda:{
  text:'Юдка Степанов сын Лепехов в городовой службе на меринке с пищалью. У него брат Якушка 15 лет. Поместья 60 чети.',
  page:131,doc:7
 }
};
function serviceQuote(key){
 const quote=serviceQuotes[key];
 if(!quote)return '';
 const {text,page,doc}=quote;
 const [year,,,ref]=docs[doc];
 return '<figure class="quotation"><blockquote>«'+esc(text)+'»</blockquote>'+
  '<figcaption>Сметная книга, '+year+' год · Печатная расшифровка, с. '+page+'<br>'+esc(ref.split(', расшифровка')[0])+
  '<br><button data-doc="'+doc+'">Открыть архивный лист ↗</button></figcaption></figure>';
}
const profiles={
 pp:['Служба','В алфавитной карте Пётр записан рядовым. В ней упомянута служба в действующей армии в 1944 году. Фотография взята из этой карты. Имя, отчество и год рождения совпадают, но место рождения не указано. Принадлежность снимка стоит подтвердить по семейным фотографиям.','Алфавитная карта, форма № 1 · 00000117.jpg'],
 gp:['Служба','В 1939 году Григория призвал Подольский райвоенкомат. Он служил на эсминце «Бодрый» Черноморского флота. В июле 1942 года в Поти участвовал в тушении пожара на корабле. В учётной карточке указаны звание капитана и дата окончания службы — 18 января 1955 года.','Учётно-послужная картотека и наградной лист 1945 года'],
 sty:['Служба','В той же записи перечислены сыновья Степана. Фетька служил в рейтарах, дома оставались 17-летний Юдка и 10-летний Якушка.','РГАДА 210/6е/15, л. 162–162 об.'],
 yuda:['Служба','В разборной книге 1697 года сказано, что Юда нёс городовую службу с поместья в Клёнском без жалованья.','РГАДА 210/6д/169, л. 362'],
 fed:['Служба · возможное совпадение','В 1664 году сын Степана Данилова Фетька служил в рейтарах. В писцовой книге 1650–1652 годов имя Федька, возможно, записано дважды. Неясно, о ком из них идёт речь.','РГАДА 210/6е/15, л. 162–162 об. и 1209/1/1014, л. 115 об.–116'],
 phil:['Сословие','Семья Филиппа учтена среди однодворцев Старого Клёнского. Ревизия 1795 года отмечает, что сам Филипп умер в 1792 году.',estate1795],
 art:['Сословие','В 1795 году Артемий записан в ревизии однодворцев Старого Клёнского в семье Филиппа.',estate1795],
 er:['Сословие','Однодворец Старого Клёнского. В ревизии 1834 года Ерофей указан главой двора № 188.',estate1834],
 ivaner:['Сословие','В 1834 году записан среди однодворцев Старого Клёнского в семье отца, Ерофея Артемьевича.',estate1834],
 ivani:['Сословие','В 1834 году записан среди однодворцев Старого Клёнского в семье деда, Ерофея Артемьевича.',estate1834],
 nik:['Сословие','Государственный крестьянин села Старого Клёнского. Так Никита назван при венчании в 1876 году и при крещении сына Петра в 1893 году.','Метрические книги, 1876, № 18 и 1893, № 58'],
 petr:['Сословие','Крестьянин села Старого Клёнского. Так Пётр записан при венчании и при крещении сына.',wedding1912+' и 1913, часть I, № 119'],
 ir:['Сословие','В записи о венчании Ирина названа «крестьянской девицей» села Старого Клёнского.',wedding1912]
};
for(const [key,first] of [['sta','Степан'],['and','Андрей']]){
 profiles[key]=['Сословие · возможное совпадение','Поручитель Ирины '+first+' Иванов Ожерельев назван крестьянином Старого Клёнского. Пока не установлено, тот ли это человек, что записан в семье Зота в 1906 году.',wedding1912];
}
const main=GROUPS[0];
// The family identifies the brothers. The service records do not name their parents.
main[4].push(['gp',0,0,'Григорий Петрович','Лепихов','апрель 1919 · Старое Клёнское','По семейным сведениям, младший брат Петра Петровича. В учётно-послужной карточке стоит 20 апреля 1919 года. В сводной записи встречается и 12 апреля. Точная дата требует сверки.','Семейные сведения о родстве, учётно-послужная картотека, наградные листы 1944 и 1945 годов.']);
main[5].push(['petr','gp','family'],['ir','gp','family']);
main[4].push(['marfa',0,0,'Марфа Матвеевна','Лепихова по мужу','мать Петра','В метрике Петра названа Марфой Матвеевой. Для неё это первый брак, для Никиты второй. Девичья фамилия неизвестна.','МК 1893 № 58']);
main[5].push(['nik','marfa','marry'],['marfa','petr']);
// Keep household 23 available in the Ozherelev register only.
const household23=new Set(['alandoz','zotal','efz','vaz']);
for(const group of GROUPS.filter(g=>['early','oz'].includes(g[0]))){
 for(const n of group[4])if(!household23.has(n[0])&&!main[4].some(m=>m[0]===n[0]))main[4].push(n);
 for(const edge of group[5])if(!household23.has(edge[0])&&!household23.has(edge[1])&&!main[5].some(([a,b])=>a===edge[0]&&b===edge[1]))main[5].push(edge);
}
// Branch-only additions must follow the merge into the main tree.
const oz=GROUPS.find(g=>g[0]==='oz');
const laterOz=new Set(['zot','ir','mat','eli','sta','and','anna-prokopievna-oz']);
oz[4].push(...main[4].filter(([k])=>laterOz.has(k)));
const ozKeys=new Set(oz[4].map(([k])=>k));
oz[5].push(...main[5].filter(([a,b])=>ozKeys.has(a)&&ozKeys.has(b)&&(laterOz.has(a)||laterOz.has(b))));
const census='РГАДА 1209/1/1014, л. 133 об., № 275. Писцовая книга 1650–1652 годов.';
oz[4].push(
 ['mikhail-nef',0,0,'Михаил Нефёдович','Ожерельев','18 лет в 1744','В ревизии 1763 года Пётр назван родным братом Михаила. В 1782 году отчество Михаила читается как Иевов, в 1795 и 1811 годах — Нефёдов.','РГАДА 350/2/1403, л. 82 об. и 350/2/1410, л. 126–126 об. ГАРО 129/1/63, л. 226.'],
 ['omelyan-oz',0,0,'Омельян Павлов','Ожерельев','Клённая Поляна · 1650–1652','В писцовой книге названы три сына Омельяна. Связь этой семьи с Нефёдом пока не установлена.',census]
);
oz[5].push(['nefed','mikhail-nef','work']);
for(const [k,first,age] of [['ofonka-oz','Офонка','17 лет'],['mikifor-oz','Микифорко','9 лет'],['stenka-oz','Стенька','4 года']]){
 oz[4].push([k,0,0,first,'Ожерельев',age+' в 1650–1652','В писцовой книге Клённой Поляны записан сыном Омельяна Павлова. Имя приведено в форме из записи.',census]);
 oz[5].push(['omelyan-oz',k]);
}

// Клёнское: keep the relationships stated in each record distinct from inferred identities.
const klen1675='РГАДА 210/6е/23, л. 191, снимок 20221227_155922.jpg.';
const klen1703='РГАДА 210/6е/43, л. 92–92 об., снимки 20221221_180732.jpg и 20221221_180745.jpg.';
const klen1719='РГАДА 350/2/1399, л. 287.';
const ivan1719='РГАДА 350/2/1382, л. 86 об. (00000091.jpg); 350/2/1397, л. 1021 об. (00001025.jpg); 350/2/1399, л. 287 об. (20230814_135524.jpg).';
const klenBrothers1719='РГАДА 350/2/1382, л. 86 об. (00000091.jpg); 350/2/1397, л. 1021 об. (00001025.jpg).';
const ivanovBrothers='РГАДА 350/2/1403, л. 83 (00000086.jpg); 350/2/1410, л. 126 об. (00000128.jpg).';
const omelyan=oz[4].find(n=>n[0]==='omelyan-oz');
omelyan[6]='В писцовой книге 1650–1652 годов названы Офонка, Микифорко и Стенька. Емелька, 18 лет, в 1674–1675 годах назван братом Стеньки Амельянова. Емелька добавлен как вероятный сын Омельяна: связь зависит от отождествления Стеньки в двух книгах. Возможная связь этой семьи с Нефёдом через Степана и Микиту показана пунктиром; прямого доказательства нет.';
omelyan[7]=census+' '+klen1675;
const sten=oz[4].find(n=>n[0]==='stenka-oz');
sten[3]='Стенька (Степан Емельянович)';
sten[5]='4 года в 1650–1652 · вероятное отождествление';
sten[6]='В 1650–1652 годах Стенька записан сыном Омельяна Павлова. В 1674–1675 годах Стенька Амельянов записан с братом Емелькой, 18 лет. Вероятно, это тот же Степан Емельянов, что в Клёнском в 1703 году. В его записи читается «у него Ефимка да Иванъ», а у Ефима назван сын Савостьян. Ефим в 1719 году назван Степановым. Не путать со Степаном Никитичем, которому в 1719 году было около 10 лет.';
sten[6]+=" В этой записи по расшифровке Ирины названы четыре сына Степана: Ефим, Микита, Сергей и Иван. Ефим и Иван читаются увереннее; Микита и особенно Сергей требуют сверки. Микита — возможный отец Нефёда, но отцовство не установлено.";
sten[7]=[census,klen1675,klen1703,klen1719].join(' ');
oz[4].push(
 ['emelka-oz',0,0,'Емелька','Ожерельев','18 лет в 1674–1675','Прямо назван братом Стеньки Амельянова в Клёнском. Запись не называет отца Емельки. Связь с Омельяном Павловым отмечена как рабочая версия.',klen1675],
 ['efim-stepanov-oz',0,0,'Ефим Степанович','Ожерельев','60 лет в 1719 · отставной рейтар','В 1703 году Ефимка записан у Степана Емельянова, и у Ефима назван сын Савостьян. В 1719 году прямо назван Ефим Степанов сын Ожерельев, с сыном Савостьяном. Две записи дают сильное основание считать Степана Емельянова отцом Ефима. В сказке 1719 года после детей и племянников Ефима записан «брат Иван». По построению записи это, вероятнее всего, брат Ефима. Аврам, 20 лет, записан следом, но его родство не установлено.',klen1703+' '+klen1719+' '+ivan1719],
 ['ivan-stepanov-oz',0,0,'Иван','Ожерельев','упомянут в 1703','Назван вместе с Ефимкой в записи Степана Емельянова. Слово «дети» и отчество Ивана в этой строке не прочитаны, поэтому отцовство Степана отмечено как рабочая версия. У Ивана прямо назван сын Семка. Тождество с Иваном, названным братом в сказке Ефима 1719 года, не доказано.',klen1703],
 ['ivan-brother-efim-oz',0,0,'Иван','Ожерельев','80 лет в сказке 1719 · вероятный брат Ефима','В сказке Ефима после детей и племянников записано «братъ Иванъ восмидесяти лѣт». Свод дела 350/2/1397 даёт 80 и помету «умер»; в деле 350/2/1399 число выглядит как 13. Возраст 80 указывает на рождение около 1639 года, раньше предполагаемого отца Степана Емельяновича. Не отождествлён с Иваном 1703 года; отчество не установлено.',ivan1719],
 ['semyon-ivanov-1744-oz',0,0,'Семён Иванович','Ожерельев','Семка в 1703 (гипотеза) · 55 лет в 1744 · умер в 1749','В ревизии 1744 года прямо назван братом Григория Ивановича. В сказке Ефима Степановича 1719 года среди его племянников записаны Семён, 30 лет, и Григорий, 15 лет. Возраст обоих в ревизии 1744 года сходится ровно на 25 лет (55 и 40 лет). По рабочей гипотезе это тот же человек, что и Семка Иванов из записи 1703 года. Там Семка прямо назван сыном Ивана; связь Семёна из ревизии с этим конкретным Иваном на схеме показана как рабочая версия.',klen1703+' '+klenBrothers1719+' '+ivanovBrothers],
 ['grigory-ivanov-1744-oz',0,0,'Григорий Иванович','Ожерельев','ок. 1704 · 40 лет в 1744 · 59 лет в 1763','В ревизии 1744 года записан как Григорей Иванов сын Ожерелев, Семён прямо назван его братом. Вероятно, это Григорий, 15 лет, записанный вместе с Семёном среди племянников Ефима Степановича в Клёнском в 1719 году: возраст обоих в 1744 году совпадает с расчётом (15 → 40 и 30 → 55). Отца Григория звали Иваном; связь с Иваном из записи Степана Емельяновича 1703 года пока рабочая версия. Дети Григория: Кондратий, Автамон и Григорий.',klenBrothers1719+' '+ivanovBrothers],
 ['savostyan-efimov-oz',0,0,'Савостьян Ефимович','Ожерельев','25 лет в 1719','В 1703 и 1719 годах прямо назван сыном Ефима.',klen1703+' '+klen1719]
);
oz[5].push(['omelyan-oz','emelka-oz','work'],['stenka-oz','efim-stepanov-oz','work'],['stenka-oz','ivan-stepanov-oz','work'],['efim-stepanov-oz','savostyan-efimov-oz'],['efim-stepanov-oz','ivan-brother-efim-oz','kin'],['ivan-stepanov-oz','semyon-ivanov-1744-oz','work','Отец и сын · рабочая гипотеза'],['semyon-ivanov-1744-oz','grigory-ivanov-1744-oz','kin','Брат · подтверждено ревизией 1744 года']);

// Keep proposed links distinct from documented relationships.
const mikitaKey="mikita-stepanov-oz";
const nefedHypothesis=[["stenka-oz","mikita-stepanov-oz","hyp","Возможное родство · чтение Ирины, 1703"],["mikita-stepanov-oz","nefed","hyp","Возможный отец и сын · гипотеза"],[mikitaKey,"stepan-nikitin-oz","hyp","Отец — Никита; отождествление с Микитой Степановым — гипотеза"]];
oz[4].push(["mikita-stepanov-oz",0,0,"Микита (Никита) Степанов","Ожерельев","Клёнское · 1703, предварительное чтение","По расшифровке исследовательницы Ирины, в сметной книге 1703 года Микита назван среди сыновей Степана Емельянова Ожерельева из Клёнского. При сверке снимка чтение «Микитка» предварительное. Возможный отец Нефёда; прямой записи об отцовстве нет. Это не Микита Фомин Ожерельев из Максов.","РГАДА 210/6е/43, л. 92–92 об.; 350/2/1382, л. 86 об.; 350/2/1397, л. 1021 об.; 350/2/1403, л. 82 об.; 350/2/1410, л. 125 об.–126."]);
oz[4].push(["stepan-nikitin-oz",0,0,"Степан Никитин","Ожерельев","ок. 1709–1762","В 1744 году, в возрасте 35 лет, Степан назван двоюродным братом Савостьяна Ефимова. В ревизии 1763 года он записан как Степан Никитин сын Ожерельев, умерший в 1762 году. Отца звали Никитой; мог ли это быть Микита Степанов из записи 1703 года, пока не доказано. Нефёд — возможный брат Степана: в записи 1744 года неясно, к кому относится «ево» в словах «умершего брата ево Нефеда».","РГАДА 350/2/1403, л. 82 об.; 350/2/1410, л. 125 об.–126; 210/6е/43, л. 92–92 об. (возможное сопоставление)."]);
oz[5].push(...nefedHypothesis);
const nefedContext=new Set(['omelyan-oz','stenka-oz',mikitaKey,'mikhail-nef','stepan-nikitin-oz']);
main[4].push(...oz[4].filter(([k])=>nefedContext.has(k)&&!main[4].some(([m])=>m===k)));
main[5].push(...oz[5].filter(([a,b])=>(nefedContext.has(a)&&nefedContext.has(b))||(a==='nefed'&&b==='mikhail-nef')||(a===mikitaKey&&b==='nefed')));

const nefedEntry=oz[4].find(n=>n[0]==='nefed');
for(const n of new Set([nefedEntry,main[4].find(n=>n[0]==='nefed')])) if(n) n[6]+=" Возможный брат Степана Никитина Ожерельева; родство не доказано.";
oz[4].find(n=>n[0]===mikitaKey)[6]+=" Возможный отец и Степана Никитина, но отождествление его отца с Микитой Степановым пока не доказано.";

// Public branch summaries, drawn as people instead of separate prose-only pages.
const archiveLink=(uuid,scan)=>'<a class="source-link" href="https://yandex.ru/archive/catalog/'+uuid+'/'+scan+'">Скан в Яндекс Архиве ↗</a>';
const row=(key,first,last,label,bio,ref)=>[key,0,0,first,last,label,bio,ref];
function addGroup(key,title,members,links){
 const group=[key,title,0,0,members,links]; GROUPS.push(group); return group;
}
function combineGroups(key,title,groups,include=()=>true,withSpouses=false){
 const peopleByKey=new Map(), linksByKey=new Map(), members=new Set();
 for(const group of groups){
  for(const n of group[4])if(!peopleByKey.has(n[0]))peopleByKey.set(n[0],n);
  for(const edge of group[5]){
   const [a,b,t]=edge, token=t==='marry'?[a,b].sort().join('/') :a+'/'+b;
   if(!linksByKey.has(token))linksByKey.set(token,edge);
  }
 }
 for(const [k,n] of peopleByKey)if(include(n))members.add(k);
 if(withSpouses){
  const before=new Set(members);
  for(const [a,b,t] of linksByKey.values())if(t==='marry'&&peopleByKey.has(a)&&peopleByKey.has(b)&&(before.has(a)||before.has(b))){members.add(a);members.add(b)}
 }
 return addGroup(key,title,[...members].map(k=>peopleByKey.get(k)),[...linksByKey.values()].filter(([a,b])=>members.has(a)&&members.has(b)));
}
const historical=GROUPS.slice();
const nikolaev=addGroup('nikolaev','Николаевы',[
 row('yakov-nik','Яков','Николаев','Отец Василия','Связь с Трубниковом пока не подтверждена.','Семейные сведения.'),
 row('vasily-nik','Василий Яковлевич','Николаев','1919–1983','Танкист, кавалер ордена Красной Звезды.','Семейный архив.')
],[['yakov-nik','vasily-nik','family']]);
const kiselyov=addGroup('kiselyov','Киселёвы',[
 row('sisoy-kis','Сисой Пахомов','Киселёв','Харьково · умер в 1812','Сисой назван Киселёвым. В ревизии записаны сыновья Гаврила и Ефим.','ГАСО 10/1/142, двор № 20. '+archiveLink('5181c747-bf44-46ab-9f65-b1a3dfede056',1201)),
 row('gavrila-kis','Гаврила Сысоев','','Харьково','Сын Сисоя, отец Емельяна.','Ревизии 1816 и 1850 годов. '+archiveLink('f99bb836-24ea-4f1b-bf29-54837ae089a0',353)),
 row('efim-kis','Ефим Сысоев','','Харьково','Сын Сисоя.','ГАСО 10/1/142. '+archiveLink('5181c747-bf44-46ab-9f65-b1a3dfede056',1201)),
 row('emelyan-kis','Емельян Гаврилович','','Харьково','Сын Гаврилы, отец Феодота.','ГАСО 10/3/115. '+archiveLink('f99bb836-24ea-4f1b-bf29-54837ae089a0',353))
],[['sisoy-kis','gavrila-kis'],['sisoy-kis','efim-kis'],['gavrila-kis','emelyan-kis']]);
const kovalev=addGroup('kovalev','Ковалёвы',[
 kiselyov[4][3],
 row('feodot-kov','Феодот Емельянович','','Харьково','Венчался с Феодорой Прохоровной в 1869 году.','Метрическая книга Колковичей. '+archiveLink('2115b3ec-f569-491f-9e6b-f3896ad7b109',483)),
 row('feodora-pris','Феодора Прохоровна','','Приселье','Жена Феодота Емельяновича.','Метрическая книга Колковичей. '+archiveLink('2115b3ec-f569-491f-9e6b-f3896ad7b109',483)),
 row('il-kov','Илиодор Феодотов','','1878 · Харьково','Сын Феодота.','Метрическая книга. '+archiveLink('b83593c9-b98e-460c-bba3-1364dd7944c1',603)),
 row('iosif-kov','Иосиф Федотович','Ковалёв','1882 · Харьково','Сын Феодота. В деле 1928 года назван Иосифом Федотовичем Ковалёвым.','Метрика 1882 года; ГАСО Р-13/6/110. '+archiveLink('f13625de-0905-4f8e-9199-8943e18a49bf',674)),
 row('grigory-kov','Григорий Феодотов','','1885 · Харьково','Сын Феодота.','Метрическая книга. '+archiveLink('87cdc17e-69ec-42cf-a970-e0ee69893c41',661)),
 row('evfim-kov','Евфимий Феодотов','','1887 · Харьково','Сын Феодота.','Метрическая книга. '+archiveLink('794cc883-746e-47cf-a6df-0c80f880516f',631))
],[['emelyan-kis','feodot-kov'],['feodot-kov','feodora-pris','marry'],...['il-kov','iosif-kov','grigory-kov','evfim-kov'].map(k=>['feodot-kov',k])]);
const okunkov=addGroup('okunkov','Окуньковы',[
 row('vasily-oku','Василий Антонович','Окуньков','Шилово','Отец Клавдии.','Метрика Клавдии, ЦГА Москвы 203/780/3584, № 2. '+archiveLink('4c5b5b3f-d610-4343-8c21-88565dc499d9',293)),
 row('nat-oku','Наталья Алексеевна','','Шилово','Мать Клавдии.','Метрика Клавдии, ЦГА Москвы 203/780/3584, № 2. '+archiveLink('4c5b5b3f-d610-4343-8c21-88565dc499d9',293)),
 row('klav-oku','Клавдия Васильевна','Окунькова','1907 · Шилово','Дочь Василия Антоновича и Натальи Алексеевны.','ЦГА Москвы 203/780/3584, № 2. '+archiveLink('4c5b5b3f-d610-4343-8c21-88565dc499d9',293)),
 row('sofia-oku','Софья Васильевна','','Девичья фамилия уточняется','Связь с Окуньковыми из Шилова остаётся рабочей гипотезой. Метрика Софьи пока не найдена.','Семейные сведения; родство с Клавдией пока не доказано.')
],[['vasily-oku','nat-oku','marry'],['vasily-oku','klav-oku'],['nat-oku','klav-oku'],['vasily-oku','sofia-oku','hyp']]);
const full=FAMILY_EXPANSION;
const privateDatesExcluded=new Set(full.recent);
const datesAdded=new Map(full.people.map(n=>[n[0],n[8]]));
const imported=addGroup('imported','Из полного семейного древа',full.people,full.edges);
// Keep older links to cards and preserve the original document and portrait records.
const common=combineGroups('all','Общее древо',[...historical,nikolaev,kovalev,kiselyov,okunkov,imported]);
const expansions=new Map(full.people.map(n=>[n[0],n]));
for(const n of common[4]){
 const add=expansions.get(n[0]);
 if(!add)continue;
 if(!n[4]&&add[4])n[4]=add[4];
 if(add[6]&&['yakov-nik','sofia-oku','feodot-kov','gavrila-kis','grigory-kov','sisoy-kis'].includes(n[0]))n[6]=add[6]+' '+n[6];
}
const fullEdges=new Map(full.edges.map(e=>[e[0]+'/'+e[1],e]));
// A historical hypothesis takes priority over an older, less explicit version.
for(let i=0;i<common[5].length;i++){
 const e=common[5][i], newer=fullEdges.get(e[0]+'/'+e[1]);
 if(newer && ['hyp','hypkin'].includes(newer[2]))common[5][i]=newer;
}
const commonPeople=new Map(common[4].map(n=>[n[0],n]));
// User-approved display hypotheses, never treated as proven parentage.
const workingMotherPairs=[
 ['ged-216','ivani'], ['ged-214','nik'], ['ged-506','emelyan-kis'],
 ['ged-515','ged-75'], ['ged-600','art'], ['anna-oku','vasily-oku']
];
// No assumptions for known stepmothers or a spouse from a different marriage.
for(const [mother,child] of workingMotherPairs){
 if(commonPeople.has(mother)&&commonPeople.has(child)&&
    !common[5].some(([a,b])=>a===mother&&b===child)){
  common[5].push([mother,child,'hyp','Материнство — рабочее допущение, документом не подтверждено']);
 }
}
const neighbors=new Map();
for(const [a,b,t] of common[5]){
 if(t==='hypkin')continue;
 for(const [x,y] of [[a,b],[b,a]]){if(!neighbors.has(x))neighbors.set(x,[]);neighbors.get(x).push(y)}
}
function populate(g,test,extra=[],depth=2){
 const starters=new Set([...g[4].map(n=>n[0]),...extra]);
 for(const n of common[4])if(test(norm(n[4])))starters.add(n[0]);
 // Carry spouses and unnamed children shown next to the named lineage, not unrelated surnames.
 const seen=new Set(starters);let frontier=[...starters];
 for(let i=0;i<depth;i++){
  const next=[];
  for(const k of frontier)for(const x of neighbors.get(k)||[]){
   if(seen.has(x)||privateDatesExcluded.has(x))continue;
   const n=commonPeople.get(x);
   const paired=common[5].some(([a,b,t])=>t==='marry'&&((a===x&&b===k)||(a===k&&b===x)));
   if(n&&(!n[4]||paired&&i===0)){seen.add(x);next.push(x)}
  }
  frontier=next;
 }
 g[4]=common[4].filter(n=>seen.has(n[0])&&!privateDatesExcluded.has(n[0]));
 const keys=new Set(g[4].map(n=>n[0]));
 g[5]=common[5].filter(([a,b])=>keys.has(a)&&keys.has(b));
 return g;
}
const lepikhov=populate(addGroup('lepikhov','Лепиховы',[],[]),s=>s.startsWith('лепих'));
const achkasov=populate(addGroup('achkasov','Ачкасовы',[],[]),s=>s.startsWith('ачкасов'));
const mikhGroup=populate(GROUPS.find(g=>g[0]==='mikh'),s=>s.startsWith('михалев'));
populate(oz,s=>s.startsWith('ожерельев'));
populate(okunkov,s=>s.startsWith('окуньков')||s.startsWith('окунев')||s.startsWith('губкин'),['sofia-oku'],3);
populate(nikolaev,s=>s.startsWith('николаев'),[],2);
kovalev[1]='Ковалёвы-Киселёвы';
populate(kovalev,s=>s.startsWith('ковалев')||s.startsWith('киселев'),kiselyov[4].map(n=>n[0]).concat(['ged-502','ged-501','ged-512','ged-523','ged-526','ged-83']),5);
const umrikhin=populate(addGroup('umrikhin','Умрихины',[],[]),s=>s.startsWith('умрихин'));
const tsvetkov=populate(addGroup('tsvetkov','Цветковы',[],[]),s=>s.startsWith('цветков'),['sofia-oku'],1);
const pr=populate(addGroup('priselie','Приселье',[],[]),()=>false,['ged-83','feodora-pris','ged-703','ged-533'],5);
const popov=populate(addGroup('popov','Поповы',[],[]),s=>s.startsWith('попов'));
const gubkin=populate(addGroup('gubkin','Губкины',[],[]),s=>s.startsWith('губкин'));
const parentLink=t=>!t||t==='family'||t==='hyp'||t==='work';
const isOzh=n=>norm(n?.[4]||'').startsWith('ожерельев');
const pedigreeKeys=new Set([full.focus,'irina-nik']);
for(const child of pedigreeKeys){
 // Keep Feodora with her own family, but do not expand her ancestors in this view.
 if(child==='feodora-pris')continue;
 for(const [parent,k,t] of common[5]){
  if(k===child&&parentLink(t)&&!isOzh(commonPeople.get(parent)))pedigreeKeys.add(parent);
 }
}
const directSpouses=new Set();
// These documented marriages are visible in broader views, not in the primary pedigree.
const omittedDirectSpouses=new Set(['ged-513','epis']);
for(const [a,b,t] of common[5]){
 if(t!=='marry'||pedigreeKeys.has(a)===pedigreeKeys.has(b))continue;
 const spouse=pedigreeKeys.has(a)?b:a;
 if(commonPeople.has(spouse)&&!omittedDirectSpouses.has(spouse))directSpouses.add(spouse);
}
const directKeys=new Set([...pedigreeKeys,...directSpouses]);
const direct=addGroup('direct','Прямые предки',
 common[4].filter(n=>directKeys.has(n[0])),
 common[5].filter(([a,b,t])=>directKeys.has(a)&&directKeys.has(b)&&(
  t==='marry'?(pedigreeKeys.has(a)||pedigreeKeys.has(b)):
  pedigreeKeys.has(b)&&parentLink(t)&&(pedigreeKeys.has(a)||(!t||t==='family'))
 )));
const mainTabs=[direct,nikolaev,kovalev,lepikhov,okunkov];
const otherTabs=[achkasov,gubkin,mikhGroup,oz,popov,pr,umrikhin,tsvetkov];
const treeTabs=[...mainTabs,...otherTabs,common].map(g=>GROUPS.indexOf(g));
const allBranch=GROUPS.indexOf(common),directBranch=GROUPS.indexOf(direct);
const tabFocus={all:full.focus,direct:full.focus,nikolaev:'vasily-nik',kovalev:'sisoy-kis',lepikhov:'petr',oz:'nefed',mikh:'mat',achkasov:'eg',okunkov:'klav-oku',priselie:'ged-83',tsvetkov:'sofia-oku'};
const initialKey=b=>GROUPS[b][4].find(n=>n[0]===tabFocus[GROUPS[b][0]])?.[0]||GROUPS[b][4][0][0];
const visibleBranch=b=>treeTabs.includes(b)&&b!==allBranch&&b!==directBranch;
const people=new Map(),edges=[];
// Prefer the expanded record for the global graph, then append legacy-only edges.
for(const e of common[5])edges.push(e);
GROUPS.forEach((g,b)=>{
 for(const n of g[4]){
  if(!people.has(n[0])) people.set(n[0],{n,branches:[],records:[]});
  const p=people.get(n[0]);p.branches.push(b);
  if(!p.records.some(r=>r[6]===n[6]&&r[7]===n[7]))p.records.push(n);
 }
 for(const edge of g[5]) if(!edges.some(e=>e[0]===edge[0]&&e[1]===edge[1]))edges.push(edge);
});
const name=id=>people.get(id).n.slice(3,5).join(' ');
const link=id=>'<a class="chip" href="#person/'+id+'">'+name(id)+'</a>';
const related=(ids,id)=>ids.split(' ').includes(id);
const events=[
 ['1763','Степан Никитин Ожерельев','Назван с отчеством Никитин и отметкой о смерти в 1762 году. РГАДА 350/2/1410, л. 125 об.–126.','stepan-nikitin-oz'],
 ['1703','Микита Степанов в Клёнском: предварительное чтение',"В этой записи по расшифровке Ирины названы четыре сына Степана: Ефим, Микита, Сергей и Иван. Ефим и Иван читаются увереннее; Микита и особенно Сергей требуют сверки. Микита — возможный отец Нефёда, но отцовство не установлено. РГАДА 210/6е/43, л. 92–92 об..",'stenka-oz mikita-stepanov-oz nefed'],
 ['1719','Нефёд у Ефима Степанова','В сказке Нефёд записан среди племянников Ефима, 11 лет; отец прямо не назван. РГАДА 350/2/1382, л. 86 об.','nefed efim-stepanov-oz'],
 ['1744','Сыновья Нефёда','Названы Михаил (18 лет) и Пётр (8 лет). Нефёд умер до ревизии. РГАДА 350/2/1403, л. 82 об.','nefed mikhail-nef petr-oz'],
 ['1650–1652','Писцовая книга Клённой Поляны','В книге названы Степан Данилов и его двоюродный брат Павлик Елизарьев.','sty pavlik ery fed yuda'],
 ['1696–1697','Дети Юды','В списке читаются Алёшка и Александрик. Отождествление Александрика с Александром Юдовичем остаётся рабочей версией.','yuda aly alex'],
 ['1919','Рождение Григория Лепихова','Старое Клёнское. В документах указаны две даты — 12 и 20 апреля.','gp'],
 ['1949','Медаль «За боевые заслуги»','20 июня 1949 года · Григорий Петрович Лепихов','gp',15],
 ['1954','Второй орден Красной Звезды','5 ноября 1954 года · Григорий Петрович Лепихов','gp',15],
 ['1955','Окончание службы Григория','18 января 1955 года по учётно-послужной карточке.','gp',12],
 ['1744','Братья Лепеховы','Филиппу 12 лет. С ним записаны Степан, Агап и Артамон.','phil'],
 ['1834','Старшая линия Ожерельевых','Двор № 23. Связь этой семьи с Зотом Ивановичем пока не установлена.','alandoz zotal efz vaz'],
 ...docs.map(([year,,title,ref,ids],i)=>[year,title,i===6?extracts[i]:ref,ids,i])
].sort((a,b)=>parseInt(a[0])-parseInt(b[0]));
const places=[
 ['Старое Клёнское','В метрических книгах села сохранились записи о двух венчаниях и рождении двух поколений Лепиховых.','nik epis marfa petr ir pp gp',[1,2,4,5]],
 ['Погореловка','В исповедной росписи 1906 года семья Ирины записана во дворе № 222.','ivanabr zot mat ir eli sta and',[3]],
 ['Студеновка','Дворы № 359 и № 361 связывают семьи Лепиховых и Ожерельевых через браки дочерей.','ant mikh eflep evs',[]],
 ['Клённая Поляна','Так названо место в ранней записи 1650–1652 годов.','sty pavlik ery fed yuda',[]]
];
let branch=directBranch,id=full.focus,zoom=null,route='tree',all=false;
const mobile=()=>matchMedia('(max-width:760px)').matches;
const docButton=i=>'<button class="entry" data-doc="'+i+'"><img loading="lazy" alt="" src="scans/'+docs[i][5][0]+'"><span>'+docs[i][2]+'<span>'+docs[i][1]+' · '+docs[i][0]+' ↗</span></span></button>';
// Display the original photograph through a viewport. Coordinates refer to the full JPEG.
const portraits={
 pp:{file:'00000117.jpg',box:'15 578 230 322',label:'Пётр Петрович Лепихов',width:1689,height:1261,source:'Алфавитная карта',folder:'scans'},
 petr:{file:'СК00442_3.jpg',box:'1380 1270 615 861',label:'Пётр Никитович Лепихов'},
 ir:{file:'СК00442_6.jpg',box:'1105 532 1180 1652',label:'Ирина Зотовна Ожерельева'}
};
const treePortraitKeys=new Set(['pp','petr','ir','sty','yuda','alex','phil','art','er','ivaner','ivani','nik']);
function portraitThumb(key){
 return treePortraitKeys.has(key)?'portraits-web/'+key+'-thumb.webp':Object.hasOwn(reconstructedPortraits,key)?'portraits-reconstructed/'+key+'-thumb.webp':'';
}
function portrait(key,attributes='class="portrait"'){
 const src=portraitThumb(key);
 return src?'<img '+attributes+' src="'+src+'" width="128" height="180" alt="" loading="lazy" decoding="async">':'';
}
function showPortrait(key){
 const item=portraits[key];
 $('caption').textContent=item.label+' · '+item.file;
 $('next').hidden=true;
 $('photo').classList.remove('big');
 $('enlarge').textContent='Увеличить';
 const img=$('photo').firstElementChild;
 img.src='portraits-web/'+key+'-source.webp';
 img.alt=(item.source||'Памятник')+' · '+item.label;
 $('viewer').showModal();
}

const archivePortraitSource=Object.freeze({ir:'Фото с памятника',petr:'Фото с памятника',pp:'Алфавитная карта'});
const archivePortraitSizes=Object.freeze({"pp-original":[230,322],"pp-nb3":[490,613],"petr-original":[321,449],"petr-nb3":[333,416],"ir-original":[472,661],"ir-nb3":[490,613]});
function archivePortraitMarkup(key,label){
 if(!Object.hasOwn(archivePortraitSource,key))return '';
 const source=archivePortraitSource[key], preferOriginal=key==='petr';
 const first=preferOriginal?'original':'nb3', second=preferOriginal?'nb3':'original';
 const alt=esc(label);
 function img(version,description){
  const suffix=key+'-'+version, [width,height]=archivePortraitSizes[suffix];
  return '<img src="portraits-web/'+suffix+'.webp" width="'+width+'" height="'+height+'" alt="'+description+'" loading="lazy" decoding="async">';
 }
 return '<figure class="archive-portrait">'+img(first,alt)+'<figcaption>'+source+' · '+(preferOriginal?'Оригинал':'Ретушь Nano Banana 3')+'</figcaption><details><summary>'+(preferOriginal?'Сравнить с ретушью':'Показать оригинал')+'</summary>'+img(second,alt+' — '+(preferOriginal?'ретушь':'оригинал'))+'<p>'+(preferOriginal?'Ретушь Nano Banana 3. Модель изменила деталь на фуражке.':'Необработанный фрагмент архивного снимка.')+'</p></details></figure>';
}

const reconstructedPortraits=Object.freeze({
 "epis":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1876 года · альбуминовая карточка"},
 "ged-214":{width:416,height:520,caption:"Художественная реконструкция · Условный образ середины 1850-х · амбротип"},
 "ged-216":{width:416,height:520,caption:"Художественная реконструкция · Условный образ около 1834 года · графит"},
 "ged-503":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1816 года · уголь"},
 "ged-506":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1816 года · сепия и акварель"},
 "ged-513":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1850 года · графит"},
 "ged-515":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1901 года · желатиносеребряный портрет"},
 "ged-600":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1795 года · сангина и уголь"},
 "anna-oku":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1876 года · родство с Василием не подтверждено"},
 "sisoy-kis":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1811 года · графит и сепия"},
 "gavrila-kis":{width:416,height:520,caption:"Художественная реконструкция · Образ середины 1830-х · уголь"},
 "emelyan-kis":{width:416,height:520,caption:"Художественная реконструкция · Образ середины 1840-х · графит"},
 "feodot-kov":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1917 года · по сведениям о крестьянском хозяйстве"},
 "feodora-pris":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1882 года · альбуминовая карточка"},
 "iosif-kov":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1928 года · желатиносеребряный портрет"},
 "marfa":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1893 года · кабинетная фотокарточка"},
 "ged-83":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1850 года · графит"},
 "ged-511":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1843 года · графит"},
 "ged-512":{width:416,height:520,caption:"Художественная реконструкция · Условный образ первой половины XIX века"},
 "ged-213":{width:416,height:520,caption:"Художественная реконструкция · Условный образ первой трети XIX века"},
 "ged-215":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1800 года · графит и сепия"},
 "ged-502":{width:416,height:520,caption:"Художественная реконструкция · Условный образ XVIII века · родство предположительное"},
 "ged-530":{width:416,height:520,caption:"Художественная реконструкция · Условный образ начала XIX века"},
 "ged-532":{width:416,height:520,caption:"Художественная реконструкция · Условный образ 1830-х годов"},
 "ged-701":{width:416,height:520,caption:"Художественная реконструкция · Условный образ рубежа XVIII–XIX веков"},
 "yakov-nik":{width:416,height:520,caption:"Художественная реконструкция · Условный образ около 1919 года"},
 "ged-77":{width:416,height:520,caption:"Художественная реконструкция · Условный образ около 1919 года"},
 "vasily-oku":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1907 года · родство с Софьей не подтверждено"},
 "nat-oku":{width:416,height:520,caption:"Художественная реконструкция · Образ около 1907 года · родство с Софьей не подтверждено"},
 "anton-oku":{width:416,height:520,caption:"Художественная реконструкция · Условный образ конца XIX века"},
 "alexey-gub":{width:416,height:520,caption:"Художественная реконструкция · Условный образ рубежа XIX–XX веков"},
 sty:{width:416,height:516,caption:'Художественная реконструкция · 1660-е годы'},
 yuda:{width:416,height:520,caption:'Художественная реконструкция · 1675 год. Мерин и пищаль упомянуты в записи о службе.'},
 alex:{width:416,height:520,caption:'Художественная реконструкция · около 1719 года'},
 phil:{width:416,height:520,caption:'Художественная реконструкция · не архивное фото'},
 art:{width:416,height:520,caption:'Художественная реконструкция · не архивное фото'},
 er:{width:416,height:520,caption:'Художественная реконструкция · не архивное фото'},
 ivaner:{width:416,height:520,caption:'Художественная реконструкция · не архивное фото'},
 ivani:{width:416,height:520,caption:'Художественная реконструкция · не архивное фото'},
 nik:{width:416,height:520,caption:'Художественная реконструкция · не архивное фото'}
});
function reconstructedPortraitMarkup(key,label){
 if(!Object.hasOwn(reconstructedPortraits,key))return '';
 const {width,height,caption}=reconstructedPortraits[key];
 return '<figure class="archive-portrait"><img src="portraits-reconstructed/'+key+'.webp" width="'+width+'" height="'+height+'" loading="lazy" decoding="async" alt="Художественная реконструкция: '+esc(label)+'"><figcaption>'+esc(caption)+'</figcaption></figure>';
}

function chartYears(k){return privateDatesExcluded.has(k)?'':(datesAdded.get(k)||{'il-kov':'род. 1878','evfim-kov':'род. 1887','grigory-kov':'род. январь 1885'}[k]||years(k));}
function detail(){
 const {n,branches,records}=people.get(id);
 const more=expansions.get(id);
 const profile=profiles[id];
 const subtitle=n[5].split(' · ').filter(part=>!/^([0-9]{4}|ок\.|род\.|родился|умер до|венчание)/.test(part)).join(' · ');
 const parents=edges.filter(([a,b,t])=>b===id&&(!t||t==='family')).map(([a])=>a);
 const siblings=[...new Set(edges.filter(([a,b,t])=>parents.includes(a)&&b!==id&&(!t||t==='family')).map(([,b])=>b))];
 const relations=edges.filter(([a,b])=>a===id||b===id).map(([a,b,t,label])=>{
  const other=a===id?b:a;
  const kind=label||{family:(a===id?'Ребёнок':'Родитель')+' · по семейным сведениям',hyp:'Гипотеза',hypkin:'Возможное родство',work:'Рабочая версия',marry:'Брак',kin:'Родственная связь'}[t]||(a===id?'Ребёнок':'Родитель');
  return '<a class="entry" href="#person/'+other+'">'+portrait(other)+'<span>'+name(other)+'<span>'+kind+'</span></span></a>';
 }).join('');
 const papers=docs.map((d,i)=>related(d[4],id)?docButton(i):'').join('');
 const block=(title,html)=>html?'<div class="block"><small>'+title+'</small>'+html+'</div>':'';
 $('detail').innerHTML='<div class="row"><small>Семейная карточка</small><button id="copy">Ссылка ↗</button></div>'+
 (portraits[id]?'<button class="memorial" title="Открыть исходный снимок" data-portrait="'+id+'">'+portrait(id)+'<span>'+(portraits[id].source||'Фото с памятника')+' ↗</span></button>':'')+
 archivePortraitMarkup(id,portraits[id]?.label||name(id))+
 reconstructedPortraitMarkup(id,name(id))+
 '<h2>'+n[3]+'<br>'+n[4]+'</h2><div class="life">'+chartYears(id)+'</div>'+(subtitle?'<div class="muted">'+subtitle+'</div>':'')+'<p>'+n[6]+'</p>'+
 (profile?block(profile[0],serviceQuote(id)+'<p>'+esc(profile[1])+'</p><p class="muted">'+esc(profile[2])+'</p>'):'')+
 (route==='people'?'<a class="chip primary" href="#person/'+id+'">На схему →</a>':'')+
 (id==='gp'?block('Награды','<p>'+extracts[15]+'</p>'):'')+
 block('Родственные связи',relations)+block('Документы',papers)+block('Братья и сёстры',siblings.map(link).join(''))+
 block('Ветви',branches.filter(visibleBranch).map(b=>'<button class="chip" data-branch="'+b+'" data-keep="1">'+GROUPS[b][1]+'</button>').join(''))+
 block('События',events.filter(e=>related(e[3],id)).map(e=>'<p><b>'+e[0]+'</b> · '+e[1]+'</p>').join(''))+
 block('Датировка',[datesAdded.get(id)&&esc(datesAdded.get(id)),lifeDates[id]?.[1]].filter(Boolean).join('<br>'))+block('Источники',records.map((r,i)=>(i?'<p>'+r[6]+'</p>':'')+'<p class="muted">'+r[7]+'</p>').join(''))+
 '<a class="chip" href="#research">Семьи и источники ↗</a>';
 $('detail').scrollTop=0;
 $('copy').onclick=async()=>{
  const url=location.href.split('#')[0]+'#person/'+id+'/'+branch;
  try{await navigator.clipboard.writeText(url);$('copy').textContent='Скопировано'}catch{prompt('Ссылка на карточку',url)}
 };
}
const canvas=$('canvas');
const draw=(fit=false)=>treeView.draw(fit);
function list(){
 const words=norm($('query').value).split(/\s+/);
 const items=[...people].filter(([k,p])=>{
  const aliases={'stepan-nikitin-oz':'Никитич Никитинов Микитин Ожерелев Ожирельев Ажерельев',[mikitaKey]:'Никита Никитка Микитка Степанович Ожерелев Ожирельев Ажерельев',nefed:'Нефет Ожерелев Ожирельев Ажерельев',yuda:'Юдка Юды Юде',alex:'Александрик Юдин',ir:'Зотова Зотьевна',petr:'Никитин',mat:'Алексеевна',epis:'Епистимея',marfa:'Матвеева','semyon-ivanov-1744-oz':'Семка Иванов Семён Иванов Семка Иванов сын Ожерелев','grigory-ivanov-1744-oz':'Григорий Иванов Григорей Иванов сын Ожерелев Ожирельев Ажерельев'};
  const hay=norm(name(k)+' '+(aliases[k]||''));
  return (all||words[0]||p.branches.includes(branch))&&words.every(w=>hay.includes(w));
 }).sort((a,b)=>a[1].n[4].localeCompare(b[1].n[4],'ru'));
 $('register').innerHTML='<small>Найдено · '+items.length+'</small>'+items.map(([k,p])=>'<button data-id="'+k+'" class="entry '+(id===k?'active':'')+'">'+portrait(k)+'<span>'+name(k)+'<span>'+[chartYears(k),p.branches.filter(visibleBranch).map(b=>GROUPS[b][1]).join(' / ')].filter(Boolean).join(' · ')+'</span></span></button>').join('')+
 (!items.length?'<p>Совпадений нет. Попробуйте часть имени или фамилии.</p>':'');
}
function render(){
 const parts=location.hash.slice(1).split('/');
 if(parts[0]==='person'&&parts[1]==='semka-ivanov-1703-oz')parts[1]='semyon-ivanov-1744-oz';
 route=parts[0]||'tree';
 if(route==='person'&&people.has(parts[1])){
  id=parts[1];const bs=people.get(id).branches;
  branch=parts[2]!==undefined&&bs.includes(+parts[2])?+parts[2]:bs.includes(branch)?branch:bs.find(visibleBranch)??bs[0];
  route='tree';
 }
 if(route==='people')all=true;
 if(parts[0]==='tree'||!parts[0]){
  treeView.reset();branch=treeTabs.find(b=>GROUPS[b][0]===(parts[1]==='kiselyov'?'kovalev':parts[1]))??directBranch;id=initialKey(branch);zoom=null;
 }
 if(route==='tree'&&parts[0]!=='person'&&!people.get(id).branches.includes(branch))branch=people.get(id).branches[0];
 if(!['people','timeline','places','docs','research'].includes(route))route='tree';
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+route));
 $('query').value='';
 $('hero').hidden=route!=='tree';
 $('explorer').hidden=!['tree','people'].includes(route);
 $('sources').hidden=route!=='research';
 $('page').hidden=!$('explorer').hidden||route==='research';
 if(!$('explorer').hidden){
  $('board').hidden=route==='people';$('register').hidden=!$('board').hidden;
  tabs();detail();
  if(route==='people')list();else draw();
 }else if(!$('page').hidden){
  const chips=ids=>ids.split(' ').map(link).join('');
  const grid=html=>'<div class="grid">'+html+'</div>';
  if(route==='docs')$('page').innerHTML='<h1>Документы</h1><p>Откройте снимок, чтобы рассмотреть запись крупнее.</p>'+grid(docs.map(([year,type,title,ref,ids,files],i)=>'<article><button data-doc="'+i+'"><img class="scan" loading="lazy" alt="'+title+'" src="scans/'+files[0]+'"></button><small>'+year+' · '+type+'</small><h3>'+title+'</h3><p class="muted">'+ref+'</p><p>'+extracts[i]+'</p><button class="chip primary" data-doc="'+i+'">Смотреть · '+files.length+' фото</button><div>'+chips(ids)+'</div></article>').join(''));
  if(route==='timeline')$('page').innerHTML='<h1>Хронология</h1><p>События и упоминания в записях XVII–XX веков</p>'+events.map(([year,title,text,ids,d])=>'<div class="event"><time>'+year+'</time><div><h3>'+title+'</h3><p>'+text+'</p>'+chips(ids)+(d!=null?docButton(d):'')+'</div></div>').join('');
  if(route==='places')$('page').innerHTML='<h1>Места</h1><p>Названия из семейных записей</p>'+grid(places.map(([title,text,ids,files])=>'<article><h3>'+title+'</h3><p>'+text+'</p>'+chips(ids)+files.map(docButton).join('')+'</article>').join(''));
 }
 if(!document.body.classList.contains('expanded')){
  if(parts[0]==='person'&&mobile())$('board').scrollIntoView();
  else if(parts[0]!=='person')window.scrollTo(0,0);
  else if($('board').getBoundingClientRect().bottom<200)$('board').scrollIntoView();
 }
}
function tabs(){
 $('ozLinks').hidden=route!=='tree'||GROUPS[branch][0]!=='oz';
 const activeTreeTab=treeTabs.includes(branch)?branch:({0:allBranch,1:GROUPS.indexOf(lepikhov),3:GROUPS.indexOf(achkasov),[GROUPS.indexOf(kiselyov)]:GROUPS.indexOf(kovalev)}[branch]??allBranch);
 if(route==='tree'){
  const href=g=>g===direct?'#tree':'#tree/'+g[0];
  const anchor=g=>'<a href="'+href(g)+'"'+(GROUPS[activeTreeTab]===g?' class="active" aria-current="page"':'')+'>'+g[1]+'</a>';
  const inOthers=otherTabs.includes(GROUPS[activeTreeTab]);
  $('tabs').innerHTML=mainTabs.map(anchor).join('')+
   '<select id="other-family" aria-label="Другие фамилии"'+(inOthers?' class="active"':'')+'><option value=""'+(inOthers?'':' selected')+'>Другие фамилии</option>'+
   otherTabs.map(g=>'<option value="'+href(g)+'"'+(GROUPS[activeTreeTab]===g?' selected':'')+'>'+g[1]+'</option>').join('')+'</select>'+anchor(common);
  $('other-family').onchange=e=>{if(e.target.value)location.hash=e.target.value};
 }else{
  $('tabs').innerHTML='<button data-branch="-1" class="'+(all?'active':'')+'">Все</button>'+treeTabs.filter(visibleBranch).map(b=>'<button data-branch="'+b+'" class="'+(b===branch&&!all?'active':'')+'">'+GROUPS[b][1]+'</button>').join('');
 }
 $('tabs').querySelector('.active')?.scrollIntoView({block:'nearest',inline:'nearest'});
 const c=$('tree-caption');
 c.hidden=route!=='tree'||![directBranch,allBranch,GROUPS.indexOf(kovalev),GROUPS.indexOf(okunkov),GROUPS.indexOf(nikolaev)].includes(branch);
 c.textContent=branch===directBranch?'Только прямые предки Дмитрия и Ирины: слева отцовская линия, справа материнская. Пунктиром отмечены гипотезы, в том числе связь с Окуньковыми.':branch===allBranch?'От предков до Дмитрия и Ирины. Пунктиром отмечены гипотезы; неподтверждённые отождествления не объединены.':branch===GROUPS.indexOf(kovalev)?'Две линии от Сисоя: через Гаврилу к Ковалёвым, через Ефима к Киселёвым. Когда появилась фамилия Ковалёв, пока не установлено.':branch===GROUPS.indexOf(okunkov)?'Софья Васильевна и семья из Шилова соединены пунктиром: родство не доказано.': 'Трубниково — направление поиска Якова, а не подтверждённое место его рождения.';

}
function select(k,b,showDetails=true){
 if(b==null)b=people.get(k).branches.includes(branch)?branch:people.get(k).branches[0];
 const hash='#person/'+k+'/'+b;
 if(location.hash!==hash)history.pushState(null,'',hash);
 render();
 if(showDetails&&treeView.showDetails()&&mobile()&&!document.body.classList.contains('expanded'))$('detail').scrollIntoView({block:'nearest'});
}
$('query').oninput=()=>{
 const searching=!!$('query').value.trim();
 $('board').hidden=searching||route==='people';$('register').hidden=!$('board').hidden;
 if($('board').hidden){list();$('register').scrollTop=0}else draw();
};
let currentDoc=0,frame=0;
function showDoc(i,f=0){
 currentDoc=i;frame=f;
 const [year,,title,,,files]=docs[i];
 $('caption').textContent=year+' · '+title+' ('+(f+1)+'/'+files.length+')';
 $('next').hidden=files.length===1;
 $('photo').classList.remove('big');$('enlarge').textContent='Увеличить';
 const img=$('photo').firstElementChild;img.src='scans/'+files[f];img.alt=title;
 if(!$('viewer').open)$('viewer').showModal();
}
$('close').onclick=()=>$('viewer').close();
$('next').onclick=()=>showDoc(currentDoc,(frame+1)%docs[currentDoc][5].length);
$('photo').onclick=$('enlarge').onclick=e=>{
 const area=$('photo'),img=area.firstElementChild,r=img.getBoundingClientRect();
 const scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight);
 const dx=e.target===img?(e.clientX-r.left-r.width/2)/scale:0;
 const dy=e.target===img?(e.clientY-r.top-r.height/2)/scale:0;
 const big=area.classList.toggle('big');
 $('enlarge').textContent=big?'Уместить':'Увеличить';
 if(big)area.scrollTo((img.width-area.clientWidth)/2+dx,(img.height-area.clientHeight)/2+dy);
};
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-id],[data-branch],[data-doc],[data-portrait]');
 if(!target)return;
 const d=target.dataset;
 if(d.portrait)return showPortrait(d.portrait);
 if(d.doc!==undefined)return showDoc(+d.doc);
 if(d.id){
  if(target.closest('#ozLinks')){treeView.reset();zoom=null;return select(d.id,branch,d.openCard!==undefined)}
  if(zoom<.6)zoom=null;
  return select(d.id);
 }
 const b=+d.branch;
 if(route==='people'&&!d.keep){
  all=b===-1;if(!all)branch=b;
  if(!all&&!people.get(id).branches.includes(branch)){id=GROUPS[b][4][0][0];detail()}
  $('query').value='';tabs();list();$('register').scrollTop=0;
 }else{
  treeView.reset();zoom=null;
  const group=GROUPS[b];
  if(!group)return;
  const keep=d.keep||(b===0&&people.get(id).branches.includes(b));
  const preferred=b===0?'ir':{early:'sty',oz:'nefed',side:'gr'}[group[0]];
  const fallback=group[4].some(([key])=>key===preferred)?preferred:group[4][0]?.[0];
  if(keep||fallback)select(keep?id:fallback,b,false);
 }
});
canvas.onkeydown=e=>{
 if(e.target.dataset.id&&['Enter',' '].includes(e.key)){
  e.preventDefault();select(e.target.dataset.id);canvas.querySelector('.active').focus({preventScroll:true});
 }
};
let drag;
canvas.onpointerdown=e=>{
 if(e.pointerType!=='mouse'||e.button!==0)return;
 drag=[e.clientX,e.clientY,canvas.scrollLeft,canvas.scrollTop];
};
canvas.onpointermove=e=>{
 if(!drag||!e.buttons)return;
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
 if(Math.hypot(dx,dy)>4){
  canvas.setPointerCapture(e.pointerId);canvas.classList.add('drag');
  canvas.scrollTo(drag[2]-dx,drag[3]-dy);
 }
};
window.onpointerup=window.onpointercancel=()=>{drag=null;canvas.classList.remove('drag')};
$('fit').onclick=()=>draw(true);
$('reset').onclick=()=>{zoom=1;draw()};
$('plus').onclick=()=>{zoom=Math.min(2,zoom+.15);draw()};
$('minus').onclick=()=>{zoom=Math.max(.15,zoom-.15);draw()};
$('full').onclick=()=>{
 const big=document.body.classList.toggle('expanded');
 $('full').title=big?'Свернуть':'Во весь экран';
 $('full').setAttribute('aria-label',$('full').title);
 draw();
};
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('viewer').open&&document.body.classList.contains('expanded'))$('full').click()});
window.onresize=()=>{if(canvas.clientWidth)draw()};
window.onhashchange=()=>{document.body.classList.remove('expanded');render()};

