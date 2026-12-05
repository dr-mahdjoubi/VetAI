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
    var text = await window.VetAI_ask(q, [], '');
    if (opts && typeof opts.onText === 'function') { try { opts.onText({ text: text }); } catch (e) {} }
    return { text: text };
  }
  window.claude = window.claude || {};
  window.claude.use = async function (name) { return name === 'sample' ? sample : null; };
})();
// VetAI assistant RAG grounding — drop-in patch for js/ai-engine.js
// Root cause (verified 2026-12-04): the live chat calls claude.use('sample')
// -> VetAI_ask(question, [], '') with EMPTY context, and its system prompt
// says "answer any question on any topic". Neither the RAG backend
// (/api/ask, which receives the same empty context) nor the Pollinations
// fallback ever sees the site's verified content, so the model answers
// from parametric memory and invents symptoms (parvo -> respiratory +
// neurological, omitting vomiting/bloody diarrhoea).
//
// Fix: before any LLM call, resolve the question against the site's own
// verified corpus (data/rag-lexical.json, 1,713 entries) via the existing
// VetAIClient.search, fetch the single best-matching verified page
// (atlas disease page preferred), extract its sections, and pass them as
// `context`. The strict system prompt then binds the model to that
// context only. If nothing matches, the model must say so instead of
// inventing an answer.
//
// Verified by test-retrieval.mjs (same ranking + extraction logic):
//   Q "ما أعراض البارفو في الكلاب؟"
//   -> top hit diseases/canine-parvovirus-enteritis.html (atlas page,
//      preferred over the a015 article by the diseases/ URL rule)
//   -> context contains: قيء، إسهال مدمى شديد الرائحة، خمول، جفاف، حمى
//   -> context contains NO respiratory / neurological claims.
//   Naive keyword-only ranking tied parvo with distemper (score 4-4) —
//   hence the name-match-first rule below; and context must be TOP-1 ONLY,
//   because #2 (canine influenza) genuinely has respiratory symptoms and
//   mixing sources would recreate the bug.

(function () {
  // Extract "Heading: text" pairs from a verified VetAI page.
  // Covers BOTH page shapes: disease pages
  // (<section><h2>..</h2><p>..</p></section>) and article pages
  // (<h2>..</h2> followed by <p>..</p> siblings).
  function extractSections(html) {
    var out = [];
    var re = /<h2[^>]*>([^<]+)<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/g, m;
    while ((m = re.exec(html))) {
      var t = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (t) out.push(m[1].trim() + ': ' + t);
    }
    return out;
  }

  // Ground one question in the site's verified content.
  // Returns a Promise<string> — '' when nothing verified matches.
  function groundQuestion(q) {
    if (!window.VetAIClient || typeof window.VetAIClient.search !== 'function')
      return Promise.resolve('');
    return window.VetAIClient.search(q, { limit: 3, fallbackOnEmpty: true })
      .then(function (res) {
        var hits = (res && res.results) || [];
        if (!hits.length) return '';
        // Name-match-first: a hit whose TITLE contains a long query token
        // (>=4 chars, e.g. البارفو) outranks keyword-only hits; among
        // those, an atlas disease page (url under diseases/) outranks an
        // article. NOTE: do NOT test h.category — VetAIClient.normalizeItem
        // drops rag entries' `kind` field, so category is '' for them;
        // the diseases/ URL prefix is the reliable signal.
        var toks = String(q).split(/[\s،؟?]+/).filter(function (t) { return t.length >= 4; });
        function isName(h) {
          return toks.some(function (t) { return (h.title || '').indexOf(t) !== -1; });
        }
        function isDisease(h) { return (h.url || '').indexOf('diseases/') === 0; }
        hits.sort(function (a, b) {
          return ((isName(b) ? 1 : 0) - (isName(a) ? 1 : 0)) ||
                 ((isDisease(b) ? 1 : 0) - (isDisease(a) ? 1 : 0)) ||
                 ((b.score || 0) - (a.score || 0));
        });
        var top = hits[0];
        if (!top || !top.url || top.url.indexOf('http') === 0) return '';
        return fetch(top.url).then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          return r.text();
        }).then(function (html) {
          var secs = extractSections(html);
          if (!secs.length) return '';
          return 'المصدر الموثّق: ' + (top.title || top.url) + ' (' + top.url + ')\n' + secs.join('\n');
        }).catch(function () { return ''; });
      })
      .catch(function () { return ''; });
  }

  // Strict grounding instruction: the model may use ONLY the verified
  // context below. No context -> no medical claims at all.
  var GROUND_RULE = 'قاعدة ملزمة: أجب فقط من "المحتوى الموثّق" أدناه، واذكر المصدر. ' +
    'إن لم يغطِّ المحتوى السؤال فقل صراحة: "لا توجد معلومة موثّقة عن هذا في موقع VetAI" ' +
    'واقترح مراجعة الطبيب البيطري، ولا تضف أي عرض أو علاج أو رقم من عندك. ' +
    'لا تذكر أعراضًا أو علاجات غير واردة في المحتوى الموثّق.';

  // Wrap the existing VetAI_ask: ground first, then call through with context.
  var _origAsk = window.VetAI_ask;
  window.VetAI_ask = function (question, history, context) {
    history = history || [];
    if (context) return _origAsk(question, history, context); // already grounded
    return groundQuestion(question).then(function (grounded) {
      if (!grounded) {
        // No verified source: answer with an explicit no-knowledge reply
        // instead of letting the model invent one.
        return 'لا توجد معلومة موثّقة عن هذا السؤال في محتوى موقع VetAI ' +
          '(الأطلس والمقالات). أنصح بمراجعة الطبيب البيطري مباشرة، ' +
          'ويمكنك البحث في أقسام الموقع عن الموضوع.';
      }
      var ctx = GROUND_RULE + '\n\nالمحتوى الموثّق:\n' + grounded;
      return _origAsk(question, history, ctx);
    });
  };
  window.__vetaiGrounding = { groundQuestion: groundQuestion, extractSections: extractSections };
})();
