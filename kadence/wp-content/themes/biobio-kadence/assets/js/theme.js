/* Biobio theme: product rail arrows and closing the departments menu. */
(function () {
	document.addEventListener('click', function (e) {
		var b = e.target.closest('[data-rail]');
		if (b) {
			var r = document.getElementById(b.getAttribute('data-rail'));
			if (r) { r.scrollBy({ left: (parseInt(b.getAttribute('data-dir'), 10) || 1) * r.clientWidth * 0.8, behavior: 'smooth' }); }
			return;
		}
		var open = document.querySelector('details.dept[open]');
		if (open && !open.contains(e.target)) { open.removeAttribute('open'); }
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') {
			var open = document.querySelector('details.dept[open]');
			if (open) { open.removeAttribute('open'); }
		}
	});
})();
/* Deal-alert slide-in: shows once a visitor has scrolled half a page (or after 30s), then stays away for 7 days. */
(function () {
	var box = document.getElementById('slidein');
	if (!box) { return; }
	var KEY = 'blc_slidein', week = 7 * 864e5, shown = false;
	function get() { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } }
	function set() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
	if (/[?&]blcnews=/.test(location.search)) { return; }
	if (Date.now() - get() < week) { return; }
	function show() {
		if (shown) { return; }
		shown = true; box.hidden = false;
		requestAnimationFrame(function () { box.classList.add('on'); });
		window.removeEventListener('scroll', onScroll);
	}
	function onScroll() {
		var h = document.documentElement;
		if ((h.scrollTop + h.clientHeight) / h.scrollHeight > 0.5) { show(); }
	}
	window.addEventListener('scroll', onScroll, { passive: true });
	setTimeout(show, 30000);
	box.querySelector('.x').addEventListener('click', function () { box.classList.remove('on'); set(); setTimeout(function () { box.hidden = true; }, 300); });
	box.addEventListener('submit', set);
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) { box.querySelector('.x').click(); } });
})();
/* Hero slider: fades to the next photo every 5 seconds; pauses on hover, focus or a hidden tab; swipe on phones. */
(function () {
	document.querySelectorAll('[data-hs]').forEach(function (box) {
		var slides = box.querySelectorAll('.hs-slide'), dots = box.querySelectorAll('.hs-dot'), i = 0, timer = null, paused = false;
		if (slides.length < 2) { return; }
		var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		function go(n) {
			slides[i].classList.remove('is-on'); slides[i].setAttribute('aria-hidden', 'true');
			if (dots[i]) { dots[i].classList.remove('is-on'); dots[i].removeAttribute('aria-current'); }
			i = (n + slides.length) % slides.length;
			var img = slides[i].querySelector('img'); if (img && img.loading === 'lazy') { img.loading = 'eager'; }
			slides[i].classList.add('is-on'); slides[i].removeAttribute('aria-hidden');
			if (dots[i]) { dots[i].classList.add('is-on'); dots[i].setAttribute('aria-current', 'true'); }
		}
		function start() { if (still) { return; } stop(); timer = setInterval(function () { if (!paused && !document.hidden) { go(i + 1); } }, 5000); }
		function stop() { if (timer) { clearInterval(timer); timer = null; } }
		dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); start(); }); });
		box.addEventListener('mouseenter', function () { paused = true; });
		box.addEventListener('mouseleave', function () { paused = false; });
		box.addEventListener('focusin', function () { paused = true; });
		box.addEventListener('focusout', function () { paused = false; });
		var x0 = null;
		box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
		box.addEventListener('touchend', function (e) { if (x0 === null) { return; } var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); start(); } x0 = null; });
		/* Preload the next photo so the first change is smooth. */
		setTimeout(function () { var im = slides[1].querySelector('img'); if (im) { im.loading = 'eager'; } }, 1500);
		start();
	});
})();
/* Dropdown menus: hover or keyboard on desktop; on phones the first tap opens the list, the second follows the link. */
(function () {
	var parents = document.querySelectorAll('nav.main .menu-item-has-children');
	if (!parents.length) { return; }
	var small = function () { return window.matchMedia('(max-width: 900px)').matches; };
	function closeAll(except) {
		parents.forEach(function (li) { if (li !== except) { li.classList.remove('open'); var a = li.querySelector('a'); if (a) { a.setAttribute('aria-expanded', 'false'); } } });
	}
	parents.forEach(function (li) {
		var a = li.querySelector('a');
		if (!a) { return; }
		a.setAttribute('aria-haspopup', 'true');
		a.setAttribute('aria-expanded', 'false');
		a.addEventListener('click', function (e) {
			if (!small() || li.classList.contains('open')) { return; }
			e.preventDefault();
			closeAll(li);
			var nav = li.closest('nav'), r = nav.getBoundingClientRect();
			li.style.setProperty('--subtop', Math.round(r.bottom + 6) + 'px');
			li.classList.add('open');
			a.setAttribute('aria-expanded', 'true');
		});
		li.addEventListener('focusin', function () { a.setAttribute('aria-expanded', 'true'); });
		li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) { a.setAttribute('aria-expanded', li.classList.contains('open') ? 'true' : 'false'); } });
	});
	document.addEventListener('click', function (e) { if (!e.target.closest('nav.main .menu-item-has-children')) { closeAll(); } });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); if (document.activeElement && document.activeElement.closest('nav.main ul.sub-menu')) { document.activeElement.closest('.menu-item-has-children').querySelector('a').focus(); } } });
	window.addEventListener('scroll', function () { if (small()) { closeAll(); } }, { passive: true });
})();
/* Kadence design: search button in the floating header, and arrows for the department carousel. */
(function () {
	var btn = document.querySelector('.ksrch-btn'), box = document.getElementById('ksrch');
	if (btn && box) {
		btn.addEventListener('click', function () {
			var open = box.hidden;
			box.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false');
			if (open) { var i = box.querySelector('input[type=search]'); if (i) { i.focus(); } }
		});
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
	}
	document.querySelectorAll('.bk-deptscroll').forEach(function (row) {
		var track = row.querySelector('.kt-row-column-wrap');
		if (!track) { return; }
		var nav = document.createElement('div'); nav.className = 'kscroll-nav';
		[['‹', -1, 'Previous departments'], ['›', 1, 'More departments']].forEach(function (b) {
			var x = document.createElement('button'); x.type = 'button'; x.textContent = b[0]; x.setAttribute('aria-label', b[2]);
			x.addEventListener('click', function () { track.scrollBy({ left: b[1] * Math.max(260, track.clientWidth * 0.8), behavior: 'smooth' }); });
			nav.appendChild(x);
		});
		row.appendChild(nav);
	});
})();
