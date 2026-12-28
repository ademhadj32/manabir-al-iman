/* Omra et Hajj : étapes. at = lieu sur la carte ; d = chapitre de Hisn al-Muslim ; turns = compteur de 7 ; v = verset */
M.rites = {
  umra: [
    { id: 'u1', at: 'miqat', t: M.t('الإحرام من الميقات', 'L\'ihram, au miqat'), x: M.t(
      ['اغتسل وتطيّب في بدنك قبل النية.', 'الرجل يلبس إزارًا ورداءً غير مخيطين، والمرأة تلبس ما شاءت من الثياب الساترة بلا نقاب ولا قفازين.', 'انوِ العمرة وقل: لبيك اللهم عمرة، ثم أكثر من التلبية حتى تبدأ الطواف.'],
      ['Faites le ghusl et parfumez le corps, avant l\'intention.', 'L\'homme porte deux pièces de tissu non cousues. La femme garde des vêtements couvrants, sans niqab ni gants.', 'Formulez l\'intention : « Labbayka Allahumma umra », puis répétez la talbiya jusqu\'au début du tawaf.']), d: 115 },
    { id: 'u2', at: 'makkah', turns: 1, t: M.t('الطواف سبعة أشواط', 'Le tawaf, sept tours'), x: M.t(
      ['كن على وضوء، واجعل الكعبة عن يسارك.', 'ابدأ من الحجر الأسود وانتهِ إليه، وكبّر عنده في كل شوط.', 'يكشف الرجل كتفه الأيمن، ويسرع في الأشواط الثلاثة الأولى إن تيسّر.', 'بين الركن اليماني والحجر الأسود قل الدعاء المأثور.', 'بعد الطواف صلِّ ركعتين خلف مقام إبراهيم إن تيسّر، ثم اشرب من زمزم.'],
      ['Soyez en état d\'ablution, la Kaaba à votre gauche.', 'Chaque tour commence et finit à la Pierre noire, avec le takbir.', 'L\'homme découvre l\'épaule droite et presse le pas aux trois premiers tours, si possible.', 'Entre le coin yéménite et la Pierre noire, dites l\'invocation rapportée.', 'Ensuite, priez deux rak\'as derrière la station d\'Ibrahim si possible, puis buvez de l\'eau de Zamzam.']), d: 117 },
    { id: 'u3', at: 'makkah', turns: 1, v: [2, 158], t: M.t('السعي بين الصفا والمروة', 'Le sa\'i entre Safa et Marwa'), x: M.t(
      ['ابدأ بالصفا واختم بالمروة: الذهاب شوط والرجوع شوط، حتى تتم سبعة.', 'استقبل القبلة على الصفا والمروة واذكر الله وادعُ.', 'يسرع الرجل بين العلمين الأخضرين.'],
      ['Commencez à Safa et finissez à Marwa : l\'aller compte un, le retour compte un, jusqu\'à sept.', 'Sur Safa et sur Marwa, tournez-vous vers la qibla, évoquez Allah et invoquez-Le.', 'L\'homme presse le pas entre les deux repères verts.']), d: 118 },
    { id: 'u4', at: 'makkah', t: M.t('الحلق أو التقصير', 'Se raser ou raccourcir les cheveux'), x: M.t(
      ['الرجل يحلق رأسه أو يقصّر من جميعه، والحلق أفضل.', 'المرأة تقص من أطراف شعرها قدر أنملة.', 'بهذا تمت عمرتك وحلّ لك ما حرم بالإحرام.'],
      ['L\'homme se rase la tête ou raccourcit tous ses cheveux ; raser est meilleur.', 'La femme coupe l\'extrémité de ses cheveux, de la longueur d\'une phalange.', 'Votre Omra est terminée : les interdits de l\'ihram sont levés.']) }
  ],
  hajj: [
    { id: 'h1', at: 'mina', t: M.t('8 ذو الحجة، يوم التروية: إلى منى', '8 Dhul-Hijja : départ pour Mina'), x: M.t(
      ['المتمتع يحرم بالحج من مكانه: لبيك اللهم حجًّا.', 'صلِّ في منى الظهر والعصر والمغرب والعشاء والفجر، كل صلاة في وقتها، مع قصر الرباعية.', 'بِت في منى وأكثر من التلبية.'],
      ['Celui qui fait le Hajj tamattu se remet en ihram là où il loge : « Labbayka Allahumma hajjan ».', 'À Mina, priez Dhuhr, Asr, Maghrib, Isha et Fajr, chacune à son heure, en raccourcissant celles de quatre rak\'as.', 'Passez la nuit à Mina et répétez la talbiya.']), d: 115 },
    { id: 'h2', at: 'arafat', t: M.t('9 ذو الحجة: الوقوف بعرفة', '9 Dhul-Hijja : la station à Arafat'), x: M.t(
      ['هذا ركن الحج الأعظم، ومن فاته الوقوف فاته الحج.', 'سر إلى عرفة بعد طلوع الشمس، وصلِّ الظهر والعصر جمعًا وقصرًا.', 'تأكد أنك داخل حدود عرفة، وأكثر من الدعاء حتى تغرب الشمس.'],
      ['C\'est le pilier majeur : qui manque Arafat manque le Hajj.', 'Partez après le lever du soleil ; priez Dhuhr et Asr réunies et raccourcies.', 'Vérifiez que vous êtes bien dans les limites d\'Arafat, et invoquez Allah jusqu\'au coucher du soleil.']), d: 119 },
    { id: 'h3', at: 'muzdalifa', t: M.t('ليلة 10: المبيت بمزدلفة', 'Nuit du 10 : Muzdalifa'), x: M.t(
      ['بعد الغروب انصرف بسكينة، وصلِّ المغرب والعشاء جمعًا في مزدلفة.', 'بِت فيها ثم صلِّ الفجر، واذكر الله حتى يسفر الصبح.', 'يجوز للضعفة ومن معهم الانصراف آخر الليل.', 'اجمع سبع حصيات صغيرة لرمي جمرة العقبة.'],
      ['Après le coucher du soleil, partez calmement et priez Maghrib et Isha réunies à Muzdalifa.', 'Passez-y la nuit, priez le Fajr, puis évoquez Allah jusqu\'à ce qu\'il fasse clair.', 'Les personnes faibles et leurs accompagnants peuvent partir en fin de nuit.', 'Ramassez sept petits cailloux pour la grande stèle.']), d: 120 },
    { id: 'h4', at: 'mina', t: M.t('10 ذو الحجة، يوم النحر', '10 Dhul-Hijja : le jour du sacrifice'), x: M.t(
      ['ارمِ جمرة العقبة بسبع حصيات، وكبّر مع كل حصاة، واقطع التلبية.', 'اذبح الهدي إن كنت متمتعًا أو قارنًا.', 'احلق أو قصّر، وبهذا يحصل التحلل الأول: يحل كل شيء إلا الجماع.', 'لا حرج في تقديم بعض هذه الأعمال على بعض.'],
      ['Lancez sept cailloux sur la grande stèle, avec le takbir à chaque caillou, et cessez la talbiya.', 'Offrez le sacrifice si votre Hajj est tamattu ou qiran.', 'Rasez ou raccourcissez les cheveux : première levée des interdits, tout redevient permis sauf les rapports conjugaux.', 'Changer l\'ordre de ces actes n\'est pas un problème.']), d: 121 },
    { id: 'h5', at: 'makkah', turns: 1, v: [22, 29], t: M.t('طواف الإفاضة والسعي', 'Tawaf al-ifada et sa\'i'), x: M.t(
      ['طواف الإفاضة ركن، ووقته من يوم النحر.', 'المتمتع يسعى سعي الحج، والمفرد والقارن يسعيان إن لم يسعيا مع طواف القدوم.', 'بهذا يحصل التحلل الكامل.'],
      ['Ce tawaf est un pilier ; il se fait à partir du jour du sacrifice.', 'En tamattu, on fait ensuite le sa\'i du Hajj ; en ifrad ou qiran, on le fait si on ne l\'a pas déjà fait à l\'arrivée.', 'Tous les interdits sont alors levés.']) },
    { id: 'h6', at: 'mina', v: [2, 203], t: M.t('11 و12 و13، أيام التشريق', '11, 12 et 13 : les jours de Tachriq'), x: M.t(
      ['بِت في منى، وارمِ الجمرات الثلاث كل يوم بعد الزوال: الصغرى ثم الوسطى ثم العقبة، بسبع حصيات لكل واحدة.', 'ادعُ بعد الصغرى والوسطى، ولا تقف بعد العقبة.', 'يجوز التعجل في اليوم الثاني عشر بالخروج من منى قبل الغروب.'],
      ['Passez les nuits à Mina. Chaque jour après midi, lapidez les trois stèles : la petite, la moyenne, puis la grande, sept cailloux chacune.', 'Invoquez Allah après la petite et la moyenne, mais pas après la grande.', 'On peut partir dès le 12, en quittant Mina avant le coucher du soleil.']), d: 121 },
    { id: 'h7', at: 'makkah', turns: 1, t: M.t('طواف الوداع', 'Le tawaf d\'adieu'), x: M.t(
      ['اجعل آخر عهدك بالبيت الطواف، سبعة أشواط، قبل السفر مباشرة.', 'يسقط عن الحائض والنفساء.'],
      ['Que votre dernier acte à La Mecque soit un tawaf de sept tours, juste avant le départ.', 'La femme en période de règles ou de lochies en est dispensée.']) }
  ]
};
M.hajjFacts = {
  miqat: [
    ['ذو الحليفة (أبيار علي)', 'Dhul-Hulayfa (Abyar Ali)', M.t('أهل المدينة ومن مرّ بها', 'Médine, et ceux qui passent d\'abord par Médine')],
    ['الجحفة (رابغ)', 'Al-Juhfa (Rabigh)', M.t('أهل الشام ومصر والمغرب العربي، ومنهم الجزائر', 'Syrie, Égypte et Maghreb, dont l\'Algérie')],
    ['قرن المنازل (السيل الكبير)', 'Qarn al-Manazil (As-Sayl al-Kabir)', M.t('أهل نجد والخليج', 'Najd et pays du Golfe')],
    ['يلملم (السعدية)', 'Yalamlam (As-Saadiya)', M.t('أهل اليمن ومن جاء من جهتها', 'Yémen et ceux qui viennent de ce côté')],
    ['ذات عرق', 'Dhat Irq', M.t('أهل العراق', 'Irak')]
  ],
  kinds: [
    [M.t('التمتع', 'Tamattu'), M.t('عمرة في أشهر الحج ثم تحلل، ثم حج في العام نفسه. وعليه هدي. وهو الأيسر لمن يأتي من بعيد.', 'Une Omra pendant les mois du Hajj, puis on quitte l\'ihram, puis le Hajj la même année. Un sacrifice est dû. Le plus simple quand on vient de loin.')],
    [M.t('القِران', 'Qiran'), M.t('عمرة وحج بإحرام واحد. وعليه هدي.', 'Omra et Hajj avec un seul ihram. Un sacrifice est dû.')],
    [M.t('الإفراد', 'Ifrad'), M.t('حج وحده بلا عمرة معه. ولا هدي عليه.', 'Le Hajj seul, sans Omra. Pas de sacrifice obligatoire.')]
  ],
  cond: M.t(['الإسلام', 'البلوغ', 'العقل', 'الحرية', 'الاستطاعة بالمال والبدن وأمن الطريق'], ['Être musulman', 'Être pubère', 'Avoir toute sa raison', 'Être libre', 'En avoir les moyens : santé, argent, route sûre']),
  pillars: M.t(['الإحرام', 'الوقوف بعرفة', 'طواف الإفاضة', 'السعي بين الصفا والمروة'], ['L\'ihram (l\'intention)', 'La station à Arafat', 'Le tawaf al-ifada', 'Le sa\'i entre Safa et Marwa']),
  ban: M.t(['حلق الشعر وقص الأظافر', 'الطيب بعد الإحرام', 'لبس المخيط وتغطية الرأس للرجل', 'النقاب والقفازان للمرأة', 'صيد البر', 'عقد النكاح والجماع ومقدماته'], ['Couper cheveux et ongles', 'Se parfumer après l\'ihram', 'Pour l\'homme : vêtements cousus et tête couverte', 'Pour la femme : niqab et gants', 'Chasser le gibier terrestre', 'Se marier, avoir des rapports ou leurs préliminaires'])
};
