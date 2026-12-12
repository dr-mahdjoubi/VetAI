/* ============================================================
   VetAI Research Center — مركز الأبحاث بملخصات كاملة
   بطلب المالك 2026-12-11: «البحوث مجرد عناوين».
   يقرأ json/research.json (20 بحثًا بملخص عربي ومصدر وتاريخ)
   ويعرضها بطاقات قابلة للفتح داخل قسم #research، دون حذف
   أي محتوى قائم. بحث فوري داخل العناوين والملخصات.
   ============================================================ */
(function () {
  'use strict';
  var STYLE = [
    '.rc-box{margin-top:26px}',
    '.rc-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px}',
    '.rc-head h3{margin:0;font-size:20px}',
    '.rc-search{flex:1 1 240px;max-width:420px;height:42px;border-radius:12px;padding:0 14px;',
    'border:1px solid var(--line,var(--bd,#334));background:var(--card,rgba(127,127,127,.08));color:inherit;font:inherit;font-size:14.5px}',
    '.rc-item{border:1px solid var(--line,var(--bd,#334));border-radius:16px;margin-bottom:10px;',
    'background:var(--card,rgba(127,127,127,.05));overflow:hidden}',
    '.rc-item summary{cursor:pointer;padding:14px 16px;list-style:none}',
    '.rc-item summary::-webkit-details-marker{display:none}',
    '.rc-title{font-weight:700;font-size:16.5px;line-height:1.7}',
    '.rc-meta{font-size:13px;opacity:.85;margin-top:4px;line-height:1.7}',
    '.rc-body{padding:0 16px 16px;font-size:15.5px;line-height:2}',
    '.rc-body p{margin:0 0 10px}',
    '.rc-src{display:inline-block;margin-top:2px;font-size:14px;font-weight:600}',
    '.rc-empty{padding:16px;text-align:center;opacity:.85}'
  ].join('');

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function render(items) {
    var host = document.querySelector('#research .wrap') || document.getElementById('research');
    if (!host || document.getElementById('rc-box')) return;
    var st = document.createElement('style');
    st.textContent = STYLE;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'rc-box';
    box.id = 'rc-box';
    box.innerHTML =
      '<div class="rc-head"><h3>📚 ملخصات الأبحاث الكاملة (' + items.length + ')</h3>' +
      '<input class="rc-search" id="rc-search" type="search" placeholder="ابحث في الأبحاث والملخصات..."></div>' +
      '<div id="rc-list"></div>';
    host.appendChild(box);

    var list = box.querySelector('#rc-list');
    function draw(q) {
      q = (q || '').trim();
      var shown = items.filter(function (it) {
        if (!q) return true;
        return (it.title_ar + ' ' + it.title_en + ' ' + it.summary_ar + ' ' + it.source_name).indexOf(q) !== -1;
      });
      if (!shown.length) {
        list.innerHTML = '<div class="rc-empty">لا توجد أبحاث مطابقة لبحثك.</div>';
        return;
      }
      list.innerHTML = shown.map(function (it) {
        var meta = [it.source_name, it.published].filter(Boolean).join(' · ');
        var src = it.source_url
          ? '<a class="rc-src" href="' + esc(it.source_url) + '" target="_blank" rel="noopener">المصدر الأصلي ↗</a>'
          : '';
        return '<details class="rc-item"><summary>' +
          '<div class="rc-title">' + esc(it.title_ar) + '</div>' +
          '<div class="rc-meta">' + esc(meta) + '</div></summary>' +
          '<div class="rc-body"><p>' + esc(it.summary_ar) + '</p>' + src + '</div></details>';
      }).join('');
    }
    draw('');
    box.querySelector('#rc-search').addEventListener('input', function (e) { draw(e.target.value); });
  }

  var EMBEDDED = [{"title_ar":"الذكاء الاصطناعي في الطب البيطري: من الدقة المخبرية إلى الجاهزية السريرية — بحث المؤسس ومؤشر VTRI","title_en":"Artificial Intelligence in Veterinary Medicine: From Laboratory Accuracy to Clinical Readiness — Secondary Analysis of 39 Deep-Learning Studies, a Real-World Benefit–Harm Appraisal, and the Veterinary Translational Readiness Index (VTRI)","summary_ar":"بحث مراجعة مع تحليل كمي ثانوي للدكتور محجوبي عبدالناصر (طبيب بيطري، كلية الطب البيطري، جامعة ابن خلدون، الجزائر) حلّل 39 دراسة تعلّم عميق في التشخيص البيطري (2013–2024): دقة مخبرية تراوحت بين 82.7٪ و99٪، بينما أظهرت التقييمات المستقلة لأدوات تجارية في الممارسة العامة حساسية بين 28٪ و78٪ فقط. يقترح البحث «مؤشر الجاهزية الترجمية البيطرية VTRI» (15 نقطة في خمسة مجالات) لقياس نضج الأدلة قبل اعتماد أدوات الذكاء الاصطناعي سريريًا، ويخلص إلى بقاء الاعتماد دعمًا لقرار الطبيب مع تحقق خارجي محلي، خاصة في المناطق محدودة الموارد. النص الكامل متاح للتنزيل بصيغة PDF من موقعنا.","source_name":"د. محجوبي عبدالناصر — بحث المؤسس","source_url":"books/Mahdjoubi-AI-in-Veterinary-Medicine-VTRI-Review-2026.pdf","published":"2026-10-25"},{"title_ar":"تطبيقات الذكاء الاصطناعي في الصحة الرقمية البيطرية: مسح منهجي شامل","title_en":"AI applications in veterinary digital health: a systematic survey","summary_ar":"مسح منهجي وفق إطار PRISMA 2020 لبحوث 2013–2025 حول ذكاء الطب البيطري الرقمي: صنّف التطبيقات من الشبكات العصبية للأشعة إلى النماذج اللغوية الكبيرة للاستشارة السريرية، وخلص إلى تقدم واضح في الأشعة الآلية وعلم الخلية والتحليلات التنبؤية وإدارة صحة الماشية، مع بقاء التحقق الخارجي والتنظيم تحديات مركزية.","source_name":"Frontiers in Veterinary Science (2026) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/42597169/","published":"2026-07-30"},{"title_ar":"الذكاء الاصطناعي في علم الأمراض النسيجي البيطري: مفاهيم وتطبيقات وتبنٍّ سريري","title_en":"Artificial intelligence in veterinary diagnostic histopathology: Concepts, applications, and clinical implementation","summary_ar":"مراجعة استطلاعية ومسح لمختبرات تشخيصية حول دمج الذكاء الاصطناعي في علم الأمراض النسيجي البيطري: 34 دراسة منشورة حتى سبتمبر 2025، معظمها شبكات عصبية لمهام مثل عدّ الخلايا وقياس المساحات والتشخيص، مع بروز نماذج الأساس (Vision Transformers) والتعلم ذاتي الإشراف لتحسين التعميم وتقليل الحاجة إلى البيانات.","source_name":"Veterinary Pathology (2026) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/42848008/","published":"2026-10-08"},{"title_ar":"إرشادات WSAVA العالمية 2024 لتلقيح الكلاب والقطط","title_en":"2024 guidelines for the vaccination of dogs and cats — Vaccination Guidelines Group (WSAVA)","summary_ar":"الإصدار الأحدث من إرشادات الجمعية العالمية لطب الحيوانات الصغيرة (WSAVA) لتلقيح الكلاب والقطط: تصنيف اللقاحات إلى أساسية وغير أساسية، وجداول التلقيح بحسب العمر ونمط الحياة والمخاطر الوبائية المحلية، ومرجع عملي يعتمد عليه الأطباء البيطريون حول العالم في برامج التحصين.","source_name":"Journal of Small Animal Practice (2024) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/38568777/","published":"2024-05-01"},{"title_ar":"مقاومة مضادات الميكروبات المرتبطة بالعمر في عزلات الإشريكية القولونية من الكلاب والقطط المرافقة","title_en":"Age-Associated Antimicrobial Resistance in Escherichia coli Isolates From Companion Dogs and Cats Linked to CTX-M genes","summary_ar":"دراسة يابانية (2021–2024) على 385 عزلة إشريكية قولونية من براز 218 كلبًا و167 قطًا زارت عيادات في طوكيو: ازدادت مقاومة السيفالوسبورينات من الجيل الثالث والفلوروكينولونات ازديادًا معنويًا مع تقدم عمر الحيوان، وأظهر التحليل الجينومي الكامل أن العزلات الحاملة لجينات CTX-M هي الأكثر ارتباطًا بهذه الزيادة — نتيجة مهمة من منظور «صحة واحدة» لقرب الحيوانات المرافقة من الإنسان.","source_name":"Microbiology and Immunology (2026) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/42817832/","published":"2026-10-01"},{"title_ar":"داء الكلب عالميًا: عقد من التقدم نحو «صفر وفيات بحلول 2030»","title_en":"Global Perspectives on Rabies Prevention and Control: A Decade of World Rabies Day Themes and Progress toward Zero by 30","summary_ar":"مراجعة عالمية لجهود الوقاية من داء الكلب ومكافحته (2016–2025): المرض يقتل نحو 59,000 إنسان سنويًا، وحققت حملات تلقيح الكلاب الجماعية تغطية 70٪ في غينيا وانخفاضًا بنسبة 95٪ في الحالات البشرية بأمريكا اللاتينية، بينما تبقى فجوات الترصد ونقص اللقاحات عوائق أمام هدف منظمة الصحة العالمية «صفر وفيات بشرية بحلول 2030».","source_name":"Iranian Biomedical Journal (2026) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/42454871/","published":"2026-03-01"},{"title_ar":"التهاب الجلد العقدي في الأبقار: مراجعة شاملة للانتقال والوقاية","title_en":"Lumpy Skin Disease (review)","summary_ar":"مراجعة شاملة لمرض التهاب الجلد العقدي الفيروسي في الأبقار والجاموس: عقد جلدية وحمى وهبوط إنتاج الحليب وإجهاض، وينتقل أساسًا عبر الحشرات الماصة للدم (الذباب اللاسع والقراد)، وتبقى مكافحة النواقل واللقاحات الحية المضعفة ركيزتي الوقاية، بينما يواصل المرض انتشاره في آسيا منذ أول تفشٍّ في الصين عام 2019.","source_name":"Uirusu (2025) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/41016798/","published":"2025-01-01"},{"title_ar":"لقاح mRNA ضد إنفلونزا H5 في عجول هولشتاين: استجابة مناعية وحماية واعدة","title_en":"H5 influenza virus mRNA-lipid nanoparticle (LNP) vaccination elicits adaptive immune responses in Holstein calves","summary_ar":"دراسة تجريبية استجابةً لانتشار إنفلونزا الطيور شديدة الإمراض H5N1 (النمط 2.3.4.4b) في أبقار الحليب الأمريكية منذ 2024: أحدث لقاح mRNA-LNP ضد H5، عند حقنه عضليًا في عجول هولشتاين، استجابة قوية بالأجسام المضادة والخلايا التائية CD8 ومنح حماية ضد العدوى — خطوة نحو لقاحات تحدّ من انتشار الفيروس في الأبقار.","source_name":"Journal of Virology (2026) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/42847707/","published":"2026-10-08"},{"title_ar":"دراسة مرجعية شاملة: الدواجن — الأمن الحيوي والإنتاج والاقتصاد والمستقبل","title_en":"","summary_ar":"دراسة مرجعية كاملة في فرع الدواجن: الأمن الحيوي والبيئة والحرارة والتهوية والتغذية والأمراض والتحصين وإدارة القطيع، مع البعد الاقتصادي والحظائر الذكية وتحديات إنفلونزا الطيور ونيوكاسل وإجهاد الحر ومراجع موثقة.","source_name":"VetAI Global — دراسات مرجعية","source_url":"study-poultry.html","published":"2026-10-23"},{"title_ar":"دراسة مرجعية شاملة: الأبقار والأغنام — المجترات بين العلم والإنتاج والاقتصاد والمستقبل","title_en":"","summary_ar":"دراسة مرجعية كاملة في فرع الأبقار والأغنام: التغذية وصحة الضرع والتناسل والأمراض المعدية والوقاية وإدارة القطيع، مع البعد الاقتصادي والتقنيات الحديثة وتحديات الحمى القلاعية ومقاومة المضادات ومراجع موثقة.","source_name":"VetAI Global — دراسات مرجعية","source_url":"study-farm.html","published":"2026-10-23"},{"title_ar":"دراسة مرجعية شاملة: الكلاب والقطط — طب الحيوانات المرافقة بين العلم والتطبيق والمستقبل","title_en":"","summary_ar":"دراسة مرجعية كاملة في فرع الكلاب والقطط: التغذية والطفيليات والتلقيح والأمراض الشائعة والإسعافات الأولية والسلوك والعناية، مع الأبعاد التاريخية والاقتصادية والتقنية وآفاق العقد القادم ومراجع موثقة.","source_name":"VetAI Global — دراسات مرجعية","source_url":"study-pets.html","published":"2026-10-23"},{"title_ar":"دور الغذاء كعامل مُهيئ لاعتلال عضلة القلب التوسعي لدى الكلاب: مراجعة سردية","title_en":"Role of Diet as a Predisposing Factor for Dilated Cardiomyopathy in Dogs: A Narrative Review.","summary_ar":"مراجعة سردية للأدلة التي تربط الغذاء باعتلال عضلة القلب التوسعي لدى الكلاب، تناقش العوامل الغذائية المُهيئة المقترحة وما ينبغي أن يضعه الطبيب في الحسبان عند مواجهة الحالة.","source_name":"Veterinary sciences (2025) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/41295744/","published":"2025-11-20"},{"title_ar":"تحديد شامل للكائنات الدقيقة المعدية والبيئية والناشئة المرتبطة بالتهاب الضرع لدى الأبقار","title_en":"Comprehensive identification of contagious, environmental, and emerging microorganisms associated with bovine mastitis in Northern Minas Gerais, Brazil, using MALDI-TOF mass spectrometry.","summary_ar":"دراسة شاملة لتحديد الكائنات الدقيقة المعدية والبيئية والناشئة المرتبطة بالتهاب الضرع لدى الأبقار، وترسم خريطة المسببات التي يجب أن تغطيها برامج المكافحة والوقاية.","source_name":"Veterinary world (2025) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/41716168/","published":"2025-12-01"},{"title_ar":"مقاومة المضادات الحيوية لدى الإشريكية القولونية المعزولة من حليب الأبقار المصابة بالتهاب الضرع تحت السريري","title_en":"Antibiotic resistance of Escherichia coli isolated from dairy cow milk associated with subclinical mastitis in the Licin Subdistrict, East Java, Indonesia.","summary_ar":"تبحث الدراسة مقاومة المضادات الحيوية لدى الإشريكية القولونية المعزولة من حليب أبقار مصابة بالتهاب ضرع تحت سريري، وتؤكد أهمية الاستخدام الرشيد للمضادات الحيوية في مزارع الألبان.","source_name":"Open veterinary journal (2025) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/41630772/","published":"2025-11-01"},{"title_ar":"تقييم إنزيم غلوتاثيون بيروكسيداز 4 في بول القطط المصابة بمرض الكلى المزمن","title_en":"Evaluation of urine glutathione peroxidase 4 in cats with chronic kidney disease.","summary_ar":"في دراسة شملت 82 قطة، ارتفعت نسبة GPX4 إلى الكرياتينين في البول مع شدة مرض الكلى المزمن وارتبطت بخطر تطوره، ما يجعل GPX4 البولي مؤشرًا حيويًا جديدًا واعدًا لمتابعة تدهور كلى القطط.","source_name":"Frontiers in veterinary science (2026) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/41613773/","published":"2026-01-14"},{"title_ar":"إنزيم COX-2 وعامل فون ويلبراند: دراسة كيمياء نسيجية مناعية لقدم الخيل مع التهاب الصفائح الحساسة وبدونه","title_en":"Cyclooxygenase-2 and von Willebrand factor-an immunohistochemical study of the equine foot with and without laminitis, post-mortem perfused with paraffin oil.","summary_ar":"طوّرت الدراسة بروتوكولات موثوقة للكيمياء النسيجية المناعية لإنزيم COX-2 وعامل فون ويلبراند في أنسجة حافر الخيل، ووجدت ارتفاع COX-2 بوضوح في الأقدام المصابة بالتهاب الصفائح الحساسة، ما يدعم استخدامهما أدوات لدراسة المرض وتشخيصه.","source_name":"Frontiers in veterinary science (2025) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/41473106/","published":"2025-12-15"},{"title_ar":"مراجعة فاشيات إنفلونزا الطيور في نيجيريا 2006–2025","title_en":"Review of avian influenza outbreaks in Nigeria 2006-2025.","summary_ar":"تراجع الورقة عقدين من إنفلونزا الطيور في نيجيريا (2006–2025): ما زال فيروس H5N1 شديد الإمراض مستمرًا في موجات دورية تغذّيها فجوات نظامية وأسواق الطيور الحية، ويدعو الباحثون إلى ترصّد مستدام بمنهج «صحة واحدة» وإعادة تقييم سياسة عدم التلقيح.","source_name":"Open veterinary journal (2025) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/42376503/","published":"2025-12-31"},{"title_ar":"التقاط الإيزوفلوران من الكلاب والقطط المخدّرة بعد إعطاء الميثادون والميديتوميدين والكيتامين","title_en":"Capture of isoflurane from anaesthetised dogs and cats following methadone, medetomidine and ketamine administration.","summary_ar":"نجح جهاز لالتقاط غاز الإيزوفلوران في استرجاع 81% منه لدى كلاب وقطط مخدّرة، ومنع انبعاث ما متوسطه 3.2 كغ من مكافئ ثاني أكسيد الكربون لكل 20 دقيقة تخدير — خطوة عملية نحو تخدير بيطري أكثر استدامة.","source_name":"The Veterinary record (2026) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/41450185/","published":"2026-09-05"},{"title_ar":"تقييم متكامل لتغطية التلقيح ضد السعار وتصنيف سلوك مربي الحيوانات الأليفة بتحليلات المعرفة والاتجاه والممارسة","title_en":"Integrated assessment of rabies vaccination coverage and behavioral classification of pet owners using knowledge, attitude, and practice - based multivariate analytics in Duc Hue District, Vietnam (2024).","summary_ar":"في 11 بلدية بفيتنام، بلغت تغطية تلقيح الحيوانات الأليفة ضد السعار 78.6% متجاوزة الهدف الوطني 70%، وتبيّن أن التعليم الأعلى والعمل بالزراعة وقِصر المسافة إلى الخدمات البيطرية عوامل تتنبأ بسلوك التلقيح الاستباقي لدى المربين.","source_name":"Veterinary world (2025) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/41716152/","published":"2025-12-31"},{"title_ar":"مراجعة منهجية: لا اختبار بديل يغني حاليًا عن حمية الاستبعاد والتحدي الفموي لتشخيص ردود الفعل الغذائية الضارة لدى الكلاب","title_en":"Systematic review supports the idea that no alternative test presently replaces elimination diet test and oral food challenge to diagnose canine adverse food reactions.","summary_ar":"خلصت مراجعة منهجية وفق إرشادات PRISMA شملت 59 دراسة إلى أنه لا يوجد اختبار بديل يغني بموثوقية عن اختبار حمية الاستبعاد متبوعًا بالتحدي الفموي لتشخيص ردود الفعل الغذائية الضارة لدى الكلاب، وأن الاختبارات المصلية ارتبطت ضعيفًا بالنتيجة السريرية.","source_name":"Journal of the American Veterinary Medical Association (2026) — PubMed","source_url":"https://pubmed.ncbi.nlm.nih.gov/42915224/","published":"2026-10-23"}];
  var cachedItems = null;
  function ensure() {
    if (cachedItems && !document.getElementById('rc-box')) render(cachedItems);
  }
  function load() {
    /* البيانات مضمّنة في الملف نفسه (20 بحثًا) فلا يعتمد العرض على جلب شبكي */
    var items = EMBEDDED.filter(function (it) { return it && it.title_ar && it.summary_ar; });
    if (items.length) {
      cachedItems = items;
      render(items);
      setInterval(ensure, 1500);
      document.addEventListener('click', function () { setTimeout(ensure, 400); }, true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load);
  } else {
    load();
  }
})();
