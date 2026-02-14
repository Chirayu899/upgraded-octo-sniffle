// ==========================================
//  ส่วนที่ต้องแก้ไข (CONFIGURATION)
// ==========================================

// ❌ ห้ามใส่ docs.google.com...
// ✅ ต้องใส่ https://script.google.com/macros/s/......./exec (ที่ได้จากการ Deploy)

const GOOGLE_SCRIPT_URL = "วางลิงก์ที่ได้จาก_Apps_Script_ตรงนี้ครับ"; 

// ==========================================

const CONFIG = { promptPayID: "0891234567" }; // แก้เบอร์พร้อมเพย์ตรงนี้

// ... (โค้ดส่วนที่เหลือเหมือนเดิม) ...

const products = [
    { id: 1, name: "Youtube Premium", price: 39, img: "https://upload.wikimedia.org/wikipedia/commons/e/e1/Logo_of_YouTube_%282015-2017%29.svg", stock: 99, color: "bg-red-50" },
    { id: 2, name: "Netflix 4K", price: 99, img: "https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg", stock: 15, color: "bg-black" },
    { id: 3, name: "Spotify", price: 29, img: "https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg", stock: 42, color: "bg-green-50" },
    { id: 4, name: "Canva Pro", price: 199, img: "https://upload.wikimedia.org/wikipedia/commons/0/08/Canva_icon_2021.svg", stock: 5, color: "bg-blue-50" },
];

let currentUser = localStorage.getItem('currentUser');
let authMode = 'login';
let currentProduct = null;

window.onload = function() {
    renderProducts();
    updateNavState();
};

async function sendToSheet(data) {
    if(GOOGLE_SCRIPT_URL.includes("วางลิงก์")) {
        alert("แจ้งเตือน: คุณยังไม่ได้ใส่ลิงก์ Google Script ที่ถูกต้องในไฟล์ script.js ครับ");
        return false;
    }
    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', 
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(data)
        });
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

function openAuthModal(mode) { 
    authMode = mode; 
    updateAuthUI(); 
    const m = document.getElementById('authModal');
    m.classList.remove('hidden'); m.classList.add('flex');
    setTimeout(()=>m.classList.remove('opacity-0'),10);
}

function closeAuthModal() {
    const m = document.getElementById('authModal');
    m.classList.add('opacity-0');
    setTimeout(()=>{m.classList.add('hidden'); m.classList.remove('flex')},300);
}

function toggleAuthMode() { authMode = authMode==='login'?'register':'login'; updateAuthUI(); }

function updateAuthUI() {
    const isLogin = authMode === 'login';
    document.getElementById('authTitle').innerText = isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก';
    document.getElementById('btnText').innerText = isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก';
    document.getElementById('authSwitchText').innerText = isLogin ? 'ยังไม่มีบัญชี?' : 'มีบัญชีแล้ว?';
    document.getElementById('authSwitchBtn').innerText = isLogin ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ';
    document.getElementById('authSubmitBtn').onclick = isLogin ? performLogin : performRegister;
}

async function performRegister() {
    const u = document.getElementById('usernameInput').value;
    const p = document.getElementById('passwordInput').value;
    if(!u || !p) return alert('กรอกข้อมูลให้ครบ');

    setLoading(true);
    
    // ส่งข้อมูลไป Google Sheets
    await sendToSheet({ type: 'register', user: u, details: p, price: '-' });
    
    // บันทึกลงเครื่อง
    const db = JSON.parse(localStorage.getItem('usersDB')) || {};
    db[u] = p; 
    localStorage.setItem('usersDB', JSON.stringify(db));

    setLoading(false);
    alert('สมัครสมาชิกสำเร็จ! (ข้อมูลถูกส่งไป Google Sheets เรียบร้อย)');
    toggleAuthMode();
}

function performLogin() {
    const u = document.getElementById('usernameInput').value;
    const p = document.getElementById('passwordInput').value;
    const db = JSON.parse(localStorage.getItem('usersDB')) || {};
    
    if(db[u] === p) {
        currentUser = u;
        localStorage.setItem('currentUser', u);
        updateNavState();
        closeAuthModal();
    } else {
        alert('ชื่อผู้ใช้หรือรหัสผ่านผิด');
    }
}

function logout() { currentUser = null; localStorage.removeItem('currentUser'); updateNavState(); }

function updateNavState() {
    const logged = !!currentUser;
    document.getElementById('user-menu').classList.toggle('hidden', !logged);
    document.getElementById('guest-menu').classList.toggle('hidden', logged);
    if(logged) document.getElementById('nav-username').innerText = currentUser;
}

function setLoading(isLoading) {
    document.getElementById('btnLoader').classList.toggle('hidden', !isLoading);
    document.getElementById('authSubmitBtn').disabled = isLoading;
}

function renderProducts() {
    const c = document.getElementById('product-container');
    c.innerHTML = '';
    products.forEach(p => {
        c.innerHTML += `
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full hover:shadow-xl transition">
            <div class="h-40 ${p.color} flex items-center justify-center p-6 relative">
                <img src="${p.img}" class="max-h-24 max-w-full drop-shadow-md">
                <div class="absolute top-3 right-3 bg-white/90 px-2 py-1 rounded text-xs font-bold text-gray-600">เหลือ ${p.stock}</div>
            </div>
            <div class="p-5 flex-grow flex flex-col justify-between">
                <div><h3 class="font-bold text-lg">${p.name}</h3></div>
                <div class="flex justify-between items-center mt-4">
                    <span class="text-2xl font-bold text-indigo-600">฿${p.price}</span>
                    <button onclick="buy(${p.id})" class="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-600 transition">ซื้อเลย</button>
                </div>
            </div>
        </div>`;
    });
}

function buy(id) {
    if(!currentUser) return openAuthModal('login');
    currentProduct = products.find(p => p.id === id);
    document.getElementById('paymentPrice').innerText = '฿' + currentProduct.price;
    document.getElementById('paymentProductName').innerText = currentProduct.name;
    document.getElementById('qrImage').src = `https://promptpay.io/${CONFIG.promptPayID}/${currentProduct.price}.png`;
    
    document.getElementById('paymentStep').classList.remove('hidden');
    document.getElementById('loadingStep').classList.add('hidden');
    document.getElementById('successStep').classList.add('hidden');
    document.getElementById('slipInput').value = '';
    document.getElementById('slipPreview').classList.add('hidden');
    document.getElementById('uploadPlaceholder').classList.remove('hidden');
    
    const m = document.getElementById('mainModal');
    m.classList.remove('hidden'); m.classList.add('flex');
    setTimeout(()=>m.classList.remove('opacity-0'),10);
}

function previewSlip(input) {
    if(input.files[0]) {
        const r = new FileReader();
        r.onload = e => { 
            document.getElementById('slipPreview').src = e.target.result; 
            document.getElementById('slipPreview').classList.remove('hidden');
            document.getElementById('uploadPlaceholder').classList.add('hidden');
        };
        r.readAsDataURL(input.files[0]);
    }
}

async function confirmPayment() {
    if(!document.getElementById('slipInput').files[0]) return alert('กรุณาแนบสลิป');
    
    document.getElementById('paymentStep').classList.add('hidden');
    document.getElementById('loadingStep').classList.remove('hidden');

    const code = `CODE-${Date.now().toString().slice(-6)}`;

    // ส่งข้อมูลไป Google Sheets
    await sendToSheet({
        type: 'buy',
        user: currentUser,
        details: `${currentProduct.name} (Code: ${code})`,
        price: currentProduct.price
    });

    document.getElementById('loadingStep').classList.add('hidden');
    document.getElementById('successStep').classList.remove('hidden');
    document.getElementById('finalCode').innerText = code;
}

function closeModal() {
    const m = document.getElementById('mainModal');
    m.classList.add('opacity-0');
    setTimeout(()=>{m.classList.add('hidden'); m.classList.remove('flex')},300);
}