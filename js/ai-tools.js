/* ============================================================
   VetAI AI Tools Branch — فرع أدوات الذكاء الاصطناعي للطب البيطري
   بطلب المالك 2026-12-19: «اضف اقوى أدوات للذكاء الاصطناعي في
   العالم لموقعي». فرع جديد كامل: زر في شريط الفروع + صفحة
   بأقوى أدوات الذكاء الاصطناعي العالمية مصنّفة لخدمة الطبيب
   البيطري والطالب والباحث، مع بحث وتصفية. إضافي بالكامل:
   لا يحذف ولا يغيّر أي محتوى قائم.
   ============================================================ */
(function () {
  'use strict';

  var CATS = [
    ['all', 'الكل'],
    ['vet', '🩺 بيطرية متخصصة'],
    ['general', '🧠 مساعدات عامة قوية'],
    ['research', '🔬 بحث علمي'],
    ['media', '🎨 صورة وفيديو وصوت'],
    ['work', '✍️ كتابة وإنتاجية وبيانات']
  ];

  /* name, url, cat, price, arabic, desc */
  var TOOLS = [
    /* ---------- بيطرية متخصصة ---------- */
    ['SignalPET', 'https://www.signalpet.com', 'vet', 'مدفوع', '', 'ذكاء اصطناعي لقراءة الأشعة السينية البيطرية: يكشف العلامات الشعاعية في دقائق ويرفع دقة التشخيص في العيادة.'],
    ['Vetology AI', 'https://www.vetology.ai', 'vet', 'مدفوع', '', 'تحليل فوري لصور الأشعة للكلاب والقطط بتقارير منظمة تساعد الطبيب على قرار أسرع وأدق.'],
    ['Antech AI', 'https://www.antechdiagnostics.com', 'vet', 'مدفوع', '', 'منظومة تشخيص مخبري وتصويري بالذكاء الاصطناعي من أكبر مختبرات الطب البيطري في العالم.'],
    ['IDEXX VetConnect PLUS', 'https://www.idexx.com', 'vet', 'مدفوع', '', 'ربط نتائج المختبر والتصوير بتحليلات ذكية واتجاهات صحية لكل مريض داخل العيادة.'],
    ['Digitail', 'https://digitail.com', 'vet', 'مدفوع', '', 'إدارة عيادة بيطرية بالذكاء الاصطناعي: ملفات، مواعيد، تواصل مع المربين، ومساعد كتابة للسجلات.'],
    ['VetRec', 'https://www.vetrec.io', 'vet', 'تجريبي', '', 'كاتب طبي بيطري ذكي: يحوّل حديثك أثناء الفحص إلى سجل سريري منظم تلقائيًا.'],
    ['ScribbleVet', 'https://www.scribblevet.com', 'vet', 'تجريبي', '', 'توثيق صوتي للزيارات البيطرية يولّد ملاحظات SOAP وتقارير خروج جاهزة للمربي.'],
    ['CoVet', 'https://co.vet', 'vet', 'تجريبي', '', 'مساعد سجلات بيطرية بالذكاء الاصطناعي يختصر وقت التوثيق ويحرر الطبيب للمريض.'],
    ['HappyDoc', 'https://www.happydoc.ai', 'vet', 'تجريبي', '', 'كاتب ذكي للعيادات البيطرية: ملاحظات فحص وملخصات وتواصل مع العملاء بسرعة.'],
    ['Asteris', 'https://www.asteris.com', 'vet', 'مدفوع', '', 'منصة تصوير طبي بيطري سحابية مع أدوات ذكاء اصطناعي لتنظيم الصور والاستشارات عن بُعد.'],

    /* ---------- مساعدات عامة قوية ---------- */
    ['ChatGPT', 'https://chatgpt.com', 'general', 'مجاني + مدفوع', 'عربي', 'أشهر مساعد ذكاء اصطناعي في العالم: شرح، تلخيص، تحليل صور، وكتابة — مفيد للدراسة والتحضير.'],
    ['Claude', 'https://claude.ai', 'general', 'مجاني + مدفوع', 'عربي', 'مساعد قوي في التحليل العميق والنصوص الطويلة والبحث العلمي وكتابة التقارير بدقة.'],
    ['Gemini', 'https://gemini.google.com', 'general', 'مجاني + مدفوع', 'عربي', 'مساعد Google متعدد الوسائط: نص وصورة وصوت، مرتبط بخدمات Google والبحث المباشر.'],
    ['Perplexity', 'https://www.perplexity.ai', 'general', 'مجاني + مدفوع', 'عربي', 'محرك إجابات بمصادر موثقة وروابط مرجعية — ممتاز للتحقق السريع من معلومة علمية.'],
    ['NotebookLM', 'https://notebooklm.google.com', 'general', 'مجاني', 'عربي', 'حوّل محاضراتك ومراجعك إلى مساعد يجيب من مصادرك أنت، مع ملخصات وخرائط ذهنية وبودكاست.'],
    ['DeepSeek', 'https://chat.deepseek.com', 'general', 'مجاني', 'عربي', 'نموذج مفتوح قوي في الاستدلال والرياضيات والبرمجة، مجاني الاستخدام.'],
    ['Grok', 'https://grok.com', 'general', 'مجاني + مدفوع', 'عربي', 'مساعد xAI سريع مع وصول مباشر لأخبار منصة X وتحليل الصور.'],

    /* ---------- بحث علمي ---------- */
    ['Elicit', 'https://elicit.com', 'research', 'مجاني + مدفوع', '', 'مساعد بحث علمي يستخرج من الأوراق النتائج والمنهجيات في جداول مقارنة — مثالي للمراجعات المنهجية.'],
    ['Consensus', 'https://consensus.app', 'research', 'مجاني + مدفوع', '', 'يجيب عن أسئلتك من خلاصة الأبحاث المنشورة مع درجة إجماع علمي ومصادر مباشرة.'],
    ['Semantic Scholar', 'https://www.semanticscholar.org', 'research', 'مجاني', '', 'محرك بحث أكاديمي بالذكاء الاصطناعي يلخص الأوراق ويربطها بشبكة الاستشهادات.'],
    ['scite', 'https://scite.ai', 'research', 'مدفوع', '', 'يبيّن كيف استُشهد بكل دراسة: مؤيدة أم معارضة أم ذاكرة — لتقييم قوة الأدلة.'],
    ['Connected Papers', 'https://www.connectedpapers.com', 'research', 'مجاني + مدفوع', '', 'خريطة بصرية للأوراق المرتبطة ببحثك تكشف الأدبيات الأساسية والمجالات المجاورة.'],
    ['ResearchRabbit', 'https://www.researchrabbit.ai', 'research', 'مجاني', '', 'يكتشف الأوراق ذات الصلة ببحثك ويتابع جديد مجالك تلقائيًا كأنه مساعد باحث.'],
    ['Litmaps', 'https://www.litmaps.com', 'research', 'مجاني + مدفوع', '', 'خرائط استشهاد تفاعلية وتنبيهات بالأبحاث الجديدة في موضوعك البحثي.'],

    /* ---------- صورة وفيديو وصوت ---------- */
    ['Midjourney', 'https://www.midjourney.com', 'media', 'مدفوع', '', 'أقوى مولّد صور فنية واقعية — لصور تعليمية وتوعوية بيطرية عالية الجودة.'],
    ['Runway', 'https://runwayml.com', 'media', 'مجاني + مدفوع', '', 'توليد وتحرير فيديو بالذكاء الاصطناعي لمقاطع توعية وتسويق للعيادة أو الصفحة.'],
    ['Kling AI', 'https://klingai.com', 'media', 'مجاني + مدفوع', '', 'فيديو واقعي من نص أو صورة بحركة طبيعية — قوي لمحتوى الحيوانات القصير.'],
    ['ElevenLabs', 'https://elevenlabs.io', 'media', 'مجاني + مدفوع', 'عربي', 'أفضل تحويل نص إلى صوت طبيعي بالعربية وغيرها — تعليق صوتي احترافي لفيديوهاتك.'],
    ['Leonardo AI', 'https://leonardo.ai', 'media', 'مجاني + مدفوع', '', 'توليد صور دقيقة بتحكم عالٍ في الأسلوب — رسوم توضيحية تشريحية وتعليمية.'],

    /* ---------- كتابة وإنتاجية وبيانات ---------- */
    ['DeepL', 'https://www.deepl.com', 'work', 'مجاني + مدفوع', 'عربي', 'أدق مترجم آلي للنصوص العلمية بين العربية والإنجليزية والفرنسية وغيرها.'],
    ['Grammarly', 'https://www.grammarly.com', 'work', 'مجاني + مدفوع', '', 'تدقيق وتحسين الكتابة الإنجليزية للأبحاث والرسائل والتقارير المهنية.'],
    ['Notion AI', 'https://www.notion.com/product/ai', 'work', 'مدفوع', 'عربي', 'تنظيم ملاحظات وحالات ومهام العيادة أو الدراسة مع تلخيص وكتابة ذكية.'],
    ['Gamma', 'https://gamma.app', 'work', 'مجاني + مدفوع', 'عربي', 'عروض تقديمية ومستندات احترافية تُبنى من فكرة واحدة في دقائق.'],
    ['Julius AI', 'https://julius.ai', 'work', 'مجاني + مدفوع', '', 'تحليل بيانات وجداول ورسوم بيانية بالمحادثة — لبيانات القطيع والأبحاث الميدانية.'],
    ['GitHub Copilot', 'https://github.com/features/copilot', 'work', 'مدفوع', '', 'مساعد برمجة يكتب ويكمل الشيفرة — لبناء أدوات ومواقع بيطرية خاصة بك.'],
    ['Cursor', 'https://cursor.com', 'work', 'مجاني + مدفوع', '', 'محرر برمجة بالذكاء الاصطناعي يبني تطبيقات كاملة بالمحادثة.']
  ];

  var STYLE = [
    '.ait-wrap{max-width:1160px;margin:0 auto;padding:0 4px}',
    '.ait-hero{border:1px solid var(--bd,#334);border-radius:22px;padding:26px 24px;margin-bottom:18px;',
    'background:linear-gradient(120deg,color-mix(in srgb,var(--a1,#0ea5b7) 16%,transparent),color-mix(in srgb,var(--a2,#22c55e) 12%,transparent))}',
    '.ait-hero h2{margin:0 0 8px;font-size:clamp(24px,3.4vw,34px)}',
    '.ait-hero p{margin:0;line-height:2;font-size:16px;opacity:.94}',
    '.ait-own{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;',
    'border:1px solid var(--a1,#0ea5b7);border-radius:18px;padding:16px 18px;margin-bottom:18px;background:var(--card,rgba(127,127,127,.06))}',
    '.ait-own b{font-size:17px}.ait-own p{margin:4px 0 0;line-height:1.9;opacity:.92}',
    '.ait-own button{flex:none;border:0;border-radius:999px;padding:11px 22px;font:inherit;font-weight:800;cursor:pointer;',
    'background:linear-gradient(110deg,var(--a1,#0ea5b7),var(--a2,#22c55e));color:var(--on,#06131a)}',
    '.ait-tools{display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin-bottom:16px}',
    '.ait-chip{border:1px solid var(--bd,#334);background:var(--card,rgba(127,127,127,.06));color:inherit;',
    'border-radius:999px;padding:8px 15px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}',
    '.ait-chip.on{background:linear-gradient(110deg,var(--a1,#0ea5b7),var(--a2,#22c55e));color:var(--on,#06131a);border-color:transparent}',
    '.ait-search{flex:1 1 220px;max-width:380px;height:42px;border-radius:12px;padding:0 14px;',
    'border:1px solid var(--bd,#334);background:var(--card,rgba(127,127,127,.08));color:inherit;font:inherit;font-size:14.5px}',
    '.ait-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:14px}',
    '.ait-card{border:1px solid var(--bd,#334);border-radius:18px;padding:18px;background:var(--card,rgba(127,127,127,.05));',
    'display:flex;flex-direction:column;gap:8px;transition:transform .18s,border-color .18s}',
    '.ait-card:hover{transform:translateY(-3px);border-color:var(--a1,#0ea5b7)}',
    '.ait-name{font-size:18px;font-weight:800;line-height:1.5}',
    '.ait-desc{font-size:14.5px;line-height:1.95;opacity:.93;flex:1}',
    '.ait-badges{display:flex;flex-wrap:wrap;gap:6px}',
    '.ait-badge{font-size:11.5px;font-weight:800;border-radius:999px;padding:3px 10px;',
    'background:color-mix(in srgb,var(--a1,#0ea5b7) 18%,transparent)}',
    '.ait-badge.ar{background:color-mix(in srgb,var(--a2,#22c55e) 22%,transparent)}',
    '.ait-open{align-self:flex-start;font-weight:800;font-size:14.5px;text-decoration:none;color:var(--a1,#0ea5b7)}',
    '.ait-note{margin-top:20px;border:1px dashed var(--bd,#334);border-radius:16px;padding:14px 18px;line-height:2;font-size:14.5px;opacity:.92}',
    '.ait-empty{padding:26px;text-align:center;opacity:.85}'
  ].join('');

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var state = { cat: 'all', q: '' };

  function draw() {
    var grid = document.getElementById('ait-grid');
    if (!grid) return;
    var shown = TOOLS.filter(function (t) {
      if (state.cat !== 'all' && t[2] !== state.cat) return false;
      if (state.q && (t[0] + ' ' + t[5]).toLowerCase().indexOf(state.q) === -1) return false;
      return true;
    });
    if (!shown.length) {
      grid.innerHTML = '<div class="ait-empty">لا توجد أدوات مطابقة لبحثك.</div>';
      return;
    }
    grid.innerHTML = shown.map(function (t) {
      return '<article class="ait-card">' +
        '<div class="ait-name">' + esc(t[0]) + '</div>' +
        '<div class="ait-badges"><span class="ait-badge">' + esc(t[3]) + '</span>' +
        (t[4] ? '<span class="ait-badge ar">يدعم العربية</span>' : '') + '</div>' +
        '<p class="ait-desc">' + esc(t[5]) + '</p>' +
        '<a class="ait-open" href="' + esc(t[1]) + '" target="_blank" rel="noopener">فتح الأداة ↗</a>' +
        '</article>';
    }).join('');
  }

  function buildView() {
    if (document.getElementById('view-ai-tools')) return;
    var st = document.createElement('style');
    st.textContent = STYLE;
    document.head.appendChild(st);

    var sec = document.createElement('section');
    sec.id = 'view-ai-tools';
    sec.className = 'hidden';
    sec.innerHTML =
      '<div class="ait-wrap">' +
      '<div class="ait-hero"><h2>🤖 أدوات الذكاء الاصطناعي للطب البيطري</h2>' +
      '<p>أقوى أدوات الذكاء الاصطناعي في العالم، منتقاة ومصنّفة لخدمة الطبيب البيطري والطالب والباحث والمربي: ' +
      'تشخيص وتصوير بيطري متخصص، مساعدات عامة قوية، بحث علمي، صورة وفيديو وصوت، وكتابة وبيانات. ' +
      TOOLS.length + ' أداة عالمية في مكان واحد.</p></div>' +
      '<div class="ait-own"><div><b>⭐ ابدأ من هنا: المساعد البيطري في VetAI Global</b>' +
      '<p>مساعدك العربي المجاني الموثّق من موسوعة المنصة نفسها — إجابات بمصادر، بلا اشتراك.</p></div>' +
      '<button type="button" id="ait-own-btn">اسأل المساعد البيطري</button></div>' +
      '<div class="ait-tools" id="ait-chips">' +
      CATS.map(function (c) {
        return '<button type="button" class="ait-chip' + (c[0] === 'all' ? ' on' : '') +
          '" data-cat="' + c[0] + '">' + c[1] + '</button>';
      }).join('') +
      '<input class="ait-search" id="ait-search" type="search" placeholder="ابحث عن أداة...">' +
      '</div>' +
      '<div class="ait-grid" id="ait-grid"></div>' +
      '<div class="ait-note">⚠️ تنبيه مهني: هذه أدوات خارجية عالمية، بعضها مجاني وبعضها باشتراك مدفوع عند أصحابها. ' +
      'الذكاء الاصطناعي مساعد لا بديل عن الطبيب البيطري: تحقق دائمًا من أي معلومة طبية أو جرعة أو تشخيص قبل الاعتماد عليها، ' +
      'ولا تُدخل بيانات سرية للعملاء في الأدوات العامة.</div>' +
      '</div>';

    var main = document.querySelector('main') || document.body;
    main.appendChild(sec);

    sec.querySelector('#ait-own-btn').addEventListener('click', function () {
      if (typeof window.switchTab === 'function') window.switchTab('chat');
    });
    sec.querySelector('#ait-chips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (!b) return;
      state.cat = b.getAttribute('data-cat');
      sec.querySelectorAll('.ait-chip').forEach(function (x) {
        x.classList.toggle('on', x === b);
      });
      draw();
    });
    sec.querySelector('#ait-search').addEventListener('input', function (e) {
      state.q = e.target.value.trim().toLowerCase();
      draw();
    });
    draw();
  }

  function openTools() {
    buildView();
    if (typeof window.switchTab === 'function') window.switchTab('ai-tools');
    var sec = document.getElementById('view-ai-tools');
    if (sec) sec.classList.remove('hidden');
    document.querySelectorAll('[data-branch]').forEach(function (x) {
      x.classList.toggle('active', x.getAttribute('data-branch') === 'ai-tools');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function init() {
    buildView();

    /* إخفاء صفحة الأدوات عند الانتقال لأي فرع آخر */
    if (typeof window.switchTab === 'function' && !window.__aitWrapped) {
      window.__aitWrapped = true;
      var orig = window.switchTab;
      window.switchTab = function (t) {
        var r = orig.apply(this, arguments);
        if (t !== 'ai-tools') {
          var sec = document.getElementById('view-ai-tools');
          if (sec) sec.classList.add('hidden');
        }
        return r;
      };
    }

    /* زر الفرع في شريط الفروع، بعد «الذكاء والتشخيص» */
    var nav = document.getElementById('branchExplorer') ||
      document.querySelector('.branch-explorer');
    if (nav && !nav.querySelector('[data-branch="ai-tools"]')) {
      var btn = document.createElement('button');
      btn.setAttribute('data-branch', 'ai-tools');
      btn.className = 'branch-link';
      btn.textContent = '🤖 أدوات الذكاء الاصطناعي';
      btn.addEventListener('click', openTools);
      var anchor = nav.querySelector('[data-branch="ai-diagnostics"]');
      if (anchor && anchor.nextSibling) nav.insertBefore(btn, anchor.nextSibling);
      else nav.appendChild(btn);
    }

    if (location.hash === '#ai-tools') openTools();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
