// State data utama aplikasi
let buttonsData = JSON.parse(localStorage.getItem('daus_custom_buttons')) || [];
let currentIconBase64 = "";

// Element DOM selector
const modalForm = document.getElementById('modalForm');
const modalEmbed = document.getElementById('modalEmbed');
const btnForm = document.getElementById('btnForm');
const buttonList = document.getElementById('buttonList');

// Sesuai intruksi perbaikan: Pop-up tidak boleh menutup ketika layar kosong diklik.
// Penutupan hanya diizinkan via tombol Batal/Tutup resmi.

// Buka Modal Form Pembuatan
document.getElementById('btnOpenCreate').addEventListener('click', () => {
    document.getElementById('modalFormTitle').innerText = "Buat Tombol Baru";
    btnForm.reset();
    document.getElementById('editId').value = "";
    currentIconBase64 = "";
    document.getElementById('iconPreviewContainer').style.display = 'none';
    modalForm.style.display = 'flex';
});

// Tutup Modal Form
document.getElementById('btnCloseForm').addEventListener('click', () => {
    modalForm.style.display = 'none';
});

// Tutup Modal Embed
document.getElementById('btnCloseEmbed').addEventListener('click', () => {
    modalEmbed.style.display = 'none';
});

// Sistem Upload & Baca File Gambar Ke Base64
document.getElementById('btnIcon').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentIconBase64 = event.target.result;
            document.getElementById('iconPreview').src = currentIconBase64;
            document.getElementById('iconPreviewContainer').style.display = 'flex';
        };
        reader.readAsDataURL(file);
    }
});

// Sistem Close / Hapus Gambar Icon saat pembuatan/edit
document.getElementById('btnRemoveIcon').addEventListener('click', () => {
    currentIconBase64 = "";
    document.getElementById('btnIcon').value = "";
    document.getElementById('iconPreviewContainer').style.display = 'none';
});

// Proses Form Kirim (Create & Update)
btnForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const name = document.getElementById('btnName').value;
    const text = document.getElementById('btnText').value;
    const link = document.getElementById('btnLink').value;
    
    if (id) {
        // Mode Edit Data
        buttonsData = buttonsData.map(b => b.id === id ? { ...b, name, text, link, icon: currentIconBase64 } : b);
    } else {
        // Mode Buat Data Baru
        const newButton = {
            id: 'btn_' + Date.now(),
            name,
            text,
            link,
            icon: currentIconBase64
        };
        buttonsData.push(newButton);
    }
    
    saveData();
    renderList();
    modalForm.style.display = 'none';
});

// Simpan data ke localstorage agar tidak lenyap saat di-refresh
function saveData() {
    localStorage.setItem('daus_custom_buttons', JSON.stringify(buttonsData));
}

// Render list data tombol ke tampilan utama
function renderList() {
    buttonList.innerHTML = "";
    if (buttonsData.length === 0) {
        buttonList.innerHTML = `<p style="text-align:center; color:#777;">Belum ada tombol yang dibuat.</p>`;
        return;
    }
    
    buttonsData.forEach(btn => {
        const item = document.createElement('div');
        item.className = 'button-item';
        
        // Cek fallback jika tidak ada gambar icon
        const iconSrc = btn.icon || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><circle cx="12" cy="12" r="10"></circle></svg>';
        
        item.innerHTML = `
            <div class="button-info">
                <img src="${iconSrc}" alt="Icon">
                <div class="button-meta">
                    <h4>${escapeHTML(btn.name)}</h4>
                    <span>Teks: "${escapeHTML(btn.text)}"</span>
                </div>
            </div>
            <div class="button-controls">
                <button class="btn-install" onclick="showEmbed('${btn.id}')">Install</button>
                <button class="btn-edit" onclick="editButton('${btn.id}')">Edit</button>
                <button class="btn-delete" onclick="deleteButton('${btn.id}')">Hapus</button>
            </div>
        `;
        buttonList.appendChild(item);
    });
}

// Fungsi memunculkan Pop Up Embed HTML tanpa lag
function showEmbed(id) {
    const btn = buttonsData.find(b => b.id === id);
    if (!btn) return;
    
    const iconTag = btn.icon ? `<img src="${btn.icon}" style="width:20px; height:20px; object-fit:cover; margin-right:8px; border-radius:3px; vertical-align:middle;" alt="icon">` : '';
    
    // HTML Murni yang siap disematkan ke web lain secara asinkron/independen
    const pureHTML = `<a href="${btn.link}" target="_blank" style="display:inline-flex; align-items:center; background:linear-gradient(45deg, #ff2a74, #8a2be2); color:#ffffff; padding:10px 20px; font-family:sans-serif; font-weight:bold; border-radius:6px; text-decoration:none; box-shadow:0 4px 10px rgba(138,43,226,0.4); transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.03)'" onmouseout="this.style.transform='scale(1)'">${iconTag}<span>${escapeHTML(btn.text)}</span></a>`;
    
    // Memakai setTimeout agar UI thread di browser tidak terbebani string besar (Anti-Lag)
    setTimeout(() => {
        document.getElementById('embedCodeArea').value = pureHTML;
        modalEmbed.style.display = 'flex';
    }, 50);
}

// Salin kode ke clipboard
document.getElementById('btnCopyEmbed').addEventListener('click', () => {
    const codeArea = document.getElementById('embedCodeArea');
    codeArea.select();
    document.execCommand('copy');
    alert('Embed code berhasil disalin ke clipboard!');
});

// Edit Button System
window.editButton = function(id) {
    const btn = buttonsData.find(b => b.id === id);
    if (!btn) return;
    
    document.getElementById('modalFormTitle').innerText = "Edit Tombol";
    document.getElementById('editId').value = btn.id;
    document.getElementById('btnName').value = btn.name;
    document.getElementById('btnText').value = btn.text;
    document.getElementById('btnLink').value = btn.link;
    
    currentIconBase64 = btn.icon || "";
    if (currentIconBase64) {
        document.getElementById('iconPreview').src = currentIconBase64;
        document.getElementById('iconPreviewContainer').style.display = 'flex';
    } else {
        document.getElementById('iconPreviewContainer').style.display = 'none';
    }
    
    modalForm.style.display = 'flex';
};

// Hapus Button System dengan Konfirmasi
window.deleteButton = function(id) {
    const konfirmasi = confirm("Apakah Anda yakin ingin menghapus tombol ini secara permanen?");
    if (konfirmasi) {
        buttonsData = buttonsData.filter(b => b.id !== id);
        saveData();
        renderList();
    }
};

// Helper untuk mencegah kerusakan HTML karakter khusus
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// Inisialisasi awal list data saat web dibuka
renderList();
