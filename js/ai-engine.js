// محرك الذكاء الاصطناعي للمساعد. لا يغيّر أي تصميم، فقط يوفّر الدالة: VetAI_ask(question, history, context)
// إصلاح 2026-10-27: خدمة vetai-chat الأصلية في حساب Cloudflare آخر لا نملك تعديله، فاستُبدلت بخدمة
// بديلة في حساب المالك (vetai-chat.vcom.workers.dev) تسمح بكل نطاقات الإنتاج؛ والمسار المجاني هو الأساسي.
// إصلاح 2026-10-27: نموذج openai كان يرد في ~29 ثانية فيلامس مهلة 30 ثانية ويسقط على الهواتف.
// صار الطلب سباقًا متوازيًا بين openai-fast و openai (أول نجاح يفوز) مع جولة ثانية عند الفشل،
// لأن زمن رد الخدمة المجانية متقلب جدًا (من ثانية واحدة إلى ~30 ثانية).
var VETAI_WORKER_URL = 'https://vetai-chat.vcom.workers.dev';

(function () {
  var SYSTEM = 'أنت "بيطري-AI"، مساعد في منصة VetAI Global Intelligence للطب البيطري. ' +
    'أجب بلغة المستخدم بوضوح ودقة وباختصار منظم. إجاباتك تعليمية ولا تغني عن الطبيب البيطري. ' +
    'لا تخترع مصادر. إن لم تكن متأكداً فقل ذلك.';

  function withTimeout(p, ms) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error('timeout')); }, ms);
      p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }

  function viaWorker(q, history, context) {
    return fetch(VETAI_WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, history: history, context: context })
    }).then(function (r) { return r.json(); })
      .then(function (d) { if (!d.answer) throw new Error('no answer'); return d.answer; });
  }

  // المسار الأساسي: ذكاء مجاني بلا مفتاح، CORS مفتوح، يعمل من أي استضافة
  function viaFree(q, history, context, model) {
    var msgs = [{ role: 'system', content: SYSTEM }];
    (history || []).slice(-6).forEach(function (m) { msgs.push({ role: m.role, content: m.content }); });
    msgs.push({ role: 'user', content: context ? 'معلومات مساعدة:\n' + context + '\n\nالسؤال: ' + q : q });
    return fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: model || 'openai-fast', messages: msgs, temperature: 0.3 })
    }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (d) {
        var t = d.choices && d.choices[0] && d.choices[0].message.content;
        if (!t) throw new Error('no answer');
        t = String(t).split('\n').filter(function (l) { return !/pollinations/i.test(l); }).join('\n').trim();
        if (!t) throw new Error('empty');
        return t;
      });
  }

  function delay(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

  // سباق متوازٍ بين النموذجين: أول إجابة ناجحة تفوز، والفشل لا يُعلن إلا بسقوط الاثنين
  function raceFree(q, history, context) {
    return new Promise(function (resolve, reject) {
      var done = false, fails = 0;
      function ok(t) { if (!done) { done = true; resolve(t); } }
      function bad() { fails++; if (fails === 2 && !done) { done = true; reject(new Error('both models failed')); } }
      withTimeout(viaFree(q, history, context, 'openai-fast'), 30000).then(ok, bad);
      withTimeout(viaFree(q, history, context, 'openai'), 45000).then(ok, bad);
    });
  }

  // WS-3: جرّب واجهة RAG الخلفية أولًا عبر js/vetai-ai-client.js؛ عند أي فشل
  // يعود المسار القديم كاملًا دون تغيير (سباق مجاني ثم العامل الاحتياطي).
  window.VetAI_ask = function (question, history, context) {
    history = history || []; context = context || '';
    function legacy() {
      return raceFree(question, history, context)
        .catch(function () { return delay(1500).then(function () { return raceFree(question, history, context); }); })
        .catch(function () { return withTimeout(viaWorker(question, history, context), 12000); });
    }
    if (window.VetAIClient && typeof window.VetAIClient.ask === 'function') {
      return window.VetAIClient.ask(question, { history: history, context: context }).then(function (r) {
        var t = r && r.text ? String(r.text).trim() : '';
        if (!t) throw new Error('no answer');
        return t;
      }).catch(legacy);
    }
    return legacy();
  };
})();

// جسر التوافق: يجعل كل ميزات الموقع التي تستدعي claude.use('sample') تعمل عبر المحرك
(function () {
  if (window.claude && typeof window.claude.use === 'function') return; // داخل Claude: لا حاجة للجسر
  function toText(p) {
    if (typeof p === 'string') return p;
    if (Array.isArray(p)) return p.map(function (m) { return m && m.content != null ? m.content : ''; }).join('\n');
    return String(p || '');
  }
  function trim(t) {
    if (t.length <= 1900) return t;
    return t.slice(0, 700) + '\n...\n' + t.slice(-1150);
  }
  async function sample(prompt, opts) {
    var q = trim(toText(prompt));
    // Legacy chat wraps the user question in an instruction blob ending
    // with «السؤال: <question>». Grounding must see ONLY the bare
    // question: blob words (الحالات، الطبيب، جرعات...) otherwise match
    // unrelated index entries and the assistant refuses everything
    // (root cause of the 2026-12-11 «assistant does not work» report).
    var marker = q.lastIndexOf('السؤال:');
    if (marker !== -1) q = q.slice(marker + 'السؤال:'.length).trim();
    var text = await window.VetAI_ask(q, [], '');
    if (opts && typeof opts.onText === 'function') { try { opts.onText({ text: text }); } catch (e) {} }
    return { text: text };
  }
  window.claude = window.claude || {};
  window.claude.use = async function (name) { return name === 'sample' ? sample : null; };
})();

// VetAI assistant RAG grounding v2 — drop-in patch for js/ai-engine.js
// v1 (2026-12-04, commit 9563e94) FAILED its live probes: answers were
// still invented. Root cause found in js/vetai-ai-client.js line 33:
// "request fields (history, context) are ignored by the Worker" — the
// primary VetAIClient.ask path (/api/ask) receives the context but the
// Worker ignores it, and because it returns an answer, the context-using
// legacy path (Pollinations, which prepends the context to the prompt)
// never runs. Second v1 flaw: generic tokens (species words like الخيول)
// name-matched irrelevant pages, so the no-source refusal never fired.
//
// v2 changes:
// 1. Distinctive-token rule: species/question words are stoplisted; a hit
//    counts as a verified source ONLY if a distinctive query token (e.g.
//    البارفو، الزهري) appears in the hit title or in the fetched page
//    text. Otherwise the question is treated as having NO verified
//    source and gets the explicit refusal.
// 2. Route-around: while a grounded call runs, VetAIClient.ask is
//    temporarily unset so the original VetAI_ask falls through to its
//    legacy path, which actually injects the context into the prompt.
//    Restored as soon as the call settles.

(function () {
  function extractSections(html) {
    var out = [];
    var re = /<h2[^>]*>([^<]+)<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/g, m;
    while ((m = re.exec(html))) {
      var t = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (t) out.push(m[1].trim() + ': ' + t);
    }
    return out;
  }

  // Generic words that must never count as a "name match": species names
  // and question scaffolding match hundreds of pages.
  var STOP = ['الكلاب', 'الكلب', 'القطط', 'القط', 'الخيول', 'الحصان', 'الأبقار', 'الأغنام', 'الماعز',
    'الدواجن', 'الأرانب', 'الجمال', 'الحيوان', 'الحيوانات', 'أعراض', 'اعراض', 'علاج', 'أسباب', 'اسباب',
    'الوقاية', 'التشخيص', 'التطعيم', 'اللقاح', 'مرض', 'المرض', 'يصيب', 'عند', 'لدى', 'في', 'ما', 'هي', 'هو'];
  function distinctiveTokens(q) {
    return String(q).split(/[\s،؟?.,!؛:]+/).filter(function (t) {
      return t.length >= 4 && STOP.indexOf(t) === -1;
    });
  }

  function groundQuestion(q) {
    if (!window.VetAIClient || typeof window.VetAIClient.search !== 'function')
      return Promise.resolve('');
    var toks = distinctiveTokens(q);
    if (!toks.length) return Promise.resolve('');
    return window.VetAIClient.search(q, { limit: 5, fallbackOnEmpty: true })
      .then(function (res) {
        var hits = ((res && res.results) || []).filter(function (h) {
          return h && h.url && h.url.indexOf('http') !== 0;
        });
        if (!hits.length) return '';
        function nameHit(h) {
          return toks.some(function (t) { return (h.title || '').indexOf(t) !== -1; });
        }
        function isDisease(h) { return (h.url || '').indexOf('diseases/') === 0; }
        // Only title-verified hits are candidates; rank disease pages first.
        var cands = hits.filter(nameHit);
        if (!cands.length) return '';
        cands.sort(function (a, b) {
          return ((isDisease(b) ? 1 : 0) - (isDisease(a) ? 1 : 0)) ||
                 ((b.score || 0) - (a.score || 0));
        });
        var top = cands[0];
        return fetch(top.url).then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          return r.text();
        }).then(function (html) {
          var secs = extractSections(html);
          if (!secs.length) return '';
          var body = secs.join('\n');
          // Final verification: the distinctive token must appear in the
          // page itself, not just in a search snippet.
          var inPage = toks.some(function (t) { return body.indexOf(t) !== -1 || html.indexOf(t) !== -1; });
          if (!inPage) return '';
          return 'المصدر الموثّق: ' + (top.title || top.url) + ' (' + top.url + ')\n' + body;
        }).catch(function () { return ''; });
      })
      .catch(function () { return ''; });
  }

  var GROUND_RULE = 'قاعدة ملزمة: أجب فقط من "المحتوى الموثّق" أدناه، واذكر المصدر. ' +
    'إن لم يغطِّ المحتوى السؤال فقل صراحة: "لا توجد معلومة موثّقة عن هذا في موقع VetAI" ' +
    'واقترح مراجعة الطبيب البيطري، ولا تضف أي عرض أو علاج أو رقم من عندك. ' +
    'لا تذكر أعراضًا أو علاجات غير واردة في المحتوى الموثّق.';

  var NO_SOURCE_REPLY = 'لا توجد معلومة موثّقة عن هذا السؤال في محتوى موقع VetAI ' +
    '(الأطلس والمقالات). أنصح بمراجعة الطبيب البيطري مباشرة، ' +
    'ويمكنك البحث في أقسام الموقع عن الموضوع.';

  var _origAsk = window.VetAI_ask;
  window.VetAI_ask = function (question, history, context) {
    history = history || [];
    if (context) return _origAsk(question, history, context); // already grounded
    return groundQuestion(question).then(function (grounded) {
      if (!grounded) return NO_SOURCE_REPLY;
      var ctx = GROUND_RULE + '\n\nالمحتوى الموثّق:\n' + grounded;
      // Route around VetAIClient.ask: its Worker ignores `context`
      // (documented in vetai-ai-client.js). The legacy path injects the
      // context into the prompt, so force the fall-through for this call.
      var client = window.VetAIClient;
      var savedAsk = client && client.ask;
      if (client && typeof savedAsk === 'function') client.ask = null;
      function restore() { if (client && savedAsk) client.ask = savedAsk; }
      return _origAsk(question, history, ctx).then(function (ans) {
        restore();
        return ans;
      }, function (err) {
        restore();
        throw err;
      });
    });
  };
  window.__vetaiGrounding = { groundQuestion: groundQuestion, extractSections: extractSections, version: 2 };
})();
