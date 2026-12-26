/* VetAI i18n engine — ar / en / fr / es / zh. AI-supervised literal translation, instant, no reload. */
(function () {
  'use strict';
  var LANGS = { ar: { dir: 'rtl', loc: 'ar-DZ', name: 'Arabic' }, en: { dir: 'ltr', loc: 'en', name: 'English' }, fr: { dir: 'ltr', loc: 'fr', name: 'French' }, es: { dir: 'ltr', loc: 'es', name: 'Spanish' }, zh: { dir: 'ltr', loc: 'zh-CN', name: 'Simplified Chinese' } };
  var AR = /[\u0600-\u06FF]/, SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/;
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var root = document.documentElement;
  var lang = 'ar', DICT = { en: {}, fr: {}, es: {}, zh: {} }, MT = { en: {}, fr: {}, es: {}, zh: {} };
  var tracked = new Set(), queue = {}, qTimer = 0, mtDown = 0, selfMut = false, saveT = 0;
  var obs, dirty = new Set(), flushT = 0;

  /* ---------- core dictionary: Arabic source -> translation ---------- */
  function add(l, o) { for (var k in o) DICT[l][k.trim()] = o[k]; }
  add('en', {
    'خدمة العملاء': 'Customer service', 'منصة حية': 'Live platform', 'ابدأ الآن': 'Start now', 'مريح': 'Comfort', 'داكن': 'Dark', 'فاتح': 'Light', 'مهني': 'Pro', 'جمهور': 'Public',
    'في مكان واحد': 'in one place', 'كل ما يحتاجه الطبيب والمربّي': 'Everything veterinarians and animal keepers need', 'ابحث': 'Search',
    '🏠 الرئيسية': '🏠 Home', '📖 مرجع': '📖 Reference', '🎓 تعلّم': '🎓 Learn', '🛠️ أدوات': '🛠️ Tools', '💬 مجتمع': '💬 Community', '🎮 ألعاب': '🎮 Games', 'ℹ️ عنّا': 'ℹ️ About',
    'مُقيِّم الأعراض الذكي': 'Smart symptom checker', 'اسأل بيطري-AI': 'Ask Vet-AI', 'المرجع السريري': 'Clinical reference', 'الحرارة': 'Temperature', 'النبض': 'Pulse', 'التنفس': 'Breathing',
    'عاجل': 'Urgent', 'حالة طارئة؟': 'Emergency?', 'اتصال بالدكتور': 'Call the doctor', 'واتساب': 'WhatsApp', 'لمن صُمّمت؟': 'Who is it for?', 'للمربي': 'For keepers', 'لطالب الطب البيطري': 'For veterinary students', 'للباحث والطبيب': 'For researchers & clinicians',
    'الوصول السريع': 'Quick access', 'الأدوية والعلاجات': 'Drugs & treatments', 'الأمراض والتحاليل': 'Diseases & tests', 'الدروس والاختبارات': 'Lessons & quizzes', 'المكتبة والكتب': 'Library & books', 'الموسوعة والعلوم': 'Encyclopedia & sciences', 'دليل الجامعات البيطرية': 'Veterinary universities guide',
    'محتوى حي': 'Live content', 'جديد ومحدَّث': 'New & updated', 'جديد اليوم': 'New today', 'الحيوان:': 'Animal:', 'التخصص:': 'Specialty:', 'الكل': 'All', '🐕🐈 كلاب وقطط': '🐕🐈 Dogs & cats', '🐄🐑 مجترّات': '🐄🐑 Ruminants', '🐔 دواجن': '🐔 Poultry', '🐎 خيول': '🐎 Horses',
    'بحوث': 'Research', 'تنبيهات وبائية': 'Epidemic alerts', 'تحديثات': 'Updates', 'أدوية': 'Drugs', 'نصائح': 'Tips', 'موضوع اليوم': 'Topic of the day', 'نصيحة اليوم': 'Tip of the day', 'اسأل المساعد': 'Ask the assistant', 'اقرأ المزيد': 'Read more', 'اقرأ': 'Read', 'مقالات مختارة': 'Featured articles',
    'مجتمع': 'Community', 'ألعاب الحيوانات': 'Animal games', 'لماذا تثق بالمنصة؟': 'Why trust the platform?', 'مجانية': 'Free', 'النوع الحيواني:': 'Animal type:', 'وصف الأعراض:': 'Symptoms:', 'قيّم الحالة': 'Assess case', 'نتيجة التقييم': 'Assessment result', 'بانتظار الإدخال': 'Waiting for input',
    'كلب': 'Dog', 'قط': 'Cat', 'بقرة': 'Cow', 'غنم/ماعز': 'Sheep/Goat', 'دجاج': 'Chicken', 'أنشئ الجدول': 'Create schedule', 'احسب': 'Calculate', 'احسب العمر': 'Calculate age', '📅 عمر الحيوان': '📅 Animal age', '💧 احتياج الماء اليومي': '💧 Daily water need', '💉 مولّد جدول التلقيح': '💉 Vaccination schedule',
    'استشارات بيطرية': 'Veterinary consultations', 'اطلب استشارة': 'Request a consultation', 'البحث العلمي': 'Scientific research', 'الأبحاث': 'Research', 'تعليم بيطري': 'Veterinary education', 'ابدأ التعلم': 'Start learning', 'قاعدة المعرفة': 'Knowledge base', 'بحث المعرفة': 'Search knowledge', 'المجتمع': 'Community',
    'المساعد البيطري الذكي': 'Smart veterinary assistant', 'إرسال': 'Send', 'الدكتور محجوبي عبدالناصر': 'Dr. Mahdjoubi Abdenasser', 'د. محجوبي عبدالناصر': 'Dr. Mahdjoubi Abdenasser', 'مؤسس وباحث': 'Founder & researcher', 'التواصل والخدمات': 'Contact & services', '💬 واتساب الخدمة': '💬 WhatsApp service', 'تنس، الشلف، الجزائر': 'Ténès, Chlef, Algeria'
  });
  add('fr', {
    'خدمة العملاء': 'Service client', 'منصة حية': 'Plateforme vivante', 'ابدأ الآن': 'Commencer', 'مريح': 'Confort', 'داكن': 'Sombre', 'فاتح': 'Clair', 'مهني': 'Pro', 'جمهور': 'Public',
    'في مكان واحد': 'en un seul endroit', 'كل ما يحتاجه الطبيب والمربّي': 'Tout ce dont vétérinaires et éleveurs ont besoin', 'ابحث': 'Rechercher',
    '🏠 الرئيسية': '🏠 Accueil', '📖 مرجع': '📖 Référence', '🎓 تعلّم': '🎓 Apprendre', '🛠️ أدوات': '🛠️ Outils', '💬 مجتمع': '💬 Communauté', '🎮 ألعاب': '🎮 Jeux', 'ℹ️ عنّا': 'ℹ️ À propos',
    'مُقيِّم الأعراض الذكي': 'Évaluateur intelligent de symptômes', 'اسأل بيطري-AI': 'Demander à Vet-AI', 'المرجع السريري': 'Référence clinique', 'الحرارة': 'Température', 'النبض': 'Pouls', 'التنفس': 'Respiration',
    'عاجل': 'Urgent', 'حالة طارئة؟': 'Urgence ?', 'اتصال بالدكتور': 'Appeler le docteur', 'واتساب': 'WhatsApp', 'لمن صُمّمت؟': 'Pour qui ?', 'للمربي': 'Pour les éleveurs', 'لطالب الطب البيطري': 'Pour les étudiants en médecine vétérinaire', 'للباحث والطبيب': 'Pour chercheurs et cliniciens',
    'الوصول السريع': 'Accès rapide', 'الأدوية والعلاجات': 'Médicaments et traitements', 'الأمراض والتحاليل': 'Maladies et analyses', 'الدروس والاختبارات': 'Cours et quiz', 'المكتبة والكتب': 'Bibliothèque et livres', 'الموسوعة والعلوم': 'Encyclopédie et sciences', 'دليل الجامعات البيطرية': 'Guide des universités vétérinaires',
    'محتوى حي': 'Contenu vivant', 'جديد ومحدَّث': 'Nouveau et mis à jour', 'جديد اليوم': 'Nouveau aujourd’hui', 'الحيوان:': 'Animal :', 'التخصص:': 'Spécialité :', 'الكل': 'Tout', '🐕🐈 كلاب وقطط': '🐕🐈 Chiens et chats', '🐄🐑 مجترّات': '🐄🐑 Ruminants', '🐔 دواجن': '🐔 Volailles', '🐎 خيول': '🐎 Chevaux',
    'بحوث': 'Recherches', 'تنبيهات وبائية': 'Alertes épidémiques', 'تحديثات': 'Mises à jour', 'أدوية': 'Médicaments', 'نصائح': 'Conseils', 'موضوع اليوم': 'Sujet du jour', 'نصيحة اليوم': 'Conseil du jour', 'اسأل المساعد': 'Demander à l’assistant', 'اقرأ المزيد': 'Lire la suite', 'اقرأ': 'Lire', 'مقالات مختارة': 'Articles choisis',
    'مجتمع': 'Communauté', 'ألعاب الحيوانات': 'Jeux d’animaux', 'لماذا تثق بالمنصة؟': 'Pourquoi faire confiance à la plateforme ?', 'مجانية': 'Gratuite', 'النوع الحيواني:': 'Espèce :', 'وصف الأعراض:': 'Symptômes :', 'قيّم الحالة': 'Évaluer le cas', 'نتيجة التقييم': 'Résultat de l’évaluation', 'بانتظار الإدخال': 'En attente de saisie',
    'كلب': 'Chien', 'قط': 'Chat', 'بقرة': 'Vache', 'غنم/ماعز': 'Mouton/Chèvre', 'دجاج': 'Poulet', 'أنشئ الجدول': 'Créer le calendrier', 'احسب': 'Calculer', 'احسب العمر': 'Calculer l’âge', '📅 عمر الحيوان': '📅 Âge de l’animal', '💧 احتياج الماء اليومي': '💧 Besoin en eau quotidien', '💉 مولّد جدول التلقيح': '💉 Calendrier de vaccination',
    'استشارات بيطرية': 'Consultations vétérinaires', 'اطلب استشارة': 'Demander une consultation', 'البحث العلمي': 'Recherche scientifique', 'الأبحاث': 'Recherches', 'تعليم بيطري': 'Enseignement vétérinaire', 'ابدأ التعلم': 'Commencer à apprendre', 'قاعدة المعرفة': 'Base de connaissances', 'بحث المعرفة': 'Rechercher', 'المجتمع': 'Communauté',
    'المساعد البيطري الذكي': 'Assistant vétérinaire intelligent', 'إرسال': 'Envoyer', 'الدكتور محجوبي عبدالناصر': 'Dr Mahdjoubi Abdenasser', 'د. محجوبي عبدالناصر': 'Dr Mahdjoubi Abdenasser', 'مؤسس وباحث': 'Fondateur et chercheur', 'التواصل والخدمات': 'Contact et services', '💬 واتساب الخدمة': '💬 WhatsApp service', 'تنس، الشلف، الجزائر': 'Ténès, Chlef, Algérie'
  });

  add('en', {
    'الرئيسية': 'Home', 'المختبر الصوتي': 'Voice lab', 'الصور والفيديوهات': 'Photos & videos', 'الصور والفيديوهات والحيوانات ثلاثية الأبعاد': 'Photos, videos & 3D animals', 'المرجع والأمراض': 'Reference & diseases', 'الموسوعة البيطرية وقاعدة المعرفة': 'Veterinary encyclopedia & knowledge base',
    'مكتبتي البيطرية': 'My veterinary library', 'المكتبة العلمية الشاملة': 'The comprehensive scientific library', 'كتب بيطرية مجانية': 'Free veterinary books', 'نماذج حيوانات ثلاثية الأبعاد': '3D animal models', 'معرض الصور': 'Photo gallery', 'فيديوهات تعليمية': 'Educational videos',
    'حيوانات أليفة': 'Pets', 'مواشٍ ومجترات': 'Livestock & ruminants', 'دواجن': 'Poultry', 'خيول': 'Horses', 'طيور': 'Birds', 'العيادة': 'Clinic', 'المرجع الطبي': 'Medical reference', 'المرجع الطبي · السوق الجزائري': 'Medical reference · Algerian market',
    'دليل الأدوية والعلاجات البيطرية في الجزائر': 'Algerian veterinary drugs & treatments formulary', 'الاسم التجاري في الجزائر': 'Brand names in Algeria', 'دواعي الاستخدام': 'Indications', 'الجرعة وطريقة الاستخدام': 'Dosage & administration', 'تنبيه مهني': 'Professional notice',
    'ابحث باسم الدواء العلمي أو التجاري أو دواعي الاستخدام…': 'Search by generic name, brand or indication…', 'مضادات حيوية': 'Antibiotics', 'مضادات طفيليات': 'Antiparasitics', 'مضادات التهاب ومسكنات': 'Anti-inflammatories & analgesics', 'فيتامينات ودعم علاجي': 'Vitamins & supportive care', 'لقاحات': 'Vaccines', 'هرمونات ومزامنة الشبق': 'Hormones & estrus synchronization',
    'لا توجد نتائج مطابقة — جرّب كلمة أخرى.': 'No matching results — try another word.', 'ألعاب حيوانات عصرية': 'Modern animal games', 'عن المنصة': 'About the platform', 'الخصوصية والشروط': 'Privacy & terms', 'الأمراض': 'Diseases', 'التحاليل': 'Tests', 'محرك بحث بيطري': 'Veterinary search engine',
    'جديد في المنصة': 'New on the platform', 'قسم الصور والفيديوهات والحيوانات ثلاثية الأبعاد': 'Photos, videos & 3D animals section', 'أدر نماذج حيوانات ثلاثية الأبعاد بيدك، وتصفّح معرض صور بشرح بيطري، وفيديوهات مختارة بعناية للمربين والطلاب والأطباء.': 'Rotate 3D animal models with your hand, browse a photo gallery with veterinary notes, and watch videos curated for keepers, students and vets.',
    '💊 دليل الأدوية والعلاجات البيطرية في الجزائر': '💊 Algerian veterinary drugs & treatments formulary', '🏷️ الاسم التجاري في الجزائر:': '🏷️ Brand names in Algeria:', '🎯 دواعي الاستخدام:': '🎯 Indications:', '💉 الجرعة وطريقة الاستخدام:': '💉 Dosage & administration:'
  });
  add('fr', {
    'الرئيسية': 'Accueil', 'المختبر الصوتي': 'Laboratoire vocal', 'الصور والفيديوهات': 'Photos et vidéos', 'الصور والفيديوهات والحيوانات ثلاثية الأبعاد': 'Photos, vidéos et animaux 3D', 'المرجع والأمراض': 'Référence et maladies', 'الموسوعة البيطرية وقاعدة المعرفة': 'Encyclopédie vétérinaire et base de connaissances',
    'مكتبتي البيطرية': 'Ma bibliothèque vétérinaire', 'المكتبة العلمية الشاملة': 'La bibliothèque scientifique complète', 'كتب بيطرية مجانية': 'Livres vétérinaires gratuits', 'نماذج حيوانات ثلاثية الأبعاد': 'Modèles d’animaux 3D', 'معرض الصور': 'Galerie photos', 'فيديوهات تعليمية': 'Vidéos éducatives',
    'حيوانات أليفة': 'Animaux de compagnie', 'مواشٍ ومجترات': 'Bétail et ruminants', 'دواجن': 'Volailles', 'خيول': 'Chevaux', 'طيور': 'Oiseaux', 'العيادة': 'Clinique', 'المرجع الطبي': 'Référence médicale', 'المرجع الطبي · السوق الجزائري': 'Référence médicale · marché algérien',
    'دليل الأدوية والعلاجات البيطرية في الجزائر': 'Formulaire algérien des médicaments et traitements vétérinaires', 'الاسم التجاري في الجزائر': 'Noms commerciaux en Algérie', 'دواعي الاستخدام': 'Indications', 'الجرعة وطريقة الاستخدام': 'Posologie et administration', 'تنبيه مهني': 'Avis professionnel',
    'ابحث باسم الدواء العلمي أو التجاري أو دواعي الاستخدام…': 'Rechercher par nom générique, marque ou indication…', 'مضادات حيوية': 'Antibiotiques', 'مضادات طفيليات': 'Antiparasitaires', 'مضادات التهاب ومسكنات': 'Anti-inflammatoires et analgésiques', 'فيتامينات ودعم علاجي': 'Vitamines et soins de soutien', 'لقاحات': 'Vaccins', 'هرمونات ومزامنة الشبق': 'Hormones et synchronisation des chaleurs',
    'لا توجد نتائج مطابقة — جرّب كلمة أخرى.': 'Aucun résultat — essayez un autre mot.', 'ألعاب حيوانات عصرية': 'Jeux d’animaux modernes', 'عن المنصة': 'À propos de la plateforme', 'الخصوصية والشروط': 'Confidentialité et conditions', 'الأمراض': 'Maladies', 'التحاليل': 'Analyses', 'محرك بحث بيطري': 'Moteur de recherche vétérinaire',
    'جديد في المنصة': 'Nouveau sur la plateforme', 'قسم الصور والفيديوهات والحيوانات ثلاثية الأبعاد': 'Section photos, vidéos et animaux 3D', 'أدر نماذج حيوانات ثلاثية الأبعاد بيدك، وتصفّح معرض صور بشرح بيطري، وفيديوهات مختارة بعناية للمربين والطلاب والأطباء.': 'Faites tourner des modèles 3D d’animaux, parcourez une galerie commentée par un vétérinaire, et regardez des vidéos choisies pour éleveurs, étudiants et vétérinaires.',
    '💊 دليل الأدوية والعلاجات البيطرية في الجزائر': '💊 Formulaire algérien des médicaments et traitements vétérinaires', '🏷️ الاسم التجاري في الجزائر:': '🏷️ Noms commerciaux en Algérie :', '🎯 دواعي الاستخدام:': '🎯 Indications :', '💉 الجرعة وطريقة الاستخدام:': '💉 Posologie et administration :'
  });

  /* Batch G (item 36): keys for the ACTUALLY-DISPLAYED nav/chrome forms
     (audit-proven mismatches: dict held emoji-prefixed forms while the live
     nav renders plain forms, and vice versa for the voice lab). Short nav
     strings only; EN/FR key sets stay identical. */
  add('en', {
    'مرجع': 'Reference', 'تعلّم': 'Learn', 'أدوات': 'Tools', 'ألعاب': 'Games', 'عنّا': 'About',
    '🎙 المختبر الصوتي (عرض توضيحي)': '🎙 Voice lab (demo)', 'المختبر الصوتي الحيوي': 'Bioacoustics lab',
    'موسوعة المواضيع': 'Topics encyclopedia', 'الجامعات ↓': 'Universities ↓', 'الخدمات': 'Services',
    'مدير الموقع الذكي': 'Smart site manager', 'المجتمع وبيطري-AI': 'Community & Vet-AI',
    'المؤسس والتواصل': 'Founder & contact', 'الفروع': 'Sections',
    'المعرفة والموسوعة': 'Knowledge & encyclopedia', 'التعلّم والاختبارات': 'Learning & quizzes',
    'الذكاء والتشخيص': 'AI & diagnostics', 'المساعد البيطري': 'Veterinary assistant',
    'أصحاب الكلاب والقطط': 'Dog & cat owners', 'ألعاب ووسائط': 'Games & media',
    'الصوت: مفعل': 'Sound: on', 'الصوت: صامت': 'Sound: muted', 'المشاهدات:': 'Views:'
  });
  add('fr', {
    'مرجع': 'Référence', 'تعلّم': 'Apprendre', 'أدوات': 'Outils', 'ألعاب': 'Jeux', 'عنّا': 'À propos',
    '🎙 المختبر الصوتي (عرض توضيحي)': '🎙 Laboratoire vocal (démo)', 'المختبر الصوتي الحيوي': 'Laboratoire de bioacoustique',
    'موسوعة المواضيع': 'Encyclopédie des sujets', 'الجامعات ↓': 'Universités ↓', 'الخدمات': 'Services',
    'مدير الموقع الذكي': 'Gestionnaire intelligent du site', 'المجتمع وبيطري-AI': 'Communauté et Vet-AI',
    'المؤسس والتواصل': 'Fondateur et contact', 'الفروع': 'Rubriques',
    'المعرفة والموسوعة': 'Connaissances et encyclopédie', 'التعلّم والاختبارات': 'Apprentissage et quiz',
    'الذكاء والتشخيص': 'IA et diagnostic', 'المساعد البيطري': 'Assistant vétérinaire',
    'أصحاب الكلاب والقطط': 'Propriétaires de chiens et de chats', 'ألعاب ووسائط': 'Jeux et médias',
    'الصوت: مفعل': 'Son : activé', 'الصوت: صامت': 'Son : coupé', 'المشاهدات:': 'Vues :'
  });

  /* ---------- storage ---------- */
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function loadMT() { ['en', 'fr', 'es', 'zh'].forEach(function (l) { try { MT[l] = JSON.parse(ls('i18n_mt_' + l) || '{}'); } catch (e) { MT[l] = {}; } }); }
  function saveMT() { clearTimeout(saveT); saveT = setTimeout(function () { ls('i18n_mt_' + lang, JSON.stringify(MT[lang])); }, 800); }

  /* ---------- translation lookup ---------- */
  function lookup(key) { return DICT[lang][key] || MT[lang][key] || null; }
  function tr(src, vis) {
    if (lang === 'ar' || !AR.test(src)) return src;
    var key = src.trim(), r = lookup(key);
    if (r) return src.replace(key, function () { return r; });
    if (!queue[key] || (vis && queue[key] < 2)) { queue[key] = vis ? 2 : 1; schedule(); }
    return src;
  }
  function isVis(el) { try { return !!(el && el.getClientRects && el.getClientRects().length); } catch (e) { return false; } }

  /* ---------- machine-translation fallback (MyMemory, cached, throttled) ---------- */
  function schedule() { clearTimeout(qTimer); qTimer = setTimeout(next, 350); }
  function pieces(t) {
    if (t.length <= 450) return [t];
    var out = [], cur = '';
    t.split(/(?<=[.؟!؛\n])/).forEach(function (s) { if ((cur + s).length > 450) { if (cur) out.push(cur); cur = s; } else cur += s; });
    if (cur) out.push(cur); return out;
  }
  function mtOne(txt, l) {
    return fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(txt) + '&langpair=ar|' + (l === 'zh' ? 'zh-CN' : l) + '&de=dr.mahdjoubi@proton.me')
      .then(function (r) { return r.json(); })
      .then(function (j) { var t = j && j.responseData && j.responseData.translatedText; if (!t || /MYMEMORY WARNING|QUERY LENGTH/i.test(t)) throw 0; return t; });
  }
  /* AI-supervised literal translation: batch -> Pollinations, strict JSON out.
     Rules: faithful literal rendering, silently fix source typos/grammar,
     preserve numbers, units, doses, Latin/scientific names and emoji exactly,
     standard veterinary terminology (MeSH-aligned), no additions/omissions. */
  function aiPrompt(keys, l) {
    return 'You are a professional veterinary-medical translator and proofreader. Translate each numbered Arabic line below to ' + LANGS[l].name + '. Rules: literal and faithful, same information, nothing added or omitted; silently correct Arabic spelling/grammar errors before translating; preserve numbers, units, percentages, drug doses, Latin and scientific names, abbreviations and emoji exactly; standard veterinary terminology; UI labels stay short. Reply ONLY with the same numbered lines, one translation per line, nothing else.\n'
      + keys.map(function (k, i) { return (i + 1) + '. ' + k.replace(/\s*\n\s*/g, ' '); }).join('\n');
  }
  function aiParse(txt, n) {
    var out = new Array(n), found = 0;
    String(txt || '').split('\n').forEach(function (line) {
      var m = line.match(/^\s*(\d+)[.)\-:：]\s*(.+)$/);
      if (m) { var i = parseInt(m[1], 10) - 1; if (i >= 0 && i < n && !out[i]) { out[i] = m[2].trim(); found++; } }
    });
    if (found < Math.ceil(n * 0.8)) throw 0;
    return out;
  }
  function timedFetch(url, opt, ms) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var to = ctl ? setTimeout(function () { ctl.abort(); }, ms) : 0;
    opt = opt || {}; if (ctl) opt.signal = ctl.signal;
    return fetch(url, opt).then(function (r) { clearTimeout(to); if (!r.ok) throw 0; return r.json(); },
      function (e) { clearTimeout(to); throw e; });
  }
  function aiBatch(keys, l) {
    var q = aiPrompt(keys, l);
    /* 1) own AI worker (fast, free) */
    return timedFetch('https://vetai-chat.vcom.workers.dev', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q })
    }, 40000).then(function (j) { return aiParse(j && (j.answer || j.text), keys.length); })
    .catch(function () {
      /* 2) Pollinations */
      return timedFetch('https://text.pollinations.ai/openai', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai-fast', temperature: 0.1, messages: [{ role: 'user', content: q }] })
      }, 45000).then(function (j) {
        var c = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        return aiParse(c, keys.length);
      });
    });
  }
  function toast(n) {
    var el = document.getElementById('i18nToast');
    if (!n) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'i18nToast';
      el.style.cssText = 'position:fixed;bottom:18px;inset-inline-start:18px;z-index:99999;background:var(--card,#123);color:var(--fg,#fff);border:1px solid var(--bd,#345);border-radius:12px;padding:9px 14px;font-size:13px;box-shadow:0 8px 30px rgba(0,0,0,.35)';
      document.body.appendChild(el);
    }
    el.textContent = '🤖 ' + (lang === 'ar' ? '' : 'AI translating… ') + n;
  }
  function drain() {
    if (Date.now() < mtDown || lang === 'ar') { active = Math.max(0, active - 1); return; }
    var l = lang, all = Object.keys(queue).sort(function (a, b) { return queue[b] - queue[a]; }), keys = [], chars = 0;
    for (var i = 0; i < all.length && keys.length < 40; i++) {
      if (keys.length && chars + all[i].length > 5000) break;
      keys.push(all[i]); chars += all[i].length;
    }
    if (!keys.length) { toast(0); active = Math.max(0, active - 1); return; }
    keys.forEach(function (k) { delete queue[k]; });
    toast(Object.keys(queue).length + keys.length);
    aiBatch(keys, l).then(function (arr) {
      keys.forEach(function (k, i) { if (arr[i] && arr[i] !== k) MT[l][k] = arr[i]; });
      saveMT(); if (l === lang) refresh(); toast(Object.keys(queue).length); drainDone();
    }, function () {
      /* AI down -> MyMemory fallback per string */
      Promise.all(keys.map(function (k) {
        return Promise.all(pieces(k).map(function (p) { return mtOne(p, l); }))
          .then(function (a) { MT[l][k] = a.join(' '); }, function () { throw k; });
      })).then(function () { saveMT(); if (l === lang) refresh(); toast(Object.keys(queue).length); drainDone(); },
        function () { mtDown = Date.now() + 60000; keys.forEach(function (k) { queue[k] = 1; }); toast(0); active = Math.max(0, active - 1); setTimeout(next, 61000); });
    });
  }
  var active = 0;
  function next() { while (active < 3 && Object.keys(queue).length) { active++; setTimeout(function () { drain(); }, 60); } }
  function drainDone() { active = Math.max(0, active - 1); next(); }

  /* ---------- DOM processing ---------- */
  function rec(map, k) { return map.get(k) || (map.set(k, {}), map.get(k)); }
  var TXT = new WeakMap(), ATT = new WeakMap();
  function doText(n) {
    var r = TXT.get(n), v = n.nodeValue;
    if (r && r.out === v) { if (lang === 'ar') { n.nodeValue = r.src; TXT.delete(n); } else { var o = tr(r.src, isVis(n.parentNode)); if (o !== v) { n.nodeValue = o; r.out = o; } } return; }
    if (lang === 'ar' || !AR.test(v)) { if (r) TXT.delete(n); return; }
    r = { src: v, out: tr(v, isVis(n.parentNode)) }; TXT.set(n, r); tracked.add(n); if (r.out !== v) n.nodeValue = r.out;
  }
  function doAttr(el, a) {
    var m = rec(ATT, el), r = m[a], v = el.getAttribute(a); if (v == null) return;
    if (r && r.out === v) { var o = lang === 'ar' ? r.src : tr(r.src, isVis(el)); if (o !== v) { el.setAttribute(a, o); r.out = o; } return; }
    if (lang === 'ar' || !AR.test(v)) return;
    m[a] = { src: v, out: tr(v, isVis(el)) }; tracked.add(el); if (m[a].out !== v) el.setAttribute(a, m[a].out);
  }
  function doEl(el) { for (var i = 0; i < ATTRS.length; i++) if (el.hasAttribute(ATTRS[i])) doAttr(el, ATTRS[i]); }
  function scan(node) {
    if (node.nodeType === 3) { if (!SKIP.test(node.parentNode && node.parentNode.nodeName)) doText(node); return; }
    if (node.nodeType !== 1 || SKIP.test(node.nodeName)) return;
    doEl(node);
    var w = document.createTreeWalker(node, 5, { acceptNode: function (n) { return n.nodeType === 1 ? (SKIP.test(n.nodeName) ? 2 : 1) : 1; } }), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  function refresh() {
    selfMut = true;
    tracked.forEach(function (x) {
      if (!x.isConnected) { tracked.delete(x); return; }
      if (x.nodeType === 3) doText(x); else ATTRS.forEach(function (a) { if (ATT.get(x) && ATT.get(x)[a]) doAttr(x, a); });
      if (lang === 'ar' && x.nodeType === 3 && !TXT.has(x)) tracked.delete(x);
    });
    selfMut = false; if (obs) obs.takeRecords();
  }
  function flush() {
    flushT = 0; var list = Array.from(dirty); dirty.clear(); selfMut = true;
    list.forEach(function (n) { if (n.isConnected) scan(n); });
    selfMut = false; obs.takeRecords();
  }
  function observe() {
    if (obs) return;
    obs = new MutationObserver(function (ms) {
      if (selfMut || lang === 'ar') return;
      ms.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(function (n) { dirty.add(n); });
        else dirty.add(m.target);
      });
      if (!flushT) flushT = requestAnimationFrame(flush);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  /* ---------- language switch ---------- */
  function setLang(l) {
    if (!LANGS[l]) l = 'ar';
    lang = l; ls('lang', l);
    root.lang = l; root.dir = LANGS[l].dir; root.setAttribute('data-lang', l);
    document.querySelectorAll('#lsel,#lang').forEach(function (s) { if (s.value !== l) s.value = l; });
    var t = document.documentElement.getAttribute('data-title-ar') || (document.documentElement.setAttribute('data-title-ar', document.title), document.title);
    document.title = l === 'ar' ? t : (DICT[l].__title || t);
    selfMut = true;
    if (l === 'ar') { queue = {}; toast(0); refresh(); tracked.clear(); } else { loadMT(); observe(); scan(document.body); refresh(); }
    selfMut = false; if (obs) obs.takeRecords();
    window.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: l } }));
  }
  function aiSuffix() { return lang === 'ar' ? '' : '\n\n[Answer language: ' + LANGS[lang].name + '. Write the entire reply in this language, keep medical terms in standard Latin form.]'; }
  function init() {
    loadMT();
    document.querySelectorAll('#lsel,#lang').forEach(function (s) { s.onchange = function (e) { setLang(e.target.value); }; });
    setLang(ls('lang') || 'ar');
  }
  DICT.en.__title = 'VetAI Global × Dr. Mahdjoubi | Unified Veterinary Platform';
  DICT.fr.__title = 'VetAI Global × Dr Mahdjoubi | Plateforme vétérinaire unifiée';
  DICT.es.__title = 'VetAI Global × Dr. Mahdjoubi | Plataforma veterinaria unificada';
  DICT.zh.__title = 'VetAI Global × Mahdjoubi 博士 | 统一兽医平台';
  DICT.fr.__title = 'VetAI Global × Dr Mahdjoubi | Plateforme vétérinaire unifiée';

  window.I18N = {
    setLang: setLang, add: add, aiSuffix: aiSuffix,
    get lang() { return lang; },
    t: function (s) { return lang === 'ar' ? s : (lookup(String(s).trim()) || s); },
    load: function (l, url) { return fetch(url).then(function (r) { return r.json(); }).then(function (o) { add(l, o); if (l === lang) refresh(); }); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  /* ---------- LTR mirror of Tailwind physical utilities (generated, no layout drift) ---------- */
  var st = document.createElement('style'), css = [], S = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12];
  S.forEach(function (n) {
    var c = String(n).replace('.', '\\.'), v = n * .25 + 'rem';
    [['ml', 'mr', 'margin'], ['pl', 'pr', 'padding']].forEach(function (p) {
      css.push('html[dir=ltr] .' + p[0] + '-' + c + '{' + p[2] + '-left:0!important;' + p[2] + '-right:' + v + '!important}');
      css.push('html[dir=ltr] .' + p[1] + '-' + c + '{' + p[2] + '-right:0!important;' + p[2] + '-left:' + v + '!important}');
    });
    css.push('html[dir=ltr] .left-' + c + '{left:auto!important;right:' + v + '!important}');
    css.push('html[dir=ltr] .right-' + c + '{right:auto!important;left:' + v + '!important}');
    css.push('html[dir=ltr] .space-x-' + c + '>:not([hidden])~:not([hidden]){margin-right:0!important;margin-left:' + v + '!important}');
  });
  st.id = 'i18n-mirror'; st.textContent = css.join('\n'); document.head.appendChild(st);
})();
