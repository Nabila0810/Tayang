const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

let particles = [];
const particleCount = 200;

// --- INOVASI BARU: Teks yang akan ditampilkan ---
const textToShow = "SAKTIYA YUDA PRADHIKA";
// ---------------------------------------------

const mouse = {
    x: null,
    y: null,
    radius: 100
};

window.addEventListener('mousemove', function(event) {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('mouseout', function() {
    mouse.x = null;
    mouse.y = null;
});

// --- INOVASI BARU: Fungsi untuk menggambar teks ---
function drawText() {
    // --- PERUBAHAN DIMULAI DI SINI ---

    // 1. Tentukan batas lebar maksimum agar pas di dalam hati
    const heartScale = Math.min(width, height) * 0.03;
    const maxWidth = heartScale * 28; // Batas aman lebar untuk teks

    // 2. Tentukan ukuran font awal (maksimum)
    let fontSize = Math.min(width, height) * 0.15;
    ctx.font = `bold ${fontSize}px Georgia, serif`;

    // 3. Loop untuk mengecilkan font jika teks terlalu lebar
    // Selama lebar teks masih lebih besar dari batas, kecilkan font
    while (ctx.measureText(textToShow).width > maxWidth) {
        fontSize--; // Kurangi ukuran font sebanyak 1px
        ctx.font = `bold ${fontSize}px Georgia, serif`;
    }

    // --- PERUBAHAN SELESAI ---

    // Atur perataan, warna, dan efek cahaya (sama seperti sebelumnya)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffcce7';
    ctx.shadowColor = '#ff4da6';
    ctx.shadowBlur = 15;

    // Gambar teks di tengah layar dengan ukuran font yang sudah disesuaikan
    ctx.fillText(textToShow, width / 2, height / 2);

    // Reset efek shadow
    ctx.shadowBlur = 0;

    
    // Atur warna dan efek cahaya
    ctx.fillStyle = '#ffcce7'; // Warna pink pucat
    ctx.shadowColor = '#ff4da6'; // Warna cahaya pink terang
    ctx.shadowBlur = 15;

    // Gambar teks di tengah layar
    ctx.fillText(textToShow, width / 2, height / 2);

    // Reset efek shadow agar tidak mempengaruhi partikel
    ctx.shadowBlur = 0;
}
// ----------------------------------------------------

function getHeartPoint(angle) {
    const scale = Math.min(width, height) * 0.03;
    const x = 16 * Math.pow(Math.sin(angle), 3);
    const y = -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
    return {
        x: width / 2 + x * scale,
        y: height / 2 + y * scale
    };
}

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = width / 2;
        this.y = height / 2;
        this.lastX = this.x;
        this.lastY = this.y;
        
        this.targetAngle = Math.random() * 2 * Math.PI;
        this.target = getHeartPoint(this.targetAngle);
        this.mode = 'seeking'; 

        this.color = `hsl(${Math.random() * 20 + 340}, 100%, 70%)`;
        this.speed = Math.random() * 0.05 + 0.02;
    }

    update() {
        if (mouse.x !== null) {
            const dxMouse = this.x - mouse.x;
            const dyMouse = this.y - mouse.y;
            const distanceMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

            if (distanceMouse < mouse.radius) {
                const force = (mouse.radius - distanceMouse) / mouse.radius;
                const forceDirectionX = dxMouse / distanceMouse;
                const forceDirectionY = dyMouse / distanceMouse;
                const pushStrength = 15;
                this.x += forceDirectionX * force * pushStrength;
                this.y += forceDirectionY * force * pushStrength;
            }
        }

        if (this.mode === 'seeking') {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 2) {
                this.mode = 'tracing';
            } else {
                this.x += dx * this.speed;
                this.y += dy * this.speed;
            }
        } else if (this.mode === 'tracing') {
            this.targetAngle += 0.01;
            this.target = getHeartPoint(this.targetAngle);
            this.x += (this.target.x - this.x) * this.speed;
            this.y += (this.target.y - this.y) * this.speed;

            const centerDx = this.x - width / 2;
            const centerDy = this.y - height / 2;
            const distanceFromCenter = Math.sqrt(centerDx * centerDx + centerDy * centerDy);
            if (distanceFromCenter > Math.min(width, height) * 0.6) {
                this.reset();
            }
        }
    }

    draw() {
        if (this.mode === 'tracing') {
            ctx.beginPath();
            ctx.moveTo(this.lastX, this.lastY);
            ctx.lineTo(this.x, this.y);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 10;
            ctx.stroke();
        }
        
        this.lastX = this.x;
        this.lastY = this.y;
    }
}

function init() {
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.fillStyle = 'rgba(10, 0, 26, 0.1)';
    ctx.fillRect(0, 0, width, height);
    
    // --- PERUBAHAN: Memanggil fungsi untuk menggambar teks di setiap frame ---
    drawText();
    // --------------------------------------------------------------------

    particles.forEach(p => {
        p.update();
        p.draw();
    });
    
    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    particles = [];
    init();
});

init();
animate();