/**
 * NEURALIS MARKET ENGINE v2.0
 */

class NeuralisMarket {
    constructor() {
        this.products = [
            { id: 1, name: 'Neural Link v4', price: 1299, cat: 'neural', img: '🧠', desc: 'Miya bilan bevosita interfeys.' },
            { id: 2, name: 'Kvant Protsessori', price: 4500, cat: 'quantum', img: '⚛️', desc: 'Cheksiz hisoblash quvvati.' },
            { id: 3, name: 'Kiber-Ko\'z Optik', price: 850, cat: 'cyber', img: '👁️', desc: 'Termal va 100x yaqinlashtirish.' },
            { id: 4, name: 'Gaptik Kostyum', price: 2100, cat: 'cyber', img: '🧤', desc: 'To\'liq virtual sezgi hissi.' },
            { id: 5, name: 'Xotira Kristalli', price: 300, cat: 'neural', img: '💎', desc: '1000 TB qo\'shimcha neyron xotira.' },
            { id: 6, name: 'Vakuas Chiplari', price: 8900, cat: 'quantum', img: '🌌', desc: 'Fazoviy hisoblash moduli.' }
        ];
        this.cart = JSON.parse(localStorage.getItem('neural_cart')) || [];
        this.init();
    }

    init() {
        this.initLoader();
        this.initCanvas();
        this.initScroll();
        this.renderProducts(this.products);
        this.initEvents();
        this.updateCartUI();
    }

    initLoader() {
        const bar = document.getElementById('loader-bar');
        let p = 0;
        const interval = setInterval(() => {
            p += Math.random() * 20;
            if (p >= 100) {
                p = 100;
                clearInterval(interval);
                setTimeout(() => {
                    document.getElementById('loader').style.opacity = '0';
                    document.getElementById('loader').style.visibility = 'hidden';
                    this.revealElements();
                }, 600);
            }
            bar.style.width = p + '%';
        }, 100);
    }

    initCanvas() {
        const canvas = document.getElementById('particle-canvas');
        const ctx = canvas.getContext('2d');
        let parts = [];
        
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        for(let i=0; i<80; i++) {
            parts.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                s: Math.random() * 1.5
            });
        }

        const anim = () => {
            ctx.clearRect(0,0,canvas.width, canvas.height);
            ctx.fillStyle = 'rgba(0, 242, 255, 0.4)';
            parts.forEach(p => {
                p.x += p.vx; p.y += p.vy;
                if(p.x<0 || p.x>canvas.width) p.vx *= -1;
                if(p.y<0 || p.y>canvas.height) p.vy *= -1;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.s, 0, Math.PI*2);
                ctx.fill();
            });
            requestAnimationFrame(anim);
        };
        anim();
    }

    initEvents() {
        // Mouse Glow
        const glow = document.getElementById('mouse-glow');
        window.addEventListener('mousemove', (e) => {
            glow.style.opacity = '1';
            glow.style.left = e.clientX + 'px';
            glow.style.top = e.clientY + 'px';
        });

        // Cart Drawer
        const drawer = document.getElementById('cart-drawer');
        document.getElementById('cart-btn').addEventListener('click', () => drawer.style.transform = 'translateX(0)');
        document.getElementById('close-cart').addEventListener('click', () => drawer.style.transform = 'translateX(100%)');

        // Filter
        document.getElementById('filter-category').addEventListener('change', (e) => {
            const val = e.target.value;
            const filtered = val === 'all' ? this.products : this.products.filter(p => p.cat === val);
            this.renderProducts(filtered);
        });

        // Checkout
        document.getElementById('checkout-btn').addEventListener('click', () => {
            if(this.cart.length === 0) return;
            document.getElementById('checkout-btn').innerText = 'TRANZAKSIYA TEKSHIRILMOQDA...';
            setTimeout(() => {
                this.toast('To\'lov muvaffaqiyatli yakunlandi!');
                this.cart = [];
                this.save();
                this.updateCartUI();
                drawer.style.transform = 'translateX(100%)';
                document.getElementById('checkout-btn').innerText = 'TO\'LOVGA O\'TISH';
            }, 2500);
        });
    }

    renderProducts(items) {
        const grid = document.getElementById('product-grid');
        grid.innerHTML = items.map(p => `
            <div class="product-card group relative p-10 rounded-[32px] border border-white/5 backdrop-blur-sm transition-all duration-500 hover:-translate-y-3" data-tilt>
                <div class="text-7xl mb-8 group-hover:scale-110 transition-transform duration-500 origin-left">${p.img}</div>
                <div class="text-[10px] font-black text-primary tracking-[3px] uppercase mb-4 opacity-60">${p.cat}</div>
                <h3 class="text-2xl font-bold mb-3 tracking-tight">${p.name}</h3>
                <p class="text-white/40 text-sm mb-8 leading-relaxed font-medium">${p.desc}</p>
                <div class="flex justify-between items-center">
                    <span class="text-3xl font-black tracking-tighter">$${p.price}</span>
                    <button onclick="market.add(${p.id})" class="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-primary hover:text-black hover:border-primary transition-all font-bold text-xs active:scale-90">
                        QO'SHISH
                    </button>
                </div>
            </div>
        `).join('');
    }

    add(id) {
        const p = this.products.find(x => x.id === id);
        const exists = this.cart.find(x => x.id === id);
        if(exists) exists.qty++;
        else this.cart.push({...p, qty: 1});
        this.save();
        this.updateCartUI();
        this.toast(`${p.name} savatchaga qo'shildi`);
    }

    updateQty(id, delta) {
        const item = this.cart.find(x => x.id === id);
        if(item) {
            item.qty += delta;
            if(item.qty < 1) this.cart = this.cart.filter(x => x.id !== id);
            this.save();
            this.updateCartUI();
        }
    }

    save() {
        localStorage.setItem('neural_cart', JSON.stringify(this.cart));
    }

    updateCartUI() {
        const container = document.getElementById('cart-items');
        const count = document.getElementById('cart-count');
        const total = document.getElementById('cart-total');
        
        const totalQty = this.cart.reduce((a, b) => a + b.qty, 0);
        const totalPrice = this.cart.reduce((a, b) => a + (b.price * b.qty), 0);
        
        count.innerText = totalQty;
        count.style.transform = totalQty > 0 ? 'scale(1)' : 'scale(0)';
        total.innerText = `$${totalPrice.toLocaleString()}`;

        if(this.cart.length === 0) {
            container.innerHTML = '<div class="text-white/10 text-center py-20 font-black tracking-widest uppercase text-xs">Savatchangiz bo\'sh</div>';
            return;
        }

        container.innerHTML = this.cart.map(item => `
            <div class="flex items-center gap-6 group">
                <div class="text-4xl p-4 bg-white/5 rounded-2xl border border-white/5">${item.img}</div>
                <div class="flex-grow">
                    <h4 class="font-bold text-sm tracking-tight mb-1">${item.name}</h4>
                    <div class="text-primary font-black text-xs">$${item.price}</div>
                </div>
                <div class="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                    <button onclick="market.updateQty(${item.id}, -1)" class="opacity-40 hover:opacity-100">-</button>
                    <span class="text-xs font-bold w-4 text-center">${item.qty}</span>
                    <button onclick="market.updateQty(${item.id}, 1)" class="opacity-40 hover:opacity-100">+</button>
                </div>
            </div>
        `).join('');
    }

    toast(msg) {
        const t = document.getElementById('toast');
        t.innerText = msg;
        t.style.transform = 'translate(-50%, -40px)';
        t.style.opacity = '1';
        setTimeout(() => {
            t.style.transform = 'translate(-50%, 20px)';
            t.style.opacity = '0';
        }, 3000);
    }

    initScroll() {
        const obs = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if(e.isIntersecting) {
                    e.target.classList.add('visible');
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(0)';
                    if(e.target.classList.contains('stat-counter')) this.count(e.target);
                }
            });
        }, {threshold: 0.1});
        document.querySelectorAll('.reveal, .stat-counter').forEach(el => obs.observe(el));
        
        window.addEventListener('scroll', () => {
            const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
            document.getElementById('scroll-progress').style.width = pct + '%';
        });
    }

    count(el) {
        const target = parseFloat(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        let c = 0;
        const int = setInterval(() => {
            c += target / 40;
            if(c >= target) {
                el.innerText = target + suffix;
                clearInterval(int);
            } else el.innerText = Math.floor(c) + suffix;
        }, 30);
    }

    revealElements() {
        document.querySelectorAll('.reveal').forEach((el, i) => {
            setTimeout(() => {
                el.classList.add('visible');
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 150 * i);
        });
    }
}

const market = new NeuralisMarket();