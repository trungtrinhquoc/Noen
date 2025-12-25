// --- script.js ---

const bgMusic = document.getElementById('bgMusic');

// Phát nhạc ngay khi trang load (trang đầu tiên)
function startBackgroundMusic() {
    if (bgMusic) {
        // Thử phát nhạc ngay
        const playPromise = bgMusic.play();
        if (playPromise !== undefined) {
            playPromise.catch(e => {
                console.log("Autoplay bị chặn, nhạc sẽ phát khi người dùng tương tác");
                // Hiển thị nút nhạc nếu autoplay bị chặn
                showMusicButton();
            });
        }
    }
}

// Hiển thị nút nhạc trên trang intro nếu autoplay bị chặn
// function showMusicButton() {
//     const introContent = document.querySelector('.intro-content');
//     if (introContent && !document.getElementById('intro-music-btn')) {
//         const musicBtn = document.createElement('button');
//         musicBtn.id = 'intro-music-btn';
//         musicBtn.className = 'btn-music-intro';
//         musicBtn.innerHTML = '🔊 Bật nhạc nền';
//         musicBtn.onclick = () => {
//             if (bgMusic) {
//                 bgMusic.play().then(() => {
//                     musicBtn.style.display = 'none';
//                 }).catch(e => {
//                     console.log("Không thể phát nhạc");
//                 });
//             }
//         };
//         introContent.appendChild(musicBtn);
//     }
// }

// Thử phát nhạc khi trang load
window.addEventListener('load', startBackgroundMusic);

// Cũng thử phát khi DOM ready
document.addEventListener('DOMContentLoaded', startBackgroundMusic);

// Phát nhạc khi user click vào bất kỳ đâu trên trang intro (nếu chưa phát)
document.addEventListener('click', function firstClick() {
    if (bgMusic && bgMusic.paused) {
        bgMusic.play().catch(e => console.log("Không thể phát nhạc"));
    }
    // Chỉ chạy một lần
    document.removeEventListener('click', firstClick);
}, { once: true });

function goToTree() {
    document.getElementById('intro-screen').classList.remove('active');
    document.getElementById('intro-screen').classList.add('hidden');
    document.getElementById('tree-screen').classList.remove('hidden');
    document.getElementById('tree-screen').classList.add('active');

    // Phát nhạc khi click vào nút (nếu chưa phát)
    if (bgMusic) {
        bgMusic.play().catch(e => console.log("Cần tương tác để phát nhạc"));
    }
    
    // Cập nhật trạng thái nút nhạc
    updateAllMusicButtons();

    isTreeActive = true;
    startGiftRain(); // BẮT ĐẦU MƯA QUÀ
}

function goToGallery() {
    document.getElementById('tree-screen').classList.remove('active');
    document.getElementById('tree-screen').classList.add('hidden');
    document.getElementById('gallery-screen').classList.remove('hidden');
    document.getElementById('gallery-screen').classList.add('active');
    
    // Cập nhật trạng thái nút nhạc
    updateAllMusicButtons();
}

function backToTree() {
    document.getElementById('gallery-screen').classList.remove('active');
    document.getElementById('gallery-screen').classList.add('hidden');
    document.getElementById('tree-screen').classList.remove('hidden');
    document.getElementById('tree-screen').classList.add('active');
    
    // Cập nhật trạng thái nút nhạc
    updateAllMusicButtons();
}

// --- HÀM XỬ LÝ FORM THƯ TÌNH ---
function openLoveLetter() {
    const modal = document.getElementById('love-letter-modal');
    if (modal) {
        modal.classList.add('show');
        // Load nội dung đã lưu nếu có
        const savedLetter = localStorage.getItem('loveLetter');
        if (savedLetter) {
            document.getElementById('love-letter-text').value = savedLetter;
        }
    }
}

function closeLoveLetter() {
    const modal = document.getElementById('love-letter-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function saveLoveLetter() {
    const letterText = document.getElementById('love-letter-text').value;
    if (letterText.trim()) {
        localStorage.setItem('loveLetter', letterText);
        alert('💌 Thư đã được lưu thành công!');
        closeLoveLetter();
    } else {
        alert('Vui lòng viết nội dung thư trước khi lưu!');
    }
}

// Đóng modal khi click bên ngoài
window.onclick = function(event) {
    const modal = document.getElementById('love-letter-modal');
    if (event.target == modal) {
        closeLoveLetter();
    }
}

// --- HIỆU ỨNG QUÀ RƠI (DOM) ---
function startGiftRain() {
    // Tạo quà rơi mỗi 1.5 giây
    setInterval(createFallingGift, 1500);
}

function createFallingGift() {
    const gift = document.createElement('div');
    gift.classList.add('falling-item');

    // Các icon hộp quà
    const giftIcons = ['🎁', '🎀', '🧸', '🔔', '🎄'];
    gift.innerHTML = giftIcons[Math.floor(Math.random() * giftIcons.length)];

    gift.style.left = Math.random() * 100 + 'vw';
    gift.style.fontSize = Math.random() * 20 + 20 + 'px';

    const duration = Math.random() * 4 + 3; // Rơi trong 3-7 giây
    gift.style.animationDuration = duration + 's';

    document.body.appendChild(gift);

    // Xóa sau khi rơi xong để nhẹ máy
    setTimeout(() => { gift.remove(); }, duration * 1000);
}

// --- HIỆU ỨNG CANVAS ---
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let w, h, treeBaseY, treeTipY, treeHeight, treeMaxRadius;
let particles = [];
let snow = [];
let isTreeActive = false;

const treeColors = ['#ff0000', '#ff3333', '#ffd700', '#ffeb3b', '#ffffff', '#ff8c00'];

function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;

    // CẤU HÌNH VỊ TRÍ CÂY TO
    const topSpaceForText = Math.max(h * 0.30, 220);
    const bottomSpace = 100;

    treeHeight = h - topSpaceForText - bottomSpace;

    if (treeHeight > 600) treeHeight = 600;
    if (treeHeight < 200) treeHeight = 200;

    treeBaseY = h - bottomSpace;
    treeTipY = treeBaseY - treeHeight;

    treeMaxRadius = treeHeight * 0.55;
}
window.addEventListener('resize', resize);
resize();

// CLASS HẠT CÂY
class TreeParticle {
    constructor() { this.reset(true); }

    reset(initial = false) {
        this.size = Math.random() * 2.5 + 1;
        this.color = treeColors[Math.floor(Math.random() * treeColors.length)];
        this.alpha = Math.random() * 0.5 + 0.4;
        this.flashSpeed = Math.random() * 0.01 + 0.005;

        this.currentH = initial ? Math.random() * treeHeight : 0;
        this.speedH = Math.random() * (treeHeight / 800) + 0.2;
        this.angle = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.04;
        this.radiusRatio = Math.random() * 0.9 + 0.1;
    }

    update() {
        if (!isTreeActive) return;

        this.currentH += this.speedH;

        if (this.currentH > treeHeight) {
            this.reset(false);
            this.y = treeTipY;
            return;
        }

        this.angle += this.rotationSpeed;

        this.y = treeBaseY - this.currentH;
        let coneRadius = (1 - (this.currentH / treeHeight)) * treeMaxRadius;
        this.x = w / 2 + Math.cos(this.angle) * (coneRadius * this.radiusRatio);

        this.alpha += this.flashSpeed;
        if (this.alpha > 1 || this.alpha < 0.3) this.flashSpeed = -this.flashSpeed;
    }

    draw() {
        if (!isTreeActive) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }
}

// --- VẼ NGÔI SAO (ĐÃ CHỈNH SỬA) ---
let starRotationAngle = 0;

function drawStar() {
    if (!isTreeActive) return;

    const x = w / 2;
    const y = treeTipY - 6; // Đặt thấp xuống chút cho đẹp
    const size = 30;

    // TĂNG TỐC ĐỘ XOAY (FAST SPIN)
    starRotationAngle += 0.15; // Tăng từ 0.05 lên 0.15 để xoay nhanh

    const blink = 0.5 + Math.abs(Math.sin(Date.now() / 300)) * 0.5;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(starRotationAngle);

    ctx.beginPath();
    ctx.fillStyle = "#FFD700";
    ctx.shadowBlur = 40 * blink;
    ctx.shadowColor = "gold";
    ctx.globalAlpha = blink;

    for (let i = 0; i < 5; i++) {
        // Cánh ngoài
        ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * size,
            -Math.sin((18 + i * 72) * Math.PI / 180) * size);

        // Cánh trong: LÀM MẢNH HƠN (THINNER)
        // Chia cho 4.0 thay vì 2.8 để cánh sao tóp lại, nhọn hơn
        ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * (size / 3.0),
            -Math.sin((54 + i * 72) * Math.PI / 180) * (size / 3.0));
    }

    ctx.closePath();
    ctx.fill();

    // Tâm sáng
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;
}

// CLASS TUYẾT RƠI (CANVAS)
class Snowflake {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * w;
        this.y = Math.random() * -h;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = Math.random() * 1.5 + 0.5;
        this.size = Math.random() * 2 + 1;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.y > h) this.reset();
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
        ctx.fill();
    }
}

// KHỞI TẠO
for (let i = 0; i < 2500; i++) particles.push(new TreeParticle());
for (let i = 0; i < 150; i++) snow.push(new Snowflake());

function animate() {
    ctx.clearRect(0, 0, w, h);
    snow.forEach(s => { s.update(); s.draw(); });
    particles.forEach(p => { p.update(); p.draw(); });
    drawStar();
    requestAnimationFrame(animate);
}
animate();

// --- HÀM TẮT/BẬT NHẠC (Dùng chung cho tất cả trang) ---
function toggleMusic() {
    if (!bgMusic) return;
    
    if (bgMusic.paused) {
        bgMusic.play().catch(e => console.log("Cần tương tác để phát nhạc"));
    } else {
        bgMusic.pause();
    }
    
    // Cập nhật trạng thái tất cả nút nhạc
    updateAllMusicButtons();
}

// Cập nhật trạng thái tất cả nút nhạc trên tất cả trang
function updateAllMusicButtons() {
    if (!bgMusic) return;
    
    const musicButtons = document.querySelectorAll('.btn-music-toggle, .btn-music-toggle-gallery');
    musicButtons.forEach(btn => {
        if (bgMusic.paused) {
            btn.innerHTML = '🔇';
            btn.title = 'Bật nhạc';
        } else {
            btn.innerHTML = '🔊';
            btn.title = 'Tắt nhạc';
        }
    });
}

// Cập nhật nút nhạc khi trang load
window.addEventListener('load', () => {
    updateAllMusicButtons();
    // Cập nhật định kỳ để đồng bộ
    setInterval(updateAllMusicButtons, 500);
});