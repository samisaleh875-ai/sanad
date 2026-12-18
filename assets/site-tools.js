(function () {
    var C_KEY = 'sanad_color', B_KEY = 'sanad_bg', F_KEY = 'sanad_font', H_KEY = 'sanad_hc';
    var root = document.documentElement;
    var page = root.getAttribute('data-page') || 'kit';

    var COLORS = [
        { id: 'auto', name: 'افتراضي', hex: null },
        { id: 'gold', name: 'ذهبي', hex: '#c9a227' },
        { id: 'green', name: 'أخضر', hex: '#1f7a5c' },
        { id: 'blue', name: 'أزرق', hex: '#1f5fa8' },
        { id: 'purple', name: 'بنفسجي', hex: '#6b3fa0' },
        { id: 'red', name: 'أحمر', hex: '#b02a37' },
        { id: 'teal', name: 'تركواز', hex: '#0f766e' },
        { id: 'orange', name: 'برتقالي', hex: '#b45309' }
    ];
    var BGS = [
        { id: 'auto', name: 'الافتراضي' },
        { id: 'light', name: 'فاتح' },
        { id: 'sand', name: 'رملي' },
        { id: 'dark', name: 'داكن' }
    ];
    var PAGE_BG = {
        kit: { auto: '#ffffff', light: '#ffffff', sand: '#f6efe6', dark: '#151110' },
        home: { auto: '#0a0714', light: '#fbf8f3', sand: '#2a2118', dark: '#000000' }
    };

    function read(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
    function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

    function hex2rgb(h) {
        h = h.replace('#', '');
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    function rgb2hex(r) {
        return '#' + r.map(function (v) { var s = Math.round(Math.max(0, Math.min(255, v))).toString(16); return s.length === 1 ? '0' + s : s; }).join('');
    }
    function lum(h) {
        var c = hex2rgb(h).map(function (v) {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    }
    function contrast(a, b) {
        var l1 = lum(a), l2 = lum(b);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }
    function mix(h, target, amount) {
        var a = hex2rgb(h), b = hex2rgb(target);
        return rgb2hex([a[0] + (b[0] - a[0]) * amount, a[1] + (b[1] - a[1]) * amount, a[2] + (b[2] - a[2]) * amount]);
    }
    function rgba(h, alpha) {
        var c = hex2rgb(h);
        return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha + ')';
    }
    // أغمق أو أفتح لحد ما النص يبان على الخلفية
    function textSafe(h, bg) {
        if (contrast(h, bg) >= 4.5) return h;
        var toward = lum(bg) > 0.5 ? '#000000' : '#ffffff';
        var out = h;
        for (var i = 1; i <= 12; i++) {
            out = mix(h, toward, i * 0.08);
            if (contrast(out, bg) >= 4.5) return out;
        }
        return toward;
    }
    function inkFor(h) {
        return contrast(h, '#ffffff') >= contrast(h, '#14100f') ? '#ffffff' : '#14100f';
    }

    function bgId() {
        var v = read(B_KEY, 'auto');
        for (var i = 0; i < BGS.length; i++) if (BGS[i].id === v) return v;
        return 'auto';
    }
    function colorId() {
        var v = read(C_KEY, 'auto');
        for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === v) return v;
        return 'auto';
    }
    function fontN() {
        var n = parseInt(read(F_KEY, '0'), 10);
        return (isNaN(n) || n < 0) ? 0 : Math.min(4, n);
    }
    function hc() { return read(H_KEY, '0') === '1'; }

    function applyBg(id) {
        if (id === 'auto') root.removeAttribute('data-bg');
        else root.setAttribute('data-bg', id);
        save(B_KEY, id);
        applyColor(colorId());
    }
    function applyFont(n) {
        if (n === 0) root.removeAttribute('data-font');
        else root.setAttribute('data-font', String(n));
        save(F_KEY, String(n));
    }
    function applyHc(on) {
        if (on) root.setAttribute('data-hc', '1'); else root.removeAttribute('data-hc');
        save(H_KEY, on ? '1' : '0');
    }
    function applyColor(id) {
        var entry = COLORS[0];
        for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) entry = COLORS[i];
        save(C_KEY, entry.id);
        if (!entry.hex) {
            root.removeAttribute('data-color');
            ['--accent', '--accent-strong', '--accent-ink', '--accent-text', '--accent-soft', '--hdr-tint'].forEach(function (p) {
                root.style.removeProperty(p);
            });
            try { localStorage.removeItem('sanad_accent'); } catch (e) { }
            return;
        }
        var bg = PAGE_BG[page][bgId()] || PAGE_BG[page].auto;
        var props = {
            '--accent': entry.hex,
            '--accent-strong': mix(entry.hex, '#ffffff', 0.22),
            '--accent-ink': inkFor(entry.hex),
            '--accent-text': textSafe(entry.hex, bg),
            '--accent-soft': rgba(entry.hex, 0.34),
            '--hdr-tint': rgba(entry.hex, 0.16)
        };
        root.setAttribute('data-color', entry.id);
        for (var k in props) root.style.setProperty(k, props[k]);
        save('sanad_accent', JSON.stringify(props));
    }

    applyBg(bgId());
    applyFont(fontN());
    applyHc(hc());
    applyColor(colorId());

    function build() {
        var tools = document.createElement('div');
        tools.className = 'st-tools';
        tools.setAttribute('dir', 'rtl');

        var colorBtn = document.createElement('button');
        colorBtn.type = 'button';
        colorBtn.innerHTML = '<i class="st-dot"></i><span>اللون</span>';
        colorBtn.setAttribute('aria-label', 'تغيير لون الموقع');

        var aBtn = document.createElement('button');
        aBtn.type = 'button';
        aBtn.className = 'st-a';
        aBtn.textContent = 'أ';
        aBtn.setAttribute('aria-label', 'حجم الخط والتباين');

        var pop = document.createElement('div');
        pop.className = 'st-pop';
        pop.hidden = true;
        pop.setAttribute('role', 'dialog');

        tools.appendChild(colorBtn);
        tools.appendChild(aBtn);
        document.body.appendChild(tools);
        document.body.appendChild(pop);

        function close() { pop.hidden = true; }

        function renderColor() {
            var active = colorId(), bg = bgId();
            var html = '<h4>لون الموقع</h4><div class="st-swatches">';
            COLORS.forEach(function (c) {
                var style = c.hex ? 'background:' + c.hex + ';color:' + inkFor(c.hex) : 'background:#eee;color:#333';
                html += '<button type="button" class="st-sw' + (c.id === active ? ' is-on' : '') + '" data-color="' + c.id + '" style="' + style + '" title="' + c.name + '">' + (c.id === active ? '✓' : '') + '</button>';
            });
            html += '</div><p class="st-legend">' + (COLORS.filter(function (c) { return c.id === active; })[0] || COLORS[0]).name + '</p>';
            html += '<h4>شكل الخلفية</h4>';
            BGS.forEach(function (b) {
                html += '<button type="button" data-bg="' + b.id + '" aria-pressed="' + (b.id === bg) + '">' + b.name + '</button>';
            });
            pop.innerHTML = html;
            Array.prototype.forEach.call(pop.querySelectorAll('button[data-color]'), function (b) {
                b.addEventListener('click', function () { applyColor(b.getAttribute('data-color')); renderColor(); });
            });
            Array.prototype.forEach.call(pop.querySelectorAll('button[data-bg]'), function (b) {
                b.addEventListener('click', function () { applyBg(b.getAttribute('data-bg')); renderColor(); });
            });
        }

        function renderFont() {
            var n = fontN(), h = hc();
            pop.innerHTML = '<h4>حجم الخط</h4>' +
                '<div class="st-row">' +
                '<button type="button" data-step="-1">أ−</button>' +
                '<button type="button" data-step="1">أ+</button>' +
                '</div>' +
                '<button type="button" data-reset="1">رجوع للحجم العادي</button>' +
                '<button type="button" data-hc="1" aria-pressed="' + h + '">تباين عالي: ' + (h ? 'شغال' : 'متوقف') + '</button>' +
                '<button type="button" data-close="1">قفل</button>';
            Array.prototype.forEach.call(pop.querySelectorAll('button[data-step]'), function (b) {
                b.addEventListener('click', function () {
                    applyFont(Math.max(0, Math.min(4, fontN() + parseInt(b.getAttribute('data-step'), 10))));
                    renderFont();
                });
            });
            pop.querySelector('button[data-reset]').addEventListener('click', function () { applyFont(0); renderFont(); });
            pop.querySelector('button[data-hc]').addEventListener('click', function () { applyHc(!hc()); renderFont(); });
            pop.querySelector('button[data-close]').addEventListener('click', close);
        }

        colorBtn.addEventListener('click', function () {
            if (!pop.hidden && pop.dataset.mode === 'color') { close(); return; }
            pop.dataset.mode = 'color';
            renderColor();
            pop.hidden = false;
        });
        aBtn.addEventListener('click', function () {
            if (!pop.hidden && pop.dataset.mode === 'font') { close(); return; }
            pop.dataset.mode = 'font';
            renderFont();
            pop.hidden = false;
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
        document.addEventListener('click', function (e) {
            if (pop.hidden) return;
            if (pop.contains(e.target) || tools.contains(e.target)) return;
            close();
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
})();
