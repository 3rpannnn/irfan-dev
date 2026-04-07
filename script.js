// --- 1. TAMBAHAN: ANIMASI AURORA MENGIKUTI KURSOR (HTML5 Canvas) ---
const canvas = document.getElementById('aurora-canvas');
const ctx = canvas.getContext('2d');
let body = document.body;

let width, height;
let mouse = { x: undefined, y: undefined };
let blobs = [];

// Menyesuaikan ukuran canvas dengan jendela browser
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Melacak posisi kursor mouse
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

// Struktur data untuk setiap "Blob" cahaya aurora
class Blob {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = 0.5 + Math.random() * 1;
        this.radius = 50 + Math.random() * 100;
        // Warna dasar aurora: Hijau, Biru, Violet
        const colors = [
            { r: 16, g: 185, b: 129 }, // Emerald Green
            { r: 14, g: 165, b: 233 }, // Sky Blue
            { r: 139, g: 92, b: 246 }  // Violet
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = 0; // Mulai dari transparan
        this.targetAlpha = 0.15 + Math.random() * 0.1; // Transparansi target
        this.fadingIn = true;
        this.age = 0;
        this.maxAge = 200 + Math.random() * 200; // Umur blob
    }

    update() {
        this.age++;
        
        // Logika Fade In dan Fade Out berdasarkan umur
        if (this.fadingIn) {
            this.alpha += 0.005;
            if (this.alpha >= this.targetAlpha) this.fadingIn = false;
        } else if (this.age > this.maxAge - 50) {
            this.alpha -= 0.005;
        }

        // Pergerakan perlahan blobs agar terlihat dinamis
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
        this.angle += (Math.random() - 0.5) * 0.1; // Sedikit belok acak
    }

    draw() {
        if (this.alpha <= 0) return;
        
        ctx.save();
        
        // Menyesuaikan blend mode berdasarkan tema (Gelap/Terang)
        // 'screen' membuat cahaya terlihat cerah di latar hitam,
        // 'multiply' atau 'source-over' lebih baik di latar putih.
        if (body.classList.contains('light-mode')) {
            ctx.globalCompositeOperation = 'source-over';
        } else {
            ctx.globalCompositeOperation = 'screen';
        }

        // Membuat gradien radial (lingkaran cahaya lembut)
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
        
        // Warna tengah terang, warna pinggir transparan
        gradient.addColorStop(0, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha})`);
        gradient.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Loop Animasi Utama
function animate() {
    ctx.clearRect(0, 0, width, height); // Bersihkan canvas setiap frame

    // Menambahkan blob baru di dekat kursor kursor secara berkala
    if (mouse.x !== undefined && mouse.y !== undefined && Math.random() < 0.15) {
        // Tambahkan sedikit variasi acak posisi agar blobs tidak menumpuk sempurna
        const offsetX = (Math.random() - 0.5) * 50;
        const offsetY = (Math.random() - 0.5) * 50;
        blobs.push(new Blob(mouse.x + offsetX, mouse.y + offsetY));
    }

    // Update dan Gambar setiap blob
    for (let i = blobs.length - 1; i >= 0; i--) {
        blobs[i].update();
        blobs[i].draw();
        
        // Hapus blob yang sudah mati (transparansi <= 0)
        if (blobs[i].alpha <= 0 && !blobs[i].fadingIn) {
            blobs.splice(i, 1);
        }
    }

    requestAnimationFrame(animate); // Panggil frame berikutnya
}

// Mulai animasi
animate();


// --- 2. LOGIKA EXISTING: MODE GELAP / TERANG ---
const themeToggleBtn = document.getElementById('theme-toggle');
const icon = themeToggleBtn.querySelector('i');

themeToggleBtn.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    
    // Ganti ikon Matahari (Terang) / Bulan (Gelap)
    if (body.classList.contains('light-mode')) {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    } else {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    }
});

// --- 3. LOGIKA EXISTING: GANTI BAHASA (ID / EN) ---
const langToggleBtn = document.getElementById('lang-toggle');
const translatableElements = document.querySelectorAll('[data-en]');
let currentLang = 'id'; // Bahasa default

langToggleBtn.addEventListener('click', () => {
    // Balik status bahasa
    currentLang = currentLang === 'id' ? 'en' : 'id';
    
    // Ubah teks di tombol
    langToggleBtn.textContent = currentLang === 'id' ? 'EN' : 'ID';
    
    // Loop ke semua elemen yang punya atribut data-en
    translatableElements.forEach(el => {
        // Jika belum ada backup teks asli (Bahasa Indonesia), simpan dulu di atribut 'data-id'
        if (!el.hasAttribute('data-id')) {
            el.setAttribute('data-id', el.innerHTML);
        }
        
        // Ganti teks sesuai bahasa yang dipilih
        if (currentLang === 'en') {
            el.innerHTML = el.getAttribute('data-en');
        } else {
            el.innerHTML = el.getAttribute('data-id');
        }
    });
});