/* ============================================================================
   VetAI Dual-Agent Engine — Manager & Supervisor
   ----------------------------------------------------------------------------
   طبقة حوكمة فوق محرك المساعد (js/ai-engine.js) لا تغيّر أي تصميم ولا أي واجهة:
   - الـ Manager (مسار الطلب): كاش LRU، دمج الطلبات المتماثلة (coalescing)،
     طابور بتزامن محدود، سباق مُتحوَّط (hedging) بين المزودين، مهلات تكيّفية.
   - الـ Supervisor (خارج المسار): قواطع دوائر (circuit breakers) لكل مزود،
     قياس زمن حيّ (p50/p95)، جسّات استشفاء ذاتي (probes)، وضع متدهور برفض سريع
     يحوّل الواجهة فورًا إلى فهرس المقالات المحلي بدل انتظار ~100 ثانية.
   التحميل: بعد js/ai-engine.js مباشرة. عند غياب ai-engine يعمل مستقلًا.
   ============================================================================ */
(function () {
  'use strict';
  if (window.VetAI_supervisor) return; // حارس التحميل المزدوج

  var CONFIG = {
    cache: { maxEntries: 60, ttlMs: 10 * 60 * 1000, staleIfErrorMs: 24 * 60 * 60 * 1000 },
    queue: { maxConcurrent: 2, maxQueue: 8, queueTimeoutMs: 90000 },
    breaker: { failThreshold: 3, windowSize: 24, minSamples: 6, errorRateOpen: 0.5, halfOpenAfterMs: 20000 },
    probe: { everyMs: 45000 },
    adaptive: { minTimeoutMs: 8000, factor: 1.6 },
    hedge: { maxDelayMs: 6000, ratio: 0.45 }
  };

  var SYSTEM = 'أنت "بيطري-AI"، مساعد في منصة VetAI Global Intelligence للطب البيطري. ' +
    'أجب بلغة المستخدم بوضوح ودقة وباختصار منظم. إجاباتك تعليمية ولا تغني عن الطبيب البيطري. ' +
    'لا تخترع مصادر. إن لم تكن متأكداً فقل ذلك.';

  var WORKER_URL = 'https://vetai-chat.vcom.workers.dev';
  var POL_URL = 'https://text.pollinations.ai/openai';

  function now() { return Date.now(); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function errWith(code, msg) { var e = new Error(msg || code); e.code = code; return e; }

  function withTimeout(p, ms) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(errWith('timeout', 'timeout after ' + ms + 'ms')); }, ms);
      p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }

  /* ---------------- حالة المزودين وإحصاءاتهم ---------------- */
  function Provider(id, capMs, call) {
    this.id = id; this.capMs = capMs; this.call = call;
    this.state = 'closed';           // closed | open | half-open
    this.openedAt = 0; this.probeInFlight = false;
    this.consecutiveFails = 0;
    this.ring = [];                  // [{ok, ms}] آخر windowSize نتيجة
  }
  Provider.prototype.record = function (ok, ms) {
    this.ring.push({ ok: ok, ms: ms });
    if (this.ring.length > CONFIG.breaker.windowSize) this.ring.shift();
    if (ok) { this.consecutiveFails = 0; if (this.state === 'half-open') this.state = 'closed'; }
    else {
      this.consecutiveFails++;
      if (this.state === 'half-open') { this.state = 'open'; this.openedAt = now(); }
      else if (this.consecutiveFails >= CONFIG.breaker.failThreshold) { this.state = 'open'; this.openedAt = now(); }
      else if (this.ring.length >= CONFIG.breaker.minSamples) {
        var bad = 0; for (var i = 0; i < this.ring.length; i++) if (!this.ring[i].ok) bad++;
        if (bad / this.ring.length > CONFIG.breaker.errorRateOpen) { this.state = 'open'; this.openedAt = now(); }
      }
    }
    this.probeInFlight = false;
  };
  Provider.prototype.latencies = function () {
    var a = []; for (var i = 0; i < this.ring.length; i++) if (this.ring[i].ok) a.push(this.ring[i].ms);
    return a.sort(function (x, y) { return x - y; });
  };
  Provider.prototype.pct = function (p) {
    var a = this.latencies(); if (!a.length) return 0;
    return a[Math.min(a.length - 1, Math.floor(p * a.length))];
  };
  Provider.prototype.errRate = function () {
    if (!this.ring.length) return 0;
    var bad = 0; for (var i = 0; i < this.ring.length; i++) if (!this.ring[i].ok) bad++;
    return bad / this.ring.length;
  };
  Provider.prototype.timeout = function () {
    var p95 = this.pct(0.95);
    if (!p95) return this.capMs;
    return clamp(Math.round(p95 * CONFIG.adaptive.factor), CONFIG.adaptive.minTimeoutMs, this.capMs);
  };

  /* ---------------- نداءات المزودين الخام ---------------- */
  function cleanPolText(t) {
    t = String(t == null ? '' : t).split('\n').filter(function (l) { return !/pollinations/i.test(l); }).join('\n').trim();
    if (!t) throw errWith('empty', 'empty answer');
    return t;
  }
  function polCall(model) {
    return function (q, history, context) {
      var msgs = [{ role: 'system', content: SYSTEM }];
      (history || []).slice(-6).forEach(function (m) { msgs.push({ role: m.role, content: m.content }); });
      msgs.push({ role: 'user', content: context ? 'معلومات مساعدة:\n' + context + '\n\nالسؤال: ' + q : q });
      return fetch(POL_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: model, messages: msgs, temperature: 0.3 })
      }).then(function (r) {
        if (!r.ok) throw errWith('http_' + r.status, 'pollinations http ' + r.status);
        return r.json();
      }).then(function (d) {
        var t = d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
        if (!t) throw errWith('no_answer', 'no answer');
        return cleanPolText(t);
      });
    };
  }
  function workerCall(q, history, context) {
    return fetch(WORKER_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, history: history || [], context: context || '' })
    }).then(function (r) { return r.json(); })
      .then(function (d) { if (!d.answer) throw errWith('no_answer', 'worker no answer'); return String(d.answer); });
  }
  // WS-3: مزوّد واجهة RAG الخلفية عبر js/vetai-ai-client.js. يرفض عند فشل
  // الواجهة (لا رجوع محليًا هنا) لتعمل قواطع الدوائر وسلسلة المزوّدين كما هي.
  function ragCall(q, history, context) {
    if (!window.VetAIClient || typeof window.VetAIClient.ask !== 'function')
      throw errWith('no_client', 'VetAIClient not loaded');
    return window.VetAIClient.ask(q, { history: history, context: context }).then(function (r) {
      var t = r && r.text ? String(r.text).trim() : '';
      if (!t) throw errWith('no_answer', 'rag api empty');
      return t;
    });
  }

  var providers = [
    new Provider('rag-api', 20000, ragCall),
    new Provider('pol-fast', 30000, polCall('openai-fast')),
    new Provider('pol-full', 45000, polCall('openai')),
    new Provider('worker', 12000, workerCall)
  ];
  function providerById(id) { for (var i = 0; i < providers.length; i++) if (providers[i].id === id) return providers[i]; return null; }

  /* ---------------- الـ Supervisor: التوجيه والاستشفاء ---------------- */
  var Supervisor = {
    degraded: false,
    // قائمة المزودين الصالحة الآن مرتبة: المغلق أولًا (بأقل p50)، ثم نصف المفتوح المستحق للجسّ
    ordered: function () {
      var t = now(), closed = [], half = [];
      for (var i = 0; i < providers.length; i++) {
        var p = providers[i];
        if (p.state === 'closed') closed.push(p);
        else if (!p.probeInFlight && t - p.openedAt >= CONFIG.breaker.halfOpenAfterMs) { p.state = 'half-open'; half.push(p); }
      }
      // بلا عيّنات بعد: يبقى ترتيب التصريح (الأسرع أولًا)؛ وبعد القياس يتصدّر الأقل p50
      closed.sort(function (a, b) {
        var ka = a.ring.length ? a.pct(0.5) : Number.MAX_SAFE_INTEGER;
        var kb = b.ring.length ? b.pct(0.5) : Number.MAX_SAFE_INTEGER;
        return ka - kb;
      });
      var list = closed.concat(half);
      this.degraded = list.length === 0;
      return list;
    },
    // جسّ استشفائي: مزود مفتوح واحد كل دورة، وبنداء خام خارج الطابور والكاش
    probeTick: function () {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      for (var i = 0; i < providers.length; i++) {
        var p = providers[i];
        if (p.state !== 'closed' && !p.probeInFlight) {
          p.probeInFlight = true;
          var t0 = now();
          withTimeout(p.call('أجب بكلمة واحدة: جاهز', [], ''), p.capMs).then(function () {
            p.record(true, now() - t0); p.state = 'closed';
          }, function () { p.record(false, now() - t0); });
          return; // مزود واحد لكل دورة كي لا نُغرق خدمة مجانية
        }
      }
    }
  };
  var probeTimer = setInterval(function () { if (!document.hidden) Supervisor.probeTick(); }, CONFIG.probe.everyMs);
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('online', function () { Supervisor.probeTick(); });
    window.addEventListener('offline', function () { Supervisor.degraded = true; });
  }

  /* ---------------- كاش LRU محدود + سجلّ المحفوظة ---------------- */
  var cache = new Map();
  function cacheGet(key) {
    var e = cache.get(key); if (!e) return null;
    if (now() - e.ts > CONFIG.cache.staleIfErrorMs) { cache.delete(key); return null; }
    cache.delete(key); cache.set(key, e); // LRU: إعادة الإدراج تجعله الأحدث
    return e;
  }
  function cacheSet(key, text) {
    cache.set(key, { text: text, ts: now() });
    while (cache.size > CONFIG.cache.maxEntries) cache.delete(cache.keys().next().value);
  }
  function hashKey(q, history) {
    var s = String(q || '').toLowerCase().replace(/\s+/g, ' ').trim();
    var tail = (history || []).slice(-2).map(function (m) { return m.role + ':' + String(m.content || '').slice(0, 80); }).join('|');
    var h = 5381, full = s + '##' + tail;
    for (var i = 0; i < full.length; i++) h = ((h << 5) + h + full.charCodeAt(i)) | 0;
    return 'k' + (h >>> 0).toString(36) + ':' + s.length;
  }

  /* ---------------- الـ Manager: الطابور والدمج والسباق ---------------- */
  var totals = { asked: 0, cacheHits: 0, staleServed: 0, coalesced: 0, served: 0, failed: 0, fastRejected: 0, queued: 0 };
  var inflight = new Map();   // key -> Promise (دمج الطلبات المتماثلة)
  var active = 0; var queue = [];

  function attempt(p, q, history, context) {
    var t0 = now();
    return withTimeout(p.call(q, history, context), p.timeout()).then(function (text) {
      p.record(true, now() - t0); return text;
    }, function (e) { p.record(false, now() - t0); throw e; });
  }

  // سباق مُتحوَّط: يبدأ بالأفضل، ويُطلق التالي عند فشله فورًا أو بعد مهلة تحوّط
  function runProviders(q, history, context, ordered) {
    return new Promise(function (resolve, reject) {
      var settled = false, started = 0, failed = 0, timers = [];
      function cleanup() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); }
      function win(text) { if (!settled) { settled = true; cleanup(); resolve(text); } }
      function fail(e) {
        if (settled) return;
        failed++;
        if (started < ordered.length) launch();
        else if (failed >= started) { cleanup(); reject(e); }
      }
      function launch() {
        if (settled || started >= ordered.length) return;
        var p = ordered[started++];
        if (p.state === 'half-open') p.probeInFlight = true;
        attempt(p, q, history, context).then(win, fail);
        if (started < ordered.length) {
          var d = Math.min(CONFIG.hedge.maxDelayMs, Math.round(p.timeout() * CONFIG.hedge.ratio));
          timers.push(setTimeout(function () { launch(); }, d));
        }
      }
      launch();
    });
  }

  function route(q, history, context, key) {
    var ordered = Supervisor.ordered();
    if (!ordered.length || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      var stale0 = cacheGet(key);
      if (stale0) { totals.staleServed++; return Promise.resolve(stale0.text); }
      totals.fastRejected++;
      return Promise.reject(errWith('ai_unavailable', 'all providers down — degraded mode'));
    }
    return runProviders(q, history, context, ordered).then(function (text) {
      cacheSet(key, text); totals.served++; return text;
    }, function (e) {
      var stale = cacheGet(key);
      if (stale && now() - stale.ts <= CONFIG.cache.staleIfErrorMs) { totals.staleServed++; return stale.text; }
      totals.failed++; throw e;
    });
  }

  function pump() {
    while (active < CONFIG.queue.maxConcurrent && queue.length) {
      var job = queue.shift(); active++;
      job.run().then(function (v) { active--; job.resolve(v); pump(); },
                     function (e) { active--; job.reject(e); pump(); });
    }
  }
  function enqueue(runFn) {
    return new Promise(function (resolve, reject) {
      if (queue.length >= CONFIG.queue.maxQueue) { reject(errWith('queue_full', 'queue full')); return; }
      var job = { run: runFn, resolve: resolve, reject: reject };
      var to = setTimeout(function () {
        var i = queue.indexOf(job);
        if (i !== -1) { queue.splice(i, 1); reject(errWith('queue_timeout', 'queue timeout')); }
      }, CONFIG.queue.queueTimeoutMs);
      job.resolve = function (v) { clearTimeout(to); resolve(v); };
      job.reject = function (e) { clearTimeout(to); reject(e); };
      queue.push(job); totals.queued++; pump();
    });
  }

  function managedAsk(q, history, context) {
    totals.asked++;
    history = history || []; context = context || '';
    var key = hashKey(q, history);
    var hit = cacheGet(key);
    if (hit && now() - hit.ts <= CONFIG.cache.ttlMs) { totals.cacheHits++; return Promise.resolve(hit.text); }
    if (inflight.has(key)) { totals.coalesced++; return inflight.get(key); }
    var p = enqueue(function () { return route(q, history, context, key); });
    inflight.set(key, p);
    p.then(function () { inflight.delete(key); }, function () { inflight.delete(key); });
    return p;
  }

  function status() {
    return {
      version: '1.0.0',
      degraded: Supervisor.degraded,
      online: (typeof navigator !== 'undefined') ? navigator.onLine !== false : true,
      providers: providers.map(function (p) {
        return {
          id: p.id, state: p.state, samples: p.ring.length,
          errRate: Math.round(p.errRate() * 100) / 100,
          p50ms: p.pct(0.5), p95ms: p.pct(0.95), timeoutMs: p.timeout(),
          consecutiveFails: p.consecutiveFails
        };
      }),
      cache: { entries: cache.size, max: CONFIG.cache.maxEntries },
      queue: { active: active, waiting: queue.length },
      totals: totals
    };
  }
  function resetAll() {
    providers.forEach(function (p) { p.state = 'closed'; p.consecutiveFails = 0; p.ring = []; p.probeInFlight = false; });
    Supervisor.degraded = false;
  }

  /* ---------------- التثبيت ---------------- */
  var legacyAsk = (typeof window.VetAI_ask === 'function') ? window.VetAI_ask : null;
  if (typeof fetch === 'function') {
    window.VetAI_ask = managedAsk;         // الـ Manager يأخذ مسار الطلب
  }
  window.VetAI_supervisor = {
    version: '1.0.0', status: status, reset: resetAll, config: CONFIG,
    legacy: legacyAsk, providers: providerById
  };
})();


// VetAI assistant RAG grounding v4 — appended to js/supervisor.js
// History (all verified live, 2026-12-04): v1/v2 wrapped VetAI_ask in
// ai-engine.js, but supervisor.js loads after it and replaces
// window.VetAI_ask with its own managedAsk — those wrappers never ran.
// v3 wrapped managedAsk and stopped the invention, but refused EVERY
// question: it matched the raw query token «البارفو» against corpus
// titles like «بارفو الكلاب» (no definite article) via VetAIClient.search
// and found nothing. v4 therefore grounds against the site's own index
// directly (data/rag-lexical.json, fetched once, same-origin):
// - distinctive tokens only (species/question words stoplisted), each
//   tried with and without the definite article «ال»;
// - a source counts when a token variant appears in the entry title or
//   keywords; atlas disease entries (kind=disease) rank first; external
//   (http) entries are skipped;
// - the fetched page must yield sections, and the match is verified
//   against the entry title, the page <title>, or the section text;
// - no verified source -> explicit «لا توجد معلومة موثّقة» reply with
//   NO model call; grounded -> the rag-api provider (whose Worker
//   ignores context) is circuit-broken for the duration of the call so
//   the supervisor routes to its context-using Pollinations providers.
// Retrieval verified in Node against the live index + live pages:
// parvo -> diseases/canine-parvovirus-enteritis.html (قيء، إسهال مدمى،
// خمول، جفاف، حمى); rabies -> diseases/rabies-2.html (تغيّر سلوك وهياج،
// شلل تصاعدي، فرط إلعاب، عسر بلع); equine syphilis -> no source (refusal).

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

  var STOP = ['الكلاب', 'الكلب', 'القطط', 'القط', 'الخيول', 'الحصان', 'الأبقار', 'الأغنام', 'الماعز',
    'الدواجن', 'الأرانب', 'الجمال', 'الحيوان', 'الحيوانات', 'أعراض', 'اعراض', 'علاج', 'أسباب', 'اسباب',
    'الوقاية', 'التشخيص', 'مرض', 'المرض', 'الجرو', 'الجراء', 'الهريرة', 'الصغير', 'الصغار', 'يصيب', 'عند', 'لدى', 'في', 'ما', 'هي', 'هو',
    // v5 (2026-12-11): instruction-blob words must never count as topic
    // tokens — «الحالات» alone matched 44 entries and outranked rabies.
    'مساعد', 'بيطري', 'تعليمي', 'باللغة', 'العربية', 'موقع', 'الدكتور', 'محجوبي', 'عبدالناصر',
    'بإيجاز', 'ووضوح', 'جرعات', 'علاجية', 'محددة', 'وانصح', 'بزيارة', 'الطبيب', 'الحالات',
    'الخطيرة', 'الطارئة', 'السؤال', 'أجب', 'اشرح', 'باختصار', 'كيف', 'متى', 'لماذا', 'هل'];
  function variants(t) {
    var v = [t];
    if (t.indexOf('ال') === 0 && t.length > 4) v.push(t.slice(2));
    return v;
  }
  var SYN = { 'أطعم': 'تطعيم', 'اطعم': 'تطعيم', 'ألقح': 'لقاح', 'القح': 'لقاح' };
  function distinctiveTokens(q) {
    return String(q).replace(/[\u064B-\u0652]/g, '').split(/[\s،؟?.,!؛:]+/)
      .map(function (t) { return SYN[t] || t; })
      .filter(function (t) {
        return t.length >= 4 && STOP.indexOf(t) === -1;
      });
  }
  function anyVariantIn(text, toks) {
    text = text || '';
    return toks.some(function (t) {
      return variants(t).some(function (v) { return text.indexOf(v) !== -1; });
    });
  }

  var indexPromise = null;
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch('data/rag-lexical.json').then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      }).then(function (d) {
        return (d && Array.isArray(d.entries)) ? d.entries : [];
      }).catch(function () { return []; });
    }
    return indexPromise;
  }

  function groundQuestion(q) {
    var toks = distinctiveTokens(q);
    if (!toks.length) return Promise.resolve('');
    return loadIndex().then(function (entries) {
      if (!entries.length) return '';
      var cands = entries.filter(function (e) {
        if (!e || !e.url || e.url.indexOf('http') === 0) return false;
        if (anyVariantIn(e.title, toks)) return true;
        var kw = Array.isArray(e.keywords) ? e.keywords.join(' ') : '';
        return anyVariantIn(kw, toks);
      });
      if (!cands.length) return '';
      // v5: score by match quality (title hit >> keyword hit), disease
      // bonus; try the best few candidates until one verifies, instead
      // of betting everything on index order.
      function score(e) {
        var sc = (e.kind === 'disease') ? 2 : 0;
        toks.forEach(function (t) {
          if (anyVariantIn(e.title, [t])) sc += 10;
          else if (anyVariantIn((e.keywords || []).join(' '), [t])) sc += 3;
        });
        return sc;
      }
      cands.sort(function (a, b) { return score(b) - score(a); });
      var queue = cands.slice(0, 4);
      function tryNext(i) {
        if (i >= queue.length) return Promise.resolve('');
        var top = queue[i];
        return fetch(top.url).then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          return r.text();
        }).then(function (html) {
          var secs = extractSections(html);
          if (!secs.length) return tryNext(i + 1);
          var body = secs.join('\n');
          var tm = html.match(/<title>([^<]*)<\/title>/);
          var pageTitle = tm ? tm[1] : '';
          var verified = anyVariantIn(top.title, toks) || anyVariantIn(pageTitle, toks) || anyVariantIn(body, toks);
          if (!verified) return tryNext(i + 1);
          return 'المصدر الموثّق: ' + (top.title || top.url) + ' (' + top.url + ')\n' + body;
        }).catch(function () { return tryNext(i + 1); });
      }
      return tryNext(0);
    }).catch(function () { return ''; });
  }

  var GROUND_RULE = 'قاعدة ملزمة: أجب فقط من "المحتوى الموثّق" أدناه، واذكر المصدر. ' +
    'إن لم يغطِّ المحتوى السؤال فقل صراحة: "لا توجد معلومة موثّقة عن هذا في موقع VetAI" ' +
    'واقترح مراجعة الطبيب البيطري، ولا تضف أي عرض أو علاج أو رقم من عندك. ' +
    'لا تذكر أعراضًا أو علاجات غير واردة في المحتوى الموثّق.';

  var NO_SOURCE_REPLY = 'لا توجد معلومة موثّقة عن هذا السؤال في محتوى موقع VetAI ' +
    '(الأطلس والمقالات). أنصح بمراجعة الطبيب البيطري مباشرة، ' +
    'ويمكنك البحث في أقسام الموقع عن الموضوع.';

  function ragProvider() {
    try {
      var s = window.VetAI_supervisor;
      return (s && typeof s.providers === 'function') ? s.providers('rag-api') : null;
    } catch (e) { return null; }
  }

  var _managedAsk = window.VetAI_ask;
  window.VetAI_ask = function (question, history, context) {
    history = history || [];
    if (context) return _managedAsk(question, history, context); // already grounded
    return groundQuestion(question).then(function (grounded) {
      if (!grounded) return NO_SOURCE_REPLY;
      var ctx = GROUND_RULE + '\n\nالمحتوى الموثّق:\n' + grounded;
      var p = ragProvider();
      var prevState = null, prevOpenedAt = 0, timer = null;
      if (p) {
        prevState = p.state; prevOpenedAt = p.openedAt || 0;
        p.state = 'open'; p.openedAt = Date.now(); p.probeInFlight = true;
        timer = setInterval(function () { p.openedAt = Date.now(); }, 10000);
      }
      function restore() {
        if (timer) { clearInterval(timer); timer = null; }
        if (p && prevState !== null) { p.state = prevState; p.openedAt = prevOpenedAt; p.probeInFlight = false; }
      }
      // v5 never-stop guarantee: if every provider fails, or the model
      // refuses despite a verified source, answer with the documented
      // content itself (sourced, verbatim) instead of dead-ending.
      var docAnswer = grounded.replace(/^المصدر الموثّق: /, 'من موسوعة VetAI — ') +
        '\n\n(محتوى تعليمي موثّق من الموقع، ولا يغني عن فحص الطبيب البيطري.)';
      return _managedAsk(question, history, ctx).then(function (ans) {
        restore();
        var a = String(ans || '').trim();
        if (!a || a.indexOf('لا توجد معلومة موثّقة') !== -1) return docAnswer;
        return ans;
      }, function (err) {
        restore();
        return docAnswer;
      });
    });
  };
  window.__vetaiGrounding = { groundQuestion: groundQuestion, extractSections: extractSections, version: 5, layer: 'supervisor' };
})();
