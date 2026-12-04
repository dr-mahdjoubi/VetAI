/* ===== ألعاب إضافية (gx4): طابِق المصطلح، صيّاد الأعراض، ميزان العلف، سباق الوقاية =====
   ملف مستقل: يُلحق 4 بطاقات لعب داخل #view-fun .gameGrid عند تحميله.
   لا يعتمد على أي ملف خارجي، وكل معرّفاته تبدأ بـ gx4 ومفاتيح تخزينه بـ gx4_ . */
(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function sh(a) {
    return a.map(function (x) { return [Math.random(), x]; })
      .sort(function (p, q) { return p[0] - q[0]; })
      .map(function (x) { return x[1]; });
  }
  function best(k) { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }
  function setBest(k, v) {
    try { if (v > best(k)) localStorage.setItem(k, String(v)); } catch (e) {}
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function optBtn(text, fn) {
    var b = el('button', 'fx-opt', text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function mkTimer(bar, secs, onEnd) {
    var t0 = Date.now();
    var iv = setInterval(function () {
      var left = secs - (Date.now() - t0) / 1000;
      if (bar) bar.style.width = Math.max(0, left / secs * 100) + '%';
      if (left <= 0) { clearInterval(iv); if (onEnd) onEnd(); }
    }, 100);
    if (bar) bar.style.width = '100%';
    return {
      stop: function () { clearInterval(iv); },
      left: function () { return Math.max(0, secs - (Date.now() - t0) / 1000); }
    };
  }
  /* يبني هيكل بطاقة لعبة مطابقًا لنمط الموقع ويعيد مراجع عناصرها */
  function buildCard(grid, icon, title, desc, ids, idleText, goText, noteText) {
    var card = el('div', 'card game mg');
    var inner = el('div');
    inner.appendChild(el('div', 'icon', icon));
    inner.appendChild(el('h3', null, title));
    inner.appendChild(el('p', 'muted', desc));
    var stage = el('div', 'mg-stage');
    var box = el('div', 'fx-case', idleText);
    box.id = ids.box;
    stage.appendChild(box);
    var bar = null;
    if (ids.bar) {
      var tw = el('div', 'mg-timer');
      bar = el('i');
      bar.id = ids.bar;
      tw.appendChild(bar);
      stage.appendChild(tw);
    }
    inner.appendChild(stage);
    var opts = el('div', 'mg-opts' + (ids.oneCol ? ' gx4-opts1' : ''));
    opts.id = ids.opts;
    inner.appendChild(opts);
    var feed = el('div', 'fx-feed');
    feed.id = ids.feed;
    feed.setAttribute('aria-live', 'polite');
    inner.appendChild(feed);
    var barRow = el('div', 'mg-bar');
    var go = el('button', 'btn primary', goText);
    go.type = 'button';
    go.id = ids.go;
    barRow.appendChild(go);
    inner.appendChild(barRow);
    if (noteText) inner.appendChild(el('p', 'muted fx-note', noteText));
    card.appendChild(inner);
    var score = el('div', 'score', 'أفضل نتيجة: 0');
    score.id = ids.score;
    card.appendChild(score);
    grid.appendChild(card);
    return { box: box, bar: bar, opts: opts, feed: feed, go: go, score: score };
  }
  var NOTE = 'لعبة تعليمية عامة، ولا تغني أبدًا عن فحص الطبيب البيطري وتشخيصه وعلاجه.';

  /* ---------- 1) طابِق المصطلح ---------- */
  function gameTerms(grid) {
    var ui = buildCard(grid, '📖', 'طابِق المصطلح',
      'يظهر مصطلح بيطري بالعربية: اختر معناه الصحيح من أربعة — عشر جولات، وكل سلسلة إجابات صحيحة متتالية تمنحك مكافأة.',
      { box: 'gx4tmCase', bar: 'gx4tmBar', opts: 'gx4tmOpts', feed: 'gx4tmFeed', go: 'gx4tmGo', score: 'gx4tmScore' },
      'اضغط «ابدأ المطابقة» لعرض أول مصطلح من عشرة.', 'ابدأ المطابقة', NOTE);
    var TERMS = [
      ['التهاب الضرع', 'التهاب الغدة اللبنية (الضرع)، وغالبًا ما يكون بسبب عدوى بكتيرية'],
      ['الاجترار', 'إعادة مضغ الطعام المهضوم جزئيًا عند المجترات مثل البقر والأغنام'],
      ['الشبق', 'فترة القبول الجنسي عند الأنثى واستعدادها للتلقيح'],
      ['فترة الجفاف', 'فترة توقف حلب البقرة قبل ولادتها التالية لإراحة الضرع وتجديده'],
      ['التحصين', 'إعطاء لقاح لتحفيز مناعة الحيوان والوقاية من مرض معدٍ'],
      ['الأجسام المضادة', 'بروتينات ينتجها الجهاز المناعي لمقاومة مسببات المرض'],
      ['الولادة المتعسرة', 'صعوبة خروج الجنين أثناء الولادة أو تعذّره بما يستدعي التدخل'],
      ['الكرش', 'أكبر حجرات معدة المجترات، وتحدث فيه عملية التخمر الميكروبي للعلف'],
      ['الحجر البيطري', 'عزل الحيوانات المريضة أو المشتبه بإصابتها لمنع انتشار العدوى'],
      ['تعقيم الحيوان جراحيًا', 'إجراء جراحي يمنع الحيوان من التكاثر نهائيًا'],
      ['الفحص السريري', 'فحص الطبيب للحيوان بالملاحظة والجس والسماعة لتقييم حالته وتشخيصها'],
      ['المرض المشترك', 'مرض يمكن أن ينتقل بين الحيوان والإنسان'],
      ['المضاد الحيوي', 'مادة تقضي على البكتيريا أو تثبط نموها، وتُستخدم لعلاج العدوى البكتيرية'],
      ['الطفيليات الخارجية', 'كائنات تعيش على جلد الحيوان أو فرائه مثل القراد والقمل والبراغيث']
    ];
    var queue = [], idx = 0, score = 0, streak = 0, lock = false, tm = null;
    function showScore() {
      ui.score.textContent = 'النقاط: ' + score + ' · أفضل نتيجة: ' + Math.max(best('gx4_tm_best'), score);
    }
    function endRun() {
      if (tm) tm.stop();
      setBest('gx4_tm_best', score);
      var g = score >= 120 ? '🏆 خبير مصطلحات بيطرية!' : score >= 90 ? '👏 حصيلة لغوية ممتازة' : score >= 50 ? '👍 بداية طيبة — واصل القراءة' : '📚 راجع المصطلحات وحاول مجددًا';
      ui.box.textContent = 'انتهت الجولات العشر! نتيجتك: ' + score + ' نقطة — ' + g;
      ui.opts.textContent = '';
      ui.feed.textContent = 'أفضل نتيجة محفوظة: ' + best('gx4_tm_best');
      ui.go.textContent = 'العب مجددًا';
      showScore();
    }
    function next() {
      if (idx >= queue.length) return endRun();
      lock = false;
      var cur = queue[idx];
      ui.box.textContent = 'المصطلح ' + (idx + 1) + '/' + queue.length + ': «' + cur[0] + '» — ما معناه الصحيح؟';
      ui.feed.textContent = streak >= 2 ? '🔥 سلسلتك الحالية: ' + streak + ' إجابات صحيحة متتالية' : '';
      var others = sh(TERMS.filter(function (t) { return t !== cur; })).slice(0, 3);
      var choices = sh([cur].concat(others));
      ui.opts.textContent = '';
      choices.forEach(function (t) {
        ui.opts.appendChild(optBtn(t[1], function (ev) { pick(t === cur, ev.currentTarget); }));
      });
      if (tm) tm.stop();
      tm = mkTimer(ui.bar, 20, function () {
        if (lock) return;
        lock = true; streak = 0;
        ui.feed.textContent = '⏰ انتهى الوقت! المعنى الصحيح: ' + cur[1];
        idx++; showScore(); setTimeout(next, 1600);
      });
      showScore();
    }
    function pick(ok, btn) {
      if (lock) return;
      lock = true;
      if (tm) tm.stop();
      var cur = queue[idx];
      Array.prototype.forEach.call(ui.opts.children, function (b) { b.disabled = true; });
      if (ok) {
        streak++; score += 10;
        btn.classList.add('fx-right');
        if (streak % 3 === 0) { score += 5; ui.feed.textContent = '🔥 سلسلة ' + streak + '! إجابة صحيحة +10 ومكافأة سلسلة +5.'; }
        else ui.feed.textContent = '✅ صحيح! +10 — «' + cur[0] + '»: ' + cur[1];
      } else {
        streak = 0;
        btn.classList.add('fx-wrong');
        ui.feed.textContent = '❌ المعنى الصحيح لـ«' + cur[0] + '»: ' + cur[1];
      }
      idx++; showScore(); setTimeout(next, 1700);
    }
    ui.go.addEventListener('click', function () {
      queue = sh(TERMS.slice()).slice(0, 10);
      idx = 0; score = 0; streak = 0;
      ui.go.textContent = 'إعادة اللعب';
      next();
    });
    showScore();
  }

  /* ---------- 2) صيّاد الأعراض ---------- */
  function gameSymptoms(grid) {
    var ui = buildCard(grid, '🔎', 'صيّاد الأعراض',
      'حالة ومرض مسمّى وأربع علامات: ثلاث منها تنتمي للمرض فعلًا — انقر العلامة الدخيلة التي لا تنتمي إليه. ثماني جولات.',
      { box: 'gx4syCase', opts: 'gx4syOpts', feed: 'gx4syFeed', go: 'gx4syGo', score: 'gx4syScore' },
      'اضغط «ابدأ الصيد» لعرض أول حالة من ثماني حالات.', 'ابدأ الصيد', NOTE);
    var CASES = [
      { d: 'داء الكلب (السعار) عند كلب', s: ['تغيّر مفاجئ في السلوك وعدوانية غير معتادة', 'سيلان لعاب غزير وصعوبة في البلع', 'هياج عند سماع صوت الماء أو رؤيته'], odd: 'بقعة دائرية ساقطة الشعر عليها قشور على الرأس', why: 'البقع الدائرية القشرية علامة فطريات جلدية غالبًا، وليست من علامات السعار العصبية.' },
      { d: 'التهاب الضرع عند بقرة حلوب', s: ['ضرع ساخن ومتورم ومؤلم عند اللمس', 'حليب متكتل أو مائي متغير القوام', 'حمّى وقلة شهية وانخفاض إنتاج الحليب'], odd: 'سعال جاف متكرر منذ أسبوعين دون أي تغيّر في الضرع', why: 'السعال المزمن علامة تنفسية، بينما التهاب الضرع يصيب الغدة اللبنية والحليب مباشرة.' },
      { d: 'المغص عند حصان', s: ['تدحرج على الأرض وقلق واضح', 'النظر إلى الخاصرة ورفس البطن', 'تعرّق وقلة الروث وتوقف الأكل'], odd: 'ضرع متورم وحليب متكتل متغير', why: 'تغيّر الضرع والحليب يخص إناث الإنتاج اللبني، وليس من علامات مغص الخيول الهضمي.' },
      { d: 'التهاب الأمعاء الفيروسي (البارفو) عند جرو', s: ['قيء متكرر', 'إسهال مدمى ذو رائحة قوية', 'حمّى وخمول وفقدان شهية'], odd: 'إفرازات أذن ذات رائحة مع هزّ الرأس وحكّ الأذن', why: 'علامات الأذن تخص التهاب الأذن، بينما البارفو مرض هضمي يصيب الأمعاء أساسًا.' }
    ];
    CASES.push(
      { d: 'زكام القطط الفيروسي عند قطة صغيرة', s: ['عطاس متكرر', 'إفرازات من الأنف والعينين', 'قرح في الفم وسيلان لعاب'], odd: 'بطن منتفخ بسرعة كالطبل مع تقيؤ لا يخرج معه شيء', why: 'الانتفاخ الطبلي مع تقيؤ غير مُنتج علامة التواء معدة عند الكلاب الكبيرة، لا زكام القطط.' },
      { d: 'الحمّى القلاعية عند بقرة', s: ['حمّى وقلة أكل', 'فقاعات وقرح في الفم وعلى الأقدام', 'سيلان لعاب وعرج'], odd: 'خرخرة مستمرة وزيادة نشاط ولعب', why: 'الخرخرة واللعب سلوك قطط سليمة، وليس له علاقة بالحمّى القلاعية عند الأبقار.' },
      { d: 'ركود الجهاز الهضمي عند أرنب', s: ['توقف عن الأكل', 'قلة الفضلات أو توقفها وصغر حجمها', 'خمول وانكماش في زاوية القفص'], odd: 'زيادة كبيرة في الأكل ونشاط مفرط وقفز مستمر', why: 'الأرنب المصاب بالركود الهضمي يتوقف عن الأكل ويخمل، لا يزيد نشاطه وشهيته.' },
      { d: 'انسداد مجرى البول عند قط ذكر', s: ['محاولات تبوّل متكررة دون خروج بول', 'مواء ألم عند صندوق الرمل', 'مثانة ممتلئة صلبة عند الجس وخمول'], odd: 'حكة جلدية وبقعة دائرية ساقطة الشعر', why: 'البقع الجلدية الحاكّة مشكلة جلدية، بينما الانسداد البولي حالة بولية طارئة مهددة للحياة.' },
      { d: 'تسمم الشوكولاتة عند كلب', s: ['اضطراب وفرط حركة غير معتاد', 'قيء وإسهال', 'تسارع ضربات القلب وارتعاش'], odd: 'نوم عميق هادئ وشهية ممتازة طوال اليوم', why: 'سمّية الشوكولاتة تُهيّج القلب والأعصاب فتسبب الهياج والتسارع، لا النوم الهادئ.' },
      { d: 'الجرب عند كلب', s: ['حكة شديدة مستمرة', 'تساقط شعر وقشور على الأذنين والمرفقين', 'خدوش وسماكة في الجلد المصاب'], odd: 'تقيؤ متكرر لا يخرج معه شيء وبطن منتفخ كالطبل', why: 'الانتفاخ مع تقيؤ غير مُنتج علامة التواء المعدة الطارئ عند الكلاب، لا الجرب الجلدي.' }
    );
    var queue = [], idx = 0, score = 0, streak = 0, lock = false;
    function showScore() {
      ui.score.textContent = 'النقاط: ' + score + ' · أفضل نتيجة: ' + Math.max(best('gx4_sy_best'), score);
    }
    function endRun() {
      setBest('gx4_sy_best', score);
      var g = score >= 80 ? '🏆 عين سريرية ثاقبة!' : score >= 60 ? '👏 صيّاد أعراض ماهر' : score >= 30 ? '👍 بداية طيبة — واصل التدريب' : '📚 راجع علامات الأمراض وحاول مجددًا';
      ui.box.textContent = 'انتهت الجولات الثماني! نتيجتك: ' + score + ' نقطة — ' + g;
      ui.opts.textContent = '';
      ui.feed.textContent = 'أفضل نتيجة محفوظة: ' + best('gx4_sy_best');
      ui.go.textContent = 'العب مجددًا';
      showScore();
    }
    function next() {
      if (idx >= queue.length) return endRun();
      lock = false;
      var cur = queue[idx];
      ui.box.textContent = 'الحالة ' + (idx + 1) + '/' + queue.length + ' — المرض: ' + cur.d + '. أي علامة لا تنتمي إليه؟';
      ui.feed.textContent = '';
      var choices = sh(cur.s.concat([cur.odd]));
      ui.opts.textContent = '';
      choices.forEach(function (s) {
        ui.opts.appendChild(optBtn(s, function (ev) { pick(s === cur.odd, cur, ev.currentTarget); }));
      });
      showScore();
    }
    function pick(ok, cur, btn) {
      if (lock) return;
      lock = true;
      Array.prototype.forEach.call(ui.opts.children, function (b) { b.disabled = true; });
      if (ok) {
        streak++; score += 10;
        btn.classList.add('fx-right');
        if (streak % 3 === 0) { score += 5; ui.feed.textContent = '🔥 سلسلة ' + streak + '! صيد صحيح +10 ومكافأة +5. ' + cur.why; }
        else ui.feed.textContent = '✅ صيد صحيح! +10 — ' + cur.why;
      } else {
        streak = 0;
        btn.classList.add('fx-wrong');
        ui.feed.textContent = '❌ هذه العلامة تنتمي للمرض فعلًا. الدخيلة هي: «' + cur.odd + '». ' + cur.why;
      }
      idx++; showScore(); setTimeout(next, 1900);
    }
    ui.go.addEventListener('click', function () {
      queue = sh(CASES.slice()).slice(0, 8);
      idx = 0; score = 0; streak = 0;
      ui.go.textContent = 'إعادة اللعب';
      next();
    });
    showScore();
  }

  /* ---------- 3) ميزان العلف ---------- */
  function gameRation(grid) {
    var ui = buildCard(grid, '⚖️', 'ميزان العلف',
      'حيوان ومرحلة من حياته: اختر خطة التغذية اليومية الصحيحة من ثلاث خطط — وصف نوعي فقط، وتفسير مع كل إجابة. ثماني جولات.',
      { box: 'gx4raCase', opts: 'gx4raOpts', feed: 'gx4raFeed', go: 'gx4raGo', score: 'gx4raScore', oneCol: true },
      'اضغط «ابدأ الموازنة» لعرض أول حيوان من ثمانية.', 'ابدأ الموازنة', NOTE);
    var CASES = [
      { a: '🐄 بقرة حلوب في ذروة إنتاج الحليب', ok: 'سيلاج أو علف أخضر جيد أساسًا، مع علف مركز متوازن يدعم إنتاجها، وماء نظيف متاح دائمًا وملح معدني', bad: ['تبن جاف فقط دون أي علف مركز أو ماء كافٍ', 'علف مركز فقط دون أي ألياف خشنة إطلاقًا'], why: 'البقرة عالية الإنتاج تحتاج أليافًا لعمل الكرش وطاقة وبروتينًا من المركز، والماء أساس إنتاج الحليب.' },
      { a: '🐄 عجل رضيع في أيامه الأولى', ok: 'اللبأ (السرسوب) أولًا وبسرعة بعد الولادة، ثم حليب أو بديل حليب، مع بدء تقديم علف بادئ وماء نظيف', bad: ['علف مركز خشن فقط دون أي حليب منذ اليوم الأول', 'ماء وعشب أخضر فقط دون حليب أو لبأ'], why: 'اللبأ يمنح العجل مناعته الأولى، وجهازه الهضمي في أيامه الأولى مهيأ للحليب لا للأعلاف الخشنة.' },
      { a: '🐎 فرس حامل في ثلث الحمل الأخير', ok: 'دريس جيد أساسًا مع علف مركز متوازن باعتدال، وماء نظيف دائم وملح معدني', bad: ['حشيش أخضر فقط دون أي دعم مركز رغم تقدم الحمل', 'كمية ضخمة من الحبوب تُقدَّم فجأة دفعة واحدة'], why: 'احتياجات الفرس ترتفع في أواخر الحمل، والتغيير المفاجئ الضخم في الحبوب يعرّضها للمغص والتهاب الحافر.' },
      { a: '🐈 قطة بالغة معقّمة تعيش داخل المنزل', ok: 'غذاء قطط كامل متوازن بكميات مضبوطة تناسب نشاطها القليل، مع ماء عذب متاح دائمًا', bad: ['حليب بقرة فقط طوال اليوم', 'بقايا طعام المنزل المملحة والمتبلة بحرية'], why: 'القطة المنزلية المعقّمة قليلة الحركة فتسمّن بسرعة؛ الغذاء الكامل المضبوط يحمي وزنها ومسالكها البولية.' }
    ];
    CASES.push(
      { a: '🐕 كلب رياضي في تدريب نشيط', ok: 'غذاء كامل متوازن غني بالطاقة والبروتين، مقسّمًا على وجبات، مع ماء عذب قبل الجهد وبعده', bad: ['وجبة واحدة ضخمة تُقدَّم قبل الجري مباشرة', 'خبز وماء فقط طوال فترة التدريب'], why: 'الكلب الرياضي يحتاج طاقة وبروتينًا أعلى، والأكل الضخم قبل الجهد مباشرة يثقله ويعرّض معدته للخطر.' },
      { a: '🐇 أرنب بالغ يُربّى في المنزل', ok: 'تبن أو حشيش مجفف متاح دائمًا أساسًا، مع خضار ورقية متنوعة وقليل من العلف المركز', bad: ['جزر فقط طوال اليوم دون أي تبن', 'حبوب وخبز فقط دون تبن أو خضار'], why: 'التبن الدائم يبقي أمعاء الأرنب متحركة وأسنانه مبردة؛ الجزر وحده سكري وفقير بالألياف.' },
      { a: '🐑 نعجة في أواخر الحمل بتوأم', ok: 'دريس جيد مع علف مركز متوازن يزداد تدريجيًا، وماء نظيف وملح معدني متاحان دائمًا', bad: ['مرعى فقير فقط دون أي دعم رغم حمل التوأم', 'إيقاف العلف عنها تمامًا قبل الولادة'], why: 'حمل التوأم يرفع احتياجات النعجة كثيرًا في أسابيعها الأخيرة، ونقص الطاقة حينها خطر عليها وعلى الحمل.' },
      { a: '🐔 دجاجة بيّاضة في ذروة الإنتاج', ok: 'علف بيّاض متوازن مع مصدر كالسيوم متاح مثل الصدف المطحون، وماء نظيف دائم', bad: ['حبوب ذرة صفراء فقط دون أي إضافات', 'بقايا خبز من المنزل فقط'], why: 'قشرة كل بيضة تحتاج كالسيوم؛ الذرة وحدها فقيرة بالكالسيوم والبروتين فيضعف الإنتاج والقشرة.' },
      { a: '🐶 جرو في طور النمو السريع', ok: 'غذاء جراء كامل متوازن مقسّمًا على وجبات صغيرة متعددة في اليوم، مع ماء عذب دائم', bad: ['حليب فقط حتى عمر سنة كاملة', 'طعام كلاب بالغة متاح بحرية طوال اليوم'], why: 'النمو السريع يحتاج غذاء جراء متوازن الكالسيوم والطاقة ووجبات متعددة تناسب معدته الصغيرة.' },
      { a: '🐐 خروف في مرحلة التسمين', ok: 'دريس أو ألياف خشنة أساسًا، مع علف مركز يزداد تدريجيًا يومًا بعد يوم، وماء نظيف دائم', bad: ['علف مركز فقط بكميات كبيرة منذ اليوم الأول دون ألياف', 'يوم كامل بماء فقط ثم علف حر في اليوم التالي'], why: 'زيادة المركز تدريجيًا مع ألياف كافية تحمي كرش الخروف من الحموضة والانتفاخ.' }
    );
    var queue = [], idx = 0, score = 0, streak = 0, lock = false;
    function showScore() {
      ui.score.textContent = 'النقاط: ' + score + ' · أفضل نتيجة: ' + Math.max(best('gx4_ra_best'), score);
    }
    function endRun() {
      setBest('gx4_ra_best', score);
      var g = score >= 80 ? '🏆 خبير تغذية حيوانية!' : score >= 60 ? '👏 ميزانك مضبوط' : score >= 30 ? '👍 بداية طيبة — واصل التعلم' : '📚 راجع أساسيات تغذية كل نوع وحاول مجددًا';
      ui.box.textContent = 'انتهت الجولات الثماني! نتيجتك: ' + score + ' نقطة — ' + g;
      ui.opts.textContent = '';
      ui.feed.textContent = 'أفضل نتيجة محفوظة: ' + best('gx4_ra_best');
      ui.go.textContent = 'العب مجددًا';
      showScore();
    }
    function next() {
      if (idx >= queue.length) return endRun();
      lock = false;
      var cur = queue[idx];
      ui.box.textContent = 'الحيوان ' + (idx + 1) + '/' + queue.length + ' — ' + cur.a + ': ما خطته الغذائية اليومية الصحيحة؟';
      ui.feed.textContent = '';
      var choices = sh([cur.ok].concat(cur.bad));
      ui.opts.textContent = '';
      choices.forEach(function (s) {
        ui.opts.appendChild(optBtn(s, function (ev) { pick(s === cur.ok, cur, ev.currentTarget); }));
      });
      showScore();
    }
    function pick(ok, cur, btn) {
      if (lock) return;
      lock = true;
      Array.prototype.forEach.call(ui.opts.children, function (b) { b.disabled = true; });
      if (ok) {
        streak++; score += 10;
        btn.classList.add('fx-right');
        if (streak % 3 === 0) { score += 5; ui.feed.textContent = '🔥 سلسلة ' + streak + '! خطة صحيحة +10 ومكافأة +5. ' + cur.why; }
        else ui.feed.textContent = '✅ خطة صحيحة! +10 — ' + cur.why;
      } else {
        streak = 0;
        btn.classList.add('fx-wrong');
        ui.feed.textContent = '❌ الخطة الصحيحة: «' + cur.ok + '». ' + cur.why;
      }
      idx++; showScore(); setTimeout(next, 2100);
    }
    ui.go.addEventListener('click', function () {
      queue = sh(CASES.slice()).slice(0, 8);
      idx = 0; score = 0; streak = 0;
      ui.go.textContent = 'إعادة اللعب';
      next();
    });
    showScore();
  }

  /* ---------- 4) سباق الوقاية — صح أم خطأ ---------- */
  function gamePrevention(grid) {
    var ui = buildCard(grid, '🛡️', 'سباق الوقاية — صح أم خطأ؟',
      'عبارات سريعة عن الوقاية والرعاية: قرّر إن كانت صحيحة أم خاطئة قبل نفاد 45 ثانية — الصحيحة +10، والخاطئة تسرق 3 ثوانٍ من وقتك.',
      { box: 'gx4prCase', bar: 'gx4prBar', opts: 'gx4prOpts', feed: 'gx4prFeed', go: 'gx4prGo', score: 'gx4prScore' },
      'اضغط «ابدأ السباق» وانطلق.', 'ابدأ السباق', NOTE);
    var BANK = [
      ['تلقيح الجراء والقطط الصغيرة وفق جدول الطبيب يحميها من أمراض فيروسية خطيرة.', 1],
      ['إزالة فضلات الحيوانات وغسل اليدين جيدًا بعد لمسها يقلل انتقال العدوى.', 1],
      ['عزل الحيوان الجديد عن بقية الحيوانات فترة للمراقبة قبل خلطه بها إجراء وقائي سليم.', 1],
      ['مكافحة الطفيليات الخارجية كالقراد تحمي الحيوان من أمراض ينقلها القراد.', 1],
      ['الماء النظيف العذب المتاح دائمًا جزء أساسي من الوقاية اليومية.', 1],
      ['زيارة الطبيب الدورية حتى دون ظهور أعراض تساعد على اكتشاف المشاكل مبكرًا.', 1],
      ['تنظيف أوعية الطعام والماء بانتظام يقلل نمو الجراثيم فيها.', 1],
      ['إبقاء القطة داخل المنزل يقلل تعرّضها لحوادث الطرق والعدوى من القطط الضالة.', 1],
      ['يكفي تلقيح الحيوان مرة واحدة في حياته، ولا حاجة أبدًا لأي جرعات معزّزة.', 0],
      ['الحيوان الذي يعيش داخل المنزل لا يحتاج أي وقاية من الطفيليات إطلاقًا مهما كانت حالته.', 0],
      ['رشّ الحيوان بمبيدات زراعية منزلية طريقة آمنة للتخلص من البراغيث.', 0],
      ['مشاركة أوعية الطعام بين حيوان مريض وآخر سليم لا تنقل العدوى أبدًا.', 0],
      ['إذا بدا الحيوان بصحة جيدة فلا داعي لتلقيحه ضد الأمراض المعدية.', 0],
      ['تقديم لحوم نيئة مجهولة المصدر للحيوانات آمن دائمًا ولا يحمل أي خطر عدوى.', 0],
      ['يمكن سحق القراد المنتزع من الحيوان بالأصابع العارية بأمان دون غسل اليدين بعدها.', 0],
      ['الحيوان الملقّح يمكن أن يخالط حيوانات مريضة بأمراض معدية دون أي قلق.', 0]
    ];
    var score = 0, correct = 0, asked = 0, streak = 0, playing = false;
    var deck = [], curQ = null, deadline = 0, iv = null;
    function showScore() {
      ui.score.textContent = 'النقاط: ' + score + ' · أفضل نتيجة: ' + Math.max(best('gx4_pr_best'), score);
    }
    function stopClock() { if (iv) { clearInterval(iv); iv = null; } }
    function endGame(reason) {
      playing = false; stopClock();
      setBest('gx4_pr_best', score);
      ui.box.textContent = '⏱️ ' + reason + ' أجبت عن ' + asked + ' عبارة، منها ' + correct + ' صحيحة — نتيجتك ' + score + ' نقطة.';
      ui.opts.textContent = '';
      ui.feed.textContent = 'أفضل نتيجة محفوظة: ' + best('gx4_pr_best');
      ui.go.textContent = 'العب مجددًا';
      showScore();
    }
    function nextQ() {
      if (!playing) return;
      if (!deck.length) deck = sh(BANK.slice());
      curQ = deck.pop(); asked++;
      ui.box.textContent = curQ[0];
      ui.opts.textContent = '';
      ui.opts.appendChild(optBtn('✓ صحيحة', function () { answer(1); }));
      ui.opts.appendChild(optBtn('✗ خاطئة', function () { answer(0); }));
    }
    function answer(v) {
      if (!playing || !curQ) return;
      if (v === curQ[1]) {
        correct++; streak++; score += 10;
        if (streak % 5 === 0) { score += 10; ui.feed.textContent = '🔥 سلسلة ' + streak + '! +10 مكافأة — واصل السباق!'; }
        else ui.feed.textContent = '✅ صحيح! +10';
      } else {
        streak = 0;
        deadline -= 3000;
        ui.feed.textContent = '❌ خطأ! العبارة ' + (curQ[1] ? 'صحيحة' : 'خاطئة') + ' — خسرت 3 ثوانٍ.';
        if (Date.now() >= deadline) return endGame('انتهى الوقت تمامًا.');
      }
      showScore(); nextQ();
    }
    ui.go.addEventListener('click', function () {
      score = 0; correct = 0; asked = 0; streak = 0;
      deck = sh(BANK.slice()); playing = true;
      deadline = Date.now() + 45000;
      stopClock();
      iv = setInterval(function () {
        var left = (deadline - Date.now()) / 1000;
        if (ui.bar) ui.bar.style.width = Math.max(0, left / 45 * 100) + '%';
        if (left <= 0) { stopClock(); if (playing) endGame('انتهت الخمس والأربعون ثانية!'); }
      }, 100);
      if (ui.bar) ui.bar.style.width = '100%';
      ui.feed.textContent = 'انطلق! كل إجابة صحيحة +10، والخاطئة −3 ثوانٍ.';
      ui.go.textContent = 'إعادة السباق';
      showScore(); nextQ();
    });
    showScore();
  }

  /* ---------- الإقلاع ---------- */
  function init() {
    var grid = $('#view-fun .gameGrid');
    if (!grid) return;
    if (!document.getElementById('gx4-style')) {
      var st = el('style');
      st.id = 'gx4-style';
      st.textContent = '.gx4-opts1{grid-template-columns:1fr}';
      document.head.appendChild(st);
    }
    gameTerms(grid);
    gameSymptoms(grid);
    gameRation(grid);
    gamePrevention(grid);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
