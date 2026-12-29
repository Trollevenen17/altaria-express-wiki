// El billete de arriba, los metros que quedan hasta cada tramo, el índice, la calculadora de viajes y los botones de copiar.
(() => {
	const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
	const idioma = document.documentElement.lang, numero = n => n.toLocaleString(idioma === 'es' ? 'es-ES' : 'en-US', { useGrouping: 'always' });
	const billete = $('.billete'), aqui = $('.aqui'), quedan = $('.quedan'), indice = $('#indice');
	const tramos = $$('main > .tramo').map(e => ({ e, nombre: $('h2', e).textContent })), METRO = 12;
	let y0 = -1;

	function mira() {
		const y = scrollY, fin = document.documentElement.scrollHeight - innerHeight;
		if (y === y0) return;
		y0 = y;
		let ahora = null;
		for (const t of tramos) if (t.e.offsetTop <= y + innerHeight * .35) ahora = t;
		const abajo = fin - y < 4;
		aqui.textContent = abajo ? billete.dataset.final : ahora ? ahora.nombre : billete.dataset.portada;
		quedan.textContent = abajo ? '' : `${numero(Math.round((fin - y) / METRO))} m`;
		billete.style.setProperty('--hecho', `${Math.min(100, y / Math.max(1, fin) * 100)}%`);
		for (const a of $$('.destinos a')) {
			const t = document.getElementById(a.dataset.tramo), lejos = Math.round((t.offsetTop - y) / METRO);
			$('.metros', a).textContent = `${numero(Math.abs(lejos))} m`;
			$('.abajo', a).style.rotate = lejos < 0 ? '0deg' : '180deg';
			if (ahora && t === ahora.e) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
		}
	}
	let pedido = 0;
	const pide = () => { pedido ||= requestAnimationFrame(() => { pedido = 0; mira(); }); };
	addEventListener('scroll', pide, { passive: true });
	new ResizeObserver(() => { y0 = -1; pide(); }).observe(document.body);
	mira();

	billete.addEventListener('click', () => indice.showModal());
	indice.addEventListener('click', e => { if (e.target === indice || e.target.closest('a')) indice.close(); });

	// La misma cuenta que hace el mod con los ajustes de fábrica
	const cursor = $('#distancia'), salida = $('.calculo output');
	const cuenta = () => {
		const m = +cursor.value, lejos = m > 700, s = Math.round((lejos ? 2 * 230 / 24 + 2.5 : m / 24) + 5);
		salida.textContent = (lejos ? salida.dataset.lejos : salida.dataset.cerca).replace('{m}', numero(m)).replace('{s}', s);
	};
	cursor.addEventListener('input', cuenta);
	cuenta();

	for (const b of $$('.copia')) {
		const antes = b.textContent;
		b.addEventListener('click', async () => {
			try { await navigator.clipboard.writeText(b.dataset.copia); } catch { return getSelection().selectAllChildren(b.previousElementSibling); }
			b.textContent = b.dataset.hecho;
			b.classList.add('hecho');
			setTimeout(() => { b.textContent = antes; b.classList.remove('hecho'); }, 1800);
		});
	}
})();
