// The pages of the menu of every Monday: a dish opens its recipe, the page of a country shows the week of the day,
// and the adverts are asked of Google only when the reader comes near them (as on the cover).
(function () {
  function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // the Monday of a day; from Saturday, the one to come: that is when the shopping is done
  function monday() { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 2); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return key(d); }

  function adverts() {
    var place = document.querySelector('.ad');
    if (!place || !('IntersectionObserver' in window)) return;
    var near = new IntersectionObserver(function (seen) {
      if (!seen.some(function (e) { return e.isIntersecting; })) return;
      near.disconnect();
      var queue = (window.adsbygoogle = window.adsbygoogle || []);
      queue.requestNonPersonalizedAds = 1;
      var s = document.createElement('script');
      s.async = true; s.crossOrigin = 'anonymous';
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9209190883906296';
      document.head.appendChild(s);
      try { queue.push({}); } catch (err) { /* a place Google does not fill stays hidden */ }
    }, { rootMargin: '700px 0px' });
    near.observe(place);
  }

  // among the other weeks: not the one on the page, and those gone by at the end
  function tidy(shown) {
    var ul = document.querySelector('.others .more'), now = monday();
    if (!ul) return;
    [].slice.call(ul.children).forEach(function (li) {
      li.hidden = li.dataset.of === shown;
      if (li.dataset.of < now) ul.appendChild(li);
    });
  }

  document.addEventListener('click', function (ev) {
    var dish = ev.target.closest('.dish');
    if (dish) {
      var rec = document.getElementById(dish.getAttribute('aria-controls')), open = !rec.classList.contains('open');
      [].forEach.call(dish.closest('.day').querySelectorAll('.dish'), function (d) {
        d.setAttribute('aria-expanded', 'false'); document.getElementById(d.getAttribute('aria-controls')).classList.remove('open');
      });
      rec.classList.toggle('open', open); dish.setAttribute('aria-expanded', String(open));
    }
    if (ev.target.closest('.print')) window.print();
  });

  var main = document.querySelector('main'), weeks = (main.dataset.weeks || '').split(' ').filter(Boolean);
  function ready() { tidy(document.querySelector('main').dataset.week); adverts(); }
  if (!weeks.length) return ready();
  var now = monday(), want = now < weeks[0] ? weeks[0] : weeks.indexOf(now) !== -1 ? now : weeks[weeks.length - 1];
  if (want === main.dataset.week) return ready();
  fetch(want + '/').then(function (r) { if (!r.ok) throw r.status; return r.text(); }).then(function (html) {
    var other = new DOMParser().parseFromString(html, 'text/html').querySelector('main');
    // every other week stays on the list of this page, which is the longer one
    other.querySelector('.others .more').innerHTML = main.querySelector('.others .more').innerHTML;
    main.replaceWith(document.adoptNode(other));
  }).catch(function () { /* without network, the week the page came with */ }).then(ready);
})();
