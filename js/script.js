/* Суд в цифрах»: счёт за 1.2 с, + линия */
(function () {
    'use strict';

    var DURATION = 1200;   /* время */
    var THRESHOLD = 0.5;   /* когда 50% карточки в поле зрения */

    /* быстрый старт, мягкое торможение */
    function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
    }

    /* целое число с разделителем */
    function fmt(n) {
        return Math.max(0, Math.floor(n)).toLocaleString('ru-RU');
    }

    function animate(el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        if (isNaN(target) || target < 0) { return; }   /* проверка битой разметки */

        var line = el.parentElement.querySelector('.line');
        var start = null;

        function step(ts) {
            if (!start) { start = ts; }
            var raw = (ts - start) / DURATION;          /* без ограничения */
            var t = Math.min(raw, 1);                   /* жёсткий потолок */
            var p = easeOutQuart(t);                   

            el.textContent = fmt(target * p);           /* только целые, с пробелом */
            if (line) { line.style.transform = 'scaleX(' + p + ')'; }  /* линия синхронно */

            if (t < 1) {
                requestAnimationFrame(step);            /* след кадр */
            } else {
                el.textContent = fmt(target);           /* финальное значение */
                if (line) { line.style.transform = 'scaleX(1)'; }
                /* статика */
            }
        }

        requestAnimationFrame(step);
    }

    /* запускаем при входе в поле зрения, сбрасываем при выходе*/
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                var num = entry.target;
                num.textContent = '0';                          /* сброс к 0 */
                var line = num.parentElement.querySelector('.line');
                if (line) { line.style.transform = 'scaleX(0)'; }   /* линия пустая */
                animate(num);                                   /* счёт заново */
            }
        });
    }, { threshold: THRESHOLD });

    document.querySelectorAll('.number').forEach(function (el) {
        io.observe(el);          /* следим за числом */
    });
})();