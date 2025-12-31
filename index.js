/* =========================================
   PHẦN 1: FIREWORK BACKGROUND (Pháo hoa nền)
   ========================================= */
class FireworkParticle {
    constructor(context, width, height, total) {
        this.context = context;
        this.width = width;
        this.height = height;
        this.total = total;
        this.done = 0;
        this.x = 0; this.xTo = 0; this.y = 0; this.yTo = 0;
        this.ease = 20; this.size = 300; this.hue = 0;
        this.particles = [];
        this.reset();
    }
    between(min, max) { return Math.random() * (max - min + 1) + min; }
    complete() { return this.done >= this.total; }
    reset() {
        this.particles = [];
        this.x = this.between(100, this.width - 100);
        this.xTo = this.between(this.x + 100, this.x - 100);
        this.y = this.height + 10;
        this.yTo = this.height / 2 - this.between(0, 200);
        this.ease = this.between(12, 20);
        this.hue = this.between(100, 360);
        this.done = 0;
    }
    explode() {
        this.particles = [];
        this.context.clearRect(0, 0, this.width, this.height);
        for (let i = 0; i < this.total; i++) {
            this.particles.push({
                x: this.x, y: this.y,
                xTo: this.between(this.x - this.size, this.x + this.size),
                yTo: this.between(this.y - this.size, this.y + this.size),
                size: this.between(1, 3), ease: this.between(8, 28),
                hue: this.between(this.hue - 100, this.hue), alpha: 1
            });
        }
    }
    update(width, height) {
        this.width = width || this.width;
        this.height = height || this.height;
        this.x += (this.xTo - this.x) / this.ease;
        this.y += (this.yTo - this.y) / this.ease;
    }
    drawBomb() {
        this.context.beginPath();
        this.context.arc(this.x, this.y, 2, 0, 2 * Math.PI, false);
        this.context.fillStyle = `hsl(${this.hue}, 100%, 60%)`;
        this.context.fill();
    }
    drawParticles() {
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            if (p.alpha >= 0) {
                this.context.beginPath();
                this.context.arc(p.x, p.y, p.size, 0, 2 * Math.PI, false);
                this.context.fillStyle = `hsla(${p.hue}, 100%, 60%, ${p.alpha})`;
                this.context.fill();
                p.x += (p.xTo - p.x) / p.ease;
                p.y += (p.yTo - p.y) / p.ease;
                p.alpha -= 0.014;
                continue;
            }
            this.particles.splice(i, 1);
            this.done += 1;
        }
    }
    draw() {
        if (this.complete()) return;
        if (this.y > this.yTo + 20) this.drawBomb();
        else if (!this.particles.length) this.explode();
        else this.drawParticles();
    }
}

// Chạy hiệu ứng pháo hoa nền
(function () {
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = [];
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.id = 'firework-canvas';
    document.body.appendChild(canvas);

    const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    };
    window.addEventListener('resize', resize);
    resize();

    const create = () => {
        if (particles.length > 2) return;
        particles.push(new FireworkParticle(context, width, height, 100));
        setTimeout(create, 600);
    };

    const loop = () => {
        requestAnimationFrame(loop);
        context.globalCompositeOperation = 'destination-out';
        context.fillStyle = 'rgba(0,0,0,0.1)';
        context.fillRect(0, 0, width, height);
        context.globalCompositeOperation = 'lighter';
        for (let p of particles) {
            if (p.complete()) p.reset();
            p.update(width, height);
            p.draw();
        }
    };
    create();
    loop();
})();


/* =========================================
   PHẦN 2: SHAPE SHIFTER CORE (Giữ nguyên logic vẽ)
   ========================================= */
var S = {
    init: function () {
        S.Drawing.init('.canvas');
        document.body.classList.add('body--ready');
        S.UI.simulate(); // Gọi hàm bắt đầu
        S.Drawing.loop(function () { S.Shape.render(); });
    }
};

S.Drawing = (function () {
    var canvas, context, renderFn;
    var requestFrame = window.requestAnimationFrame || function (callback) { window.setTimeout(callback, 1000 / 60); };
    return {
        init: function (el) {
            canvas = document.querySelector(el);
            context = canvas.getContext('2d');
            this.adjustCanvas();
            window.addEventListener('resize', function () { S.Drawing.adjustCanvas(); });
        },
        loop: function (fn) {
            renderFn = !renderFn ? fn : renderFn;
            this.clearFrame();
            renderFn();
            requestFrame.call(window, this.loop.bind(this));
        },
        adjustCanvas: function () {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        },
        clearFrame: function () {
            context.clearRect(0, 0, canvas.width, canvas.height);
        },
        getArea: function () {
            return { w: canvas.width, h: canvas.height };
        },
        drawCircle: function (p, c) {
            context.fillStyle = c.render();
            context.beginPath();
            context.arc(p.x, p.y, p.z, 0, 2 * Math.PI, true);
            context.closePath();
            context.fill();
        }
    };
})();

S.Point = function (args) { this.x = args.x; this.y = args.y; this.z = args.z; this.a = args.a; this.h = args.h; };
S.Color = function (r, g, b, a) { this.r = r; this.g = g; this.b = b; this.a = a; };
S.Color.prototype = { render: function () { return 'rgba(' + this.r + ',' + this.g + ',' + this.b + ',' + this.a + ')'; } };

S.Dot = function (x, y) {
    this.p = new S.Point({ x: x, y: y, z: 5, a: 1, h: 0 });
    this.e = 0.07;
    this.s = true;
    this.c = new S.Color(255, 255, 255, this.p.a);
    this.t = this.clone();
    this.q = [];
};
S.Dot.prototype = {
    clone: function () { return new S.Point({ x: this.x, y: this.y, z: this.z, a: this.a, h: this.h }); },
    _draw: function () { this.c.a = this.p.a; S.Drawing.drawCircle(this.p, this.c); },
    _moveTowards: function (n) {
        var details = this.distanceTo(n, true);
        var dx = details[0], dy = details[1], d = details[2], e = this.e * d;
        if (this.p.h === -1) { this.p.x = n.x; this.p.y = n.y; return true; }
        if (d > 1) { this.p.x -= (dx / d) * e; this.p.y -= (dy / d) * e; } else { if (this.p.h > 0) this.p.h--; else return true; }
        return false;
    },
    _update: function () {
        if (this._moveTowards(this.t)) {
            var p = this.q.shift();
            if (p) { this.t.x = p.x || this.p.x; this.t.y = p.y || this.p.y; this.t.z = p.z || this.p.z; this.t.a = p.a || this.p.a; this.p.h = p.h || 0; }
            else { if (this.s) { this.p.x -= Math.sin(Math.random() * 3.142); this.p.y -= Math.sin(Math.random() * 3.142); } else { this.move(new S.Point({ x: this.p.x + (Math.random() * 50) - 25, y: this.p.y + (Math.random() * 50) - 25 })); } }
        }
        let d = this.p.a - this.t.a; this.p.a = Math.max(0.1, this.p.a - d * 0.05);
        d = this.p.z - this.t.z; this.p.z = Math.max(1, this.p.z - d * 0.05);
    },
    distanceTo: function (n, details) {
        var dx = this.p.x - n.x, dy = this.p.y - n.y, d = Math.sqrt(dx * dx + dy * dy);
        return details ? [dx, dy, d] : d;
    },
    move: function (p, avoidStatic) {
        if (!avoidStatic || (avoidStatic && this.distanceTo(p) > 1)) this.q.push(p);
    },
    render: function () { this._update(); this._draw(); }
};

S.ShapeBuilder = (function () {
    var gap = 13, shapeCanvas = document.createElement('canvas'), shapeContext = shapeCanvas.getContext('2d'), fontSize = 500, fontFamily = 'Avenir, Helvetica Neue, Helvetica, Arial, sans-serif';
    function fit() {
        shapeCanvas.width = Math.floor(window.innerWidth / gap) * gap;
        shapeCanvas.height = Math.floor(window.innerHeight / gap) * gap;
        shapeContext.fillStyle = 'red';
        shapeContext.textBaseline = 'middle';
        shapeContext.textAlign = 'center';
    }
    function processCanvas() {
        var pixels = shapeContext.getImageData(0, 0, shapeCanvas.width, shapeCanvas.height).data;
        var dots = [], x = 0, y = 0, fx = shapeCanvas.width, fy = shapeCanvas.height, w = 0, h = 0;
        for (var p = 0; p < pixels.length; p += (4 * gap)) {
            if (pixels[p + 3] > 0) {
                dots.push(new S.Point({ x: x, y: y }));
                w = x > w ? x : w; h = y > h ? y : h; fx = x < fx ? x : fx; fy = y < fy ? y : fy;
            }
            x += gap;
            if (x >= shapeCanvas.width) { x = 0; y += gap; p += gap * 4 * shapeCanvas.width; }
        }
        return { dots: dots, w: w + fx, h: h + fy };
    }
    function setFontSize(s) { shapeContext.font = 'bold ' + s + 'px ' + fontFamily; }
    function isNumber(n) { return !isNaN(parseFloat(n)) && isFinite(n); }
    fit(); window.addEventListener('resize', fit);
    return {
        circle: function (d) {
            var r = Math.max(0, d) / 2;
            shapeContext.clearRect(0, 0, shapeCanvas.width, shapeCanvas.height);
            shapeContext.beginPath();
            shapeContext.arc(r * gap, r * gap, r * gap, 0, 2 * Math.PI, false);
            shapeContext.fill();
            shapeContext.closePath();
            return processCanvas();
        },
        letter: function (l) {
            setFontSize(fontSize);
            var s = Math.min(fontSize, (shapeCanvas.width / shapeContext.measureText(l).width) * 0.8 * fontSize, (shapeCanvas.height / fontSize) * (isNumber(l) ? 1 : 0.45) * fontSize);
            setFontSize(s);
            shapeContext.clearRect(0, 0, shapeCanvas.width, shapeCanvas.height);
            shapeContext.fillText(l, shapeCanvas.width / 2, shapeCanvas.height / 2);
            return processCanvas();
        },
        rectangle: function (w, h) {
            var dots = [], width = gap * w, height = gap * h;
            for (var y = 0; y < height; y += gap) { for (var x = 0; x < width; x += gap) { dots.push(new S.Point({ x: x, y: y })); } }
            return { dots: dots, w: width, h: height };
        }
    };
})();

S.Shape = (function () {
    var dots = [], width = 0, height = 0, cx = 0, cy = 0;
    function compensate() { var a = S.Drawing.getArea(); cx = a.w / 2 - width / 2; cy = a.h / 2 - height / 2; }
    return {
        switchShape: function (n, fast) {
            var a = S.Drawing.getArea(); width = n.w; height = n.h; compensate();
            if (n.dots.length > dots.length) {
                var size = n.dots.length - dots.length;
                for (var d = 1; d <= size; d++) dots.push(new S.Dot(a.w / 2, a.h / 2));
            }
            var d = 0, i = 0;
            while (n.dots.length > 0) {
                i = Math.floor(Math.random() * n.dots.length);
                dots[d].e = fast ? 0.25 : (dots[d].s ? 0.14 : 0.11);
                dots[d].s = true;
                dots[d].move(new S.Point({ x: n.dots[i].x + cx, y: n.dots[i].y + cy, a: 1, z: 5, h: 0 }));
                n.dots = n.dots.slice(0, i).concat(n.dots.slice(i + 1));
                d++;
            }
            for (var i = d; i < dots.length; i++) {
                if (dots[i].s) { dots[i].move(new S.Point({ x: Math.random() * 20 + cx, y: Math.random() * 20 + cy, a: 0.3, z: 2 })); dots[i].s = false; dots[i].e = 0.04; dots[i].move(new S.Point({ x: Math.random() * a.w, y: Math.random() * a.h, a: 0.3, z: 2 })); }
            }
        },
        render: function () { for (var d = 0; d < dots.length; d++) dots[d].render(); }
    };
})();


/* =========================================
   PHẦN 3: LOGIC UI ĐIỀU KHIỂN (ĐÃ FIX)
   ========================================= */
S.UI = (function () {
    var sequence = [];
    var cmd = '#';

    // CẤU HÌNH CHUỖI CHỮ (KHÔNG CÓ COUNTDOWN Ở ĐÂY)
    var TEXT_SEQUENCE = 'HAPPY|NEW YEAR|2026|CHÚC|NĂM MỚI|VẠN SỰ NHƯ Ý|TỈ SỰ NHƯ MƠ|❤|2026';

    function parseActions(str) { return (str || '').split('|').map(s => s.trim()).filter(Boolean); }
    function getValue(value) { return value && value.split(' ')[1]; }
    function getAction(value) {
        value = value && value.split(' ')[0];
        return value && value[0] === cmd && value.substring(1);
    }

    // --- HÀM 1: ĐẾM NGƯỢC (3, 2, 1) ---
    function runCountdown(callback) {
        let count = 3;

        // Hiện số 3 ngay lập tức
        S.Shape.switchShape(S.ShapeBuilder.letter(count), true);

        let timer = setInterval(() => {
            count--; // Giảm xuống 2, rồi 1

            if (count > 0) {
                S.Shape.switchShape(S.ShapeBuilder.letter(count), true);
            } else {
                // Khi count = 0, DỪNG LẠI và chạy chữ
                clearInterval(timer);
                callback();
            }
        }, 1200); // Tốc độ đếm (1.2 giây mỗi số)
    }

    // --- HÀM 2: CHẠY CHỮ ---
    function runTextSequence() {
        if (sequence.length === 0) {
            // HẾT CHỮ -> GỌI HIỆU ỨNG FINALE
            startFinale();
            return;
        }

        var current = sequence.shift();
        var action = getAction(current);
        var v = getValue(current);
        var delay = 2000; // Thời gian hiển thị mỗi chữ

        switch (action) {
            case 'rectangle':
                v = v && v.split('x');
                v = (v && v.length === 2) ? v : [30, 15];
                S.Shape.switchShape(S.ShapeBuilder.rectangle(Math.min(30, parseInt(v[0])), Math.min(30, parseInt(v[1]))));
                break;
            case 'circle':
                v = parseInt(v) || 30;
                S.Shape.switchShape(S.ShapeBuilder.circle(Math.min(v, 30)));
                break;
            case 'time':
                var t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                S.Shape.switchShape(S.ShapeBuilder.letter(t));
                break;
            default:
                // Vẽ chữ
                S.Shape.switchShape(S.ShapeBuilder.letter(current));
        }

        // Đệ quy chạy chữ tiếp theo
        setTimeout(runTextSequence, delay);
    }

    function start() {
        sequence = parseActions(TEXT_SEQUENCE);
        // Bước 1: Chạy đếm ngược
        runCountdown(function () {
            // Bước 2: Sau khi đếm xong thì chạy chữ
            runTextSequence();
        });
    }

    return {
        simulate: function () { start(); }
    };
})();


/* =========================================
   PHẦN 4: HIỆU ỨNG FINALE (HOA RƠI + RUNG LẮC)
   ========================================= */
function startFinale() {
    // 1. Rung lắc màn hình
    document.querySelector('.canvas').classList.add('shake-element');

    // 2. Tạo mưa hoa đào
    const canvas = document.createElement('canvas');
    canvas.id = 'petals-canvas';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    const petals = [];

    // Tạo 150 cánh hoa
    for (let i = 0; i < 150; i++) {
        petals.push({
            x: Math.random() * width,
            y: Math.random() * height - height,
            vx: Math.random() * 2 - 1,
            vy: Math.random() * 2 + 1,
            size: Math.random() * 5 + 5,
            color: Math.random() > 0.5 ? '#FFC0CB' : '#FF69B4',
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 2 - 1
        });
    }

    function animatePetals() {
        ctx.clearRect(0, 0, width, height);
        for (let p of petals) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation * Math.PI / 180);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size / 2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            p.x += p.vx; p.y += p.vy; p.rotation += p.rotationSpeed;
            if (p.y > height) { p.y = -10; p.x = Math.random() * width; }
        }
        requestAnimationFrame(animatePetals);
    }
    animatePetals();
}

/* =========================================
   PHẦN 5: KHỞI TẠO NÚT BẤM (ĐÃ FIX)
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const overlay = document.getElementById('overlay');
    const audio = document.getElementById('bgm');

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            // Phát nhạc
            if (audio) {
                audio.volume = 0.6;
                audio.play().catch(e => console.log("Lỗi nhạc:", e));
            }

            // Ẩn overlay
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.display = 'none';
                // Bắt đầu chạy hiệu ứng
                S.init();
            }, 1000);
        });
    }
});