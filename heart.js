// --- heart.js - PHIÊN BẢN HẠT LẤP LÁNH XOAY LƠ LỬNG TẠO HÌNH TRÁI TIM CÓ NHỊP ĐẬP ---

let heartCanvas, hCtx;
let heartWidth, heartHeight;
let heartParticles = [];
let borderParticles = []; // Hạt xung quanh viền trái tim
let heartAnimationId;
let animationStartTime = 0;
let isHeartComplete = false; // Kiểm tra trái tim đã hoàn thành chưa

// Màu sắc cho các hạt trái tim (GIỐNG CÂY THÔNG)
const heartColors = ['#ff0000', '#ff3333', '#ffd700', '#ffeb3b', '#ffffff', '#ff8c00'];

// Lấy element nhạc
function getBgMusic() {
    return document.getElementById('bgMusic');
}

function goToHeart() {
    document.getElementById('gallery-screen').classList.remove('active');
    document.getElementById('gallery-screen').classList.add('hidden');
    
    // Phát nhạc khi vào màn hình trái tim
    const bgMusic = getBgMusic();
    if (bgMusic) {
        bgMusic.play().catch(e => console.log("Cần tương tác để phát nhạc"));
        // Cập nhật trạng thái nút nhạc
        updateMusicButton();
    }
    
    // Delay nhỏ để transition mượt hơn
    setTimeout(() => {
        document.getElementById('heart-screen').classList.remove('hidden');
        document.getElementById('heart-screen').classList.add('active');
        initHeartCanvas();
    }, 100);
}

function backToGallery() {
    document.getElementById('heart-screen').classList.remove('active');
    document.getElementById('heart-screen').classList.add('hidden');
    
    setTimeout(() => {
        document.getElementById('gallery-screen').classList.remove('hidden');
        document.getElementById('gallery-screen').classList.add('active');
    }, 100);
    
    cancelAnimationFrame(heartAnimationId);
    isHeartComplete = false;
}

// --- CANVAS TRÁI TIM ---
function initHeartCanvas() {
    heartCanvas = document.getElementById('heart-canvas');
    hCtx = heartCanvas.getContext('2d');
    resizeHeart();
    window.addEventListener('resize', resizeHeart);
    
    animationStartTime = Date.now();
    isHeartComplete = false;
    createHeartParticles();
    createBorderParticles();
    animateHeart();
}

function resizeHeart() {
    const dpr = window.devicePixelRatio || 1;

    heartWidth = window.innerWidth;
    heartHeight = window.innerHeight;

    heartCanvas.width = heartWidth * dpr;
    heartCanvas.height = heartHeight * dpr;

    heartCanvas.style.width = heartWidth + "px";
    heartCanvas.style.height = heartHeight + "px";

    hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}


// Công thức toán học hình trái tim
function getHeartPoint(t) {
    // Điều chỉnh scale cho mobile (màn hình nhỏ hơn 768px)
    const isMobile = window.innerWidth <= 768;
    const scaleDivisor = isMobile ? 50 : 40; // Scale nhỏ hơn trên mobile
    const scale = Math.min(heartWidth, heartHeight) / scaleDivisor;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return {
        x: (x * scale) + heartWidth / 2,
        y: (y * scale) + heartHeight / 2 - (isMobile ? 5 : 10)
    };
}

// Class cho hạt bay xung quanh viền trái tim
class BorderParticle {
    constructor() {
        // Vị trí trên viền trái tim
        this.angle = Math.random() * Math.PI * 2;
        this.heartPoint = getHeartPoint(this.angle);
        
        // Offset từ viền (để bay xung quanh) - Tăng khoảng cách để mạnh hơn
        this.offsetDistance = Math.random() * 50 + 30; // 30-80px từ viền (tăng từ 20-50)
        this.offsetAngle = Math.random() * Math.PI * 2;
        
        // Vị trí hiện tại
        this.x = this.heartPoint.x + Math.cos(this.offsetAngle) * this.offsetDistance;
        this.y = this.heartPoint.y + Math.sin(this.offsetAngle) * this.offsetDistance;
        
        // Tốc độ di chuyển quanh viền - Tăng tốc độ để mạnh hơn
        this.orbitSpeed = (Math.random() - 0.5) * 0.03 + 0.015; // Tăng từ 0.01-0.02 lên 0.015-0.03
        this.floatSpeed = Math.random() * 0.05 + 0.03; // Tăng từ 0.02-0.03 lên 0.03-0.05
        this.floatRadius = Math.random() * 25 + 15; // Tăng từ 10-15 lên 15-25
        this.floatAngle = Math.random() * Math.PI * 2;
        
        // Màu sắc và kích thước - Tăng kích thước để rõ hơn
        this.color = heartColors[Math.floor(Math.random() * heartColors.length)];
        this.size = Math.random() * 3 + 1.5; // Tăng từ 1-2 lên 1.5-3
        
        // Hiệu ứng lấp lánh - Mạnh hơn
        this.alpha = Math.random() * 0.6 + 0.5; // Tăng từ 0.4-0.9 lên 0.5-1.1
        this.flashSpeed = Math.random() * 0.015 + 0.008; // Tăng tốc độ flash
    }
    
    update() {
        // Di chuyển quanh viền trái tim
        this.angle += this.orbitSpeed;
        this.heartPoint = getHeartPoint(this.angle);
        
        // Xoay lơ lửng quanh điểm trên viền
        this.floatAngle += this.floatSpeed;
        this.offsetAngle += this.orbitSpeed * 0.5;
        
        // Tính toán vị trí mới
        const offsetX = Math.cos(this.offsetAngle) * this.offsetDistance;
        const offsetY = Math.sin(this.offsetAngle) * this.offsetDistance;
        const floatX = Math.cos(this.floatAngle) * this.floatRadius;
        const floatY = Math.sin(this.floatAngle) * this.floatRadius;
        
        this.x = this.heartPoint.x + offsetX + floatX;
        this.y = this.heartPoint.y + offsetY + floatY;
        
        // Hiệu ứng lấp lánh
        this.alpha += this.flashSpeed;
        if (this.alpha > 1 || this.alpha < 0.3) {
            this.flashSpeed = -this.flashSpeed;
        }
    }
    
    draw() {
        hCtx.save();
        hCtx.globalAlpha = this.alpha;
        
        hCtx.beginPath();
        hCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        hCtx.fillStyle = this.color;
        // Tăng shadowBlur lên 15 để hiệu ứng sáng mạnh hơn
        hCtx.shadowBlur = 15;
        hCtx.shadowColor = this.color;
        hCtx.fill();
        
        // Vẽ thêm một lớp sáng bên ngoài để tạo hiệu ứng glow mạnh hơn
        hCtx.beginPath();
        hCtx.arc(this.x, this.y, this.size * 1.5, 0, Math.PI * 2);
        hCtx.globalAlpha = this.alpha * 0.3;
        hCtx.shadowBlur = 20;
        hCtx.fill();
        
        hCtx.shadowBlur = 0;
        hCtx.globalAlpha = 1;
        
        hCtx.restore();
    }
}

class HeartParticle {
    constructor() {
        let t = Math.random() * Math.PI * 2;
        let target = getHeartPoint(t);

        // VỊ TRÍ ĐÍCH (Hình trái tim)
        this.targetX = target.x;
        this.targetY = target.y;
        this.targetAngle = t;

        // VỊ TRÍ BẮT ĐẦU (Lơ lửng ngẫu nhiên trên màn hình)
        this.x = Math.random() * heartWidth;
        this.y = Math.random() * heartHeight;
        
        // Tốc độ bay về đích
        this.speed = Math.random() * 0.02 + 0.01;
        
        // Hiệu ứng xoay lơ lửng
        this.rotationAngle = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1 + 0.05; // Tốc độ xoay
        this.floatRadius = Math.random() * 30 + 20; // Bán kính xoay lơ lửng
        this.floatSpeed = Math.random() * 0.02 + 0.01; // Tốc độ xoay lơ lửng
        this.floatAngle = Math.random() * Math.PI * 2;
        
        // Progress từ 0 đến 1 (0 = đang lơ lửng, 1 = đã về vị trí)
        this.progress = 0;
        this.phase = Math.random() * 2; // Random phase để không đồng bộ
        
        // Vị trí trung tâm khi lơ lửng (gần vị trí đích)
        this.floatCenterX = this.targetX + (Math.random() - 0.5) * 200;
        this.floatCenterY = this.targetY + (Math.random() - 0.5) * 200;

        // Màu sắc và kích thước - GIỐNG CÂY THÔNG
        this.color = heartColors[Math.floor(Math.random() * heartColors.length)];
        this.size = Math.random() * 2.5 + 1; // Giống cây thông: 1-2.5
        
        // Hiệu ứng lấp lánh - GIỐNG CÂY THÔNG
        this.alpha = Math.random() * 0.5 + 0.4; // 0.4-0.9
        this.flashSpeed = Math.random() * 0.01 + 0.005; // Giống cây thông
    }

    update() {
        const elapsed = (Date.now() - animationStartTime) / 1000;
        const phaseTime = elapsed + this.phase;
        
        // Tăng progress từ 0 đến 1 trong khoảng 4-5 giây
        if (this.progress < 1) {
            this.progress = Math.min(1, phaseTime / 4.5);
        }
        
        if (this.progress < 0.7) {
            // GIAI ĐOẠN 1: Xoay lơ lửng quanh một điểm
            this.floatAngle += this.floatSpeed;
            this.rotationAngle += this.rotationSpeed;
            
            // Xoay lơ lửng với bán kính giảm dần
            const currentFloatRadius = this.floatRadius * (1 - this.progress * 0.5);
            this.x = this.floatCenterX + Math.cos(this.floatAngle) * currentFloatRadius;
            this.y = this.floatCenterY + Math.sin(this.floatAngle) * currentFloatRadius;
        } else {
            // GIAI ĐOẠN 2: Bay về vị trí trái tim
            const lerpProgress = (this.progress - 0.7) / 0.3;
            this.x += (this.targetX - this.x) * this.speed * (1 + lerpProgress * 3);
            this.y += (this.targetY - this.y) * this.speed * (1 + lerpProgress * 3);
        }

        // Hiệu ứng lấp lánh - GIỐNG CÂY THÔNG
        this.alpha += this.flashSpeed;
        if (this.alpha > 1 || this.alpha < 0.3) {
            this.flashSpeed = -this.flashSpeed;
        }
    }

    draw() {
        hCtx.save();
        hCtx.globalAlpha = this.alpha;
        
        // Vẽ hạt lấp lánh - GIỐNG CÂY THÔNG
        hCtx.beginPath();
        hCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        hCtx.fillStyle = this.color;
        hCtx.shadowBlur = 8; // Giống cây thông
        hCtx.shadowColor = this.color;
        hCtx.fill();
        hCtx.shadowBlur = 0;
        hCtx.globalAlpha = 1;
        
        hCtx.restore();
    }
}

function createHeartParticles() {
    heartParticles = [];
    // Điều chỉnh số lượng hạt theo kích thước màn hình
    const isMobile = window.innerWidth <= 768;
    const particleCount = isMobile ? 1500 : 2500;
    for (let i = 0; i < particleCount; i++) {
        heartParticles.push(new HeartParticle());
    }
}

function createBorderParticles() {
    borderParticles = [];
    // Điều chỉnh số lượng hạt viền theo kích thước màn hình
    const isMobile = window.innerWidth <= 768;
    const borderCount = isMobile ? 400 : 800;
    for (let i = 0; i < borderCount; i++) {
        borderParticles.push(new BorderParticle());
    }
}

// --- BIẾN ĐỂ TẠO NHỊP ĐẬP ---
let beatTime = 0;

function animateHeart() {
    hCtx.clearRect(0, 0, heartWidth, heartHeight);

    // Kiểm tra xem trái tim đã hoàn thành chưa (tất cả particles đã về vị trí)
    let allComplete = true;
    heartParticles.forEach(p => {
        if (p.progress < 1) {
            allComplete = false;
        }
    });
    
    // Nếu tất cả particles đã về vị trí, bắt đầu nhịp đập
    if (allComplete && !isHeartComplete) {
        isHeartComplete = true;
        beatTime = 0; // Reset beat time khi hoàn thành
    }

    // --- TẠO HIỆU ỨNG NHỊP TIM ĐẬP KHI HOÀN THÀNH ---
    let beatScale = 1;
    if (isHeartComplete) {
        beatTime += 0.05;
        // Nhịp đập rõ ràng hơn khi hoàn thành
        // Tạo nhịp đập giống nhịp tim thật: đập mạnh rồi nghỉ
        const beat1 = Math.sin(beatTime * 2) * 0.05; // Nhịp đập đầu
        const beat2 = Math.sin(beatTime * 2 + 0.3) * 0.03; // Nhịp đập thứ 2 (nhỏ hơn)
        const rest = Math.sin(beatTime * 0.5) * 0.01; // Nghỉ giữa các nhịp
        beatScale = 1 + beat1 + beat2 + rest;
    }

    hCtx.save();

    hCtx.translate(heartWidth / 2, heartHeight / 2);
    hCtx.scale(beatScale, beatScale);
    hCtx.translate(-heartWidth / 2, -heartHeight / 2);

    // Vẽ các hạt tạo hình trái tim
    heartParticles.forEach(p => {
        p.update();
        p.draw();
    });
    
    // Vẽ các hạt xung quanh viền (không bị scale theo nhịp đập)
    hCtx.restore();
    borderParticles.forEach(p => {
        p.update();
        p.draw();
    });

    heartAnimationId = requestAnimationFrame(animateHeart);
}

// Cập nhật trạng thái nút nhạc (sử dụng hàm chung từ script.js nếu có)
function updateMusicButton() {
    // Nếu hàm updateAllMusicButtons tồn tại (từ script.js), dùng nó
    if (typeof updateAllMusicButtons === 'function') {
        updateAllMusicButtons();
    } else {
        // Fallback cho trường hợp script.js chưa load
        const musicBtn = document.getElementById('music-toggle-btn');
        const bgMusic = getBgMusic();
        if (!musicBtn || !bgMusic) return;
        
        if (bgMusic.paused) {
            musicBtn.innerHTML = '🔇';
            musicBtn.title = 'Bật nhạc';
        } else {
            musicBtn.innerHTML = '🔊';
            musicBtn.title = 'Tắt nhạc';
        }
    }
}
