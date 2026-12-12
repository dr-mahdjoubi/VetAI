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

  var cachedItems = null;
  function ensure() {
    if (cachedItems && !document.getElementById('rc-box')) render(cachedItems);
  }
  function load() {
    fetch('json/research.json', { credentials: 'same-origin', cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var items = Array.isArray(d) ? d : (d.items || d.research || []);
        items = items.filter(function (it) { return it && it.title_ar && it.summary_ar; });
        if (items.length) {
          cachedItems = items;
          render(items);
          /* بعض سكربتات الصفحة تعيد بناء القسم بعد التحميل فتمحو القائمة؛
             نعيد إدراجها عند الحاجة دون تكرار */
          setInterval(ensure, 1500);
          document.addEventListener('click', function () { setTimeout(ensure, 400); }, true);
        }
      })
      .catch(function () { /* القسم القائم يبقى كما هو عند أي فشل */ });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load);
  } else {
    load();
  }
})();
