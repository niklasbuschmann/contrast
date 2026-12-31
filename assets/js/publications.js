(function () {
  var pubs = {};
  JSON.parse(document.getElementById('pub-data').textContent).forEach(function (p) { pubs[p.id] = p; });

  var words = JSON.parse(document.getElementById('pub-words').textContent);

  // ---- Filters
  var form = document.querySelector('.filters');
  var items = Array.from(document.querySelectorAll('.pub'));
  var count = document.getElementById('count');
  function plain(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  var text = new Map(items.map(function (li) {
    var parts = ['.pub-title', '.pub-authors', '.pub-venue'].map(function (c) { return li.querySelector(c).textContent; });
    return [li, plain(parts.join(' ').replace(/\s+/g, ' '))];
  }));

  function apply() {
    var query = plain(form.q.value).split(/\s+/).filter(Boolean);
    var shown = 0;
    items.forEach(function (li) {
      var ok = (!form.type.value || li.dataset.type === form.type.value) &&
               (!form.year.value || li.dataset.year === form.year.value) &&
               query.every(function (w) { return text.get(li).includes(w); });
      li.hidden = !ok;
      if (ok) shown++;
    });
    document.querySelectorAll('.year').forEach(function (s) { s.hidden = !s.querySelector('.pub:not([hidden])'); });
    count.textContent = shown === items.length ? items.length + ' ' + words.publications
      : shown ? shown + ' ' + words.of + ' ' + items.length + ' ' + words.publications
      : words.none;
  }
  form.addEventListener('input', apply);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.hidden = false;
  apply(); // browsers may restore earlier filter values on reload

  // ---- Citations
  function cite(p) {
    var a = p.authors, who = a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ', & ' + a[a.length - 1];
    var where = p.type === 'journal'
      ? p.venue + (p.volume ? ', ' + p.volume : '') + (p.number ? '(' + p.number + ')' : '')
      : 'In ' + p.venue;
    if (p.pages) where += p.type === 'journal' ? ', ' + p.pages : ' (pp. ' + p.pages + ')';
    if (p.article) where += ', ' + p.article;
    return who + ' (' + p.year + '). ' + p.title + (/[?!.]$/.test(p.title) ? ' ' : '. ') + where + '.' +
      (p.publisher ? ' ' + p.publisher + '.' : '') + (p.doi ? ' https://doi.org/' + p.doi : '');
  }
  function bibtex(p) {
    var j = p.type === 'journal';
    var f = [
      ['author', p.authors.join(' and ')], ['title', '{' + p.title + '}'],
      [j ? 'journal' : 'booktitle', p.venue], ['series', p.series], ['volume', p.volume], ['number', p.number],
      ['pages', (p.pages || p.article || '').replace('–', '--')], ['year', p.year], ['publisher', p.publisher],
      ['issn', p.issn], ['isbn', p.isbn], ['note', p.note], ['doi', p.doi]
    ].filter(function (x) { return x[1]; });
    return '@' + (j ? 'article' : 'inproceedings') + '{' + p.id + ',\n' + f.map(function (x) {
      return '  ' + x[0] + ' = {' + (x[0] === 'doi' ? x[1] : String(x[1]).replace(/&/g, '\\&')) + '}';
    }).join(',\n') + '\n}';
  }

  var box = document.getElementById('cite-box'), out = document.getElementById('cite-text'),
      title = document.getElementById('cite-title'), copy = document.getElementById('cite-copy');
  document.querySelectorAll('.pub-actions').forEach(function (el) {
    el.hidden = false;
    el.addEventListener('click', function (e) {
      var act = e.target.dataset.act;
      if (!act) return;
      var p = pubs[el.closest('.pub').id];
      title.textContent = act === 'cite' ? words.cite_title : 'BibTeX';
      out.textContent = act === 'cite' ? cite(p) : bibtex(p);
      copy.textContent = words.copy;
      box.showModal();
    });
  });
  copy.addEventListener('click', function () {
    function byHand() { getSelection().selectAllChildren(out); copy.textContent = words.by_hand; }
    if (!navigator.clipboard) return byHand();
    navigator.clipboard.writeText(out.textContent).then(function () { copy.textContent = words.copied; }, byHand);
  });
  document.getElementById('cite-close').addEventListener('click', function () { box.close(); });
})();
