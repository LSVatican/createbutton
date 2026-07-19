// State & Database (Local Storage)
let buttonsData = JSON.parse(localStorage.getItem('daus_buttons')) || [];
let currentEditId = null;
let currentDeleteId = null;
let base64IconData = ""; // Menyimpan data gambar sementara

// DOM Elements
const formModal = document.getElementById('formModal');
const embedModal = document.getElementById('embedModal');
const deleteModal = document.getElementById('deleteModal');

const inputName = document.getElementById('inputName');
const inputText = document.getElementById('inputText');
const inputLink = document.getElementById('inputLink');
const inputIcon = document.getElementById('inputIcon');
const iconPreviewContainer = document.getElementById('iconPreviewContainer');
const iconPreview = document.getElementById('iconPreview');

const embedCodeArea = document.getElementById('embedCodeArea');
const buttonList = document.getElementById('buttonList');

// --- EVENT LISTENERS ---

// Trigger Buka Modal Pembuatan
document.getElementById('btnTriggerCreate').addEventListener('click', () => {
    currentEditId = null;
    document.getElementById('modalTitle').innerText = "Buat Tombol Baru";
    resetForm();
    formModal.style.display = 'flex';
});

// Tutup Form Modal
document.getElementById('btnCloseForm').addEventListener('click', () => formModal.style.display = 'none');
document.getElementById('btnCloseEmbed').addEventListener('click', () => embedModal.style.display = 'none');
document.getElementById('btnCancelDelete').addEventListener('click', () => deleteModal.style.display = 'none');

// Proses Gambar Icon (Convert Ke Base64 agar awet saat direfresh)
inputIcon.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            base64IconData = event.target.result;
            iconPreview.src = base64IconData;
            iconPreviewContainer.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
});

// Sistem Close / Hapus Gambar Icon saat pembuatan
document.getElementById('btnRemoveIcon').addEventListener('click', () => {
    inputIcon.value = "";
    base64IconData = "";
    iconPreview.src = "";
    iconPreviewContainer.classList.add('hidden');
});

// Simpan Data (Create / Edit)
document.getElementById('btnSave').addEventListener('click', () => {
    const name = inputName.value.trim();
    const text = inputText.value.trim();
    const link = inputLink.value.trim();

    if (!name || !text || !link) {
        alert("Mohon isi semua data!");
        return;
    }

    if (currentEditId) {
        // Mode Edit / Perbarui
        buttonsData = buttonsData.map(btn => {
            if (btn.id === currentEditId) {
                return { ...btn, name, text, link, icon: base64IconData };
            }
            return btn;
        });
    } else {
        // Mode Baru
        const newButton = {
            id: 'btn_' + Date.now(),
            name,
            text,
            link,
            icon: base64IconData || "https://via.placeholder.com/40" // default jika kosong
        };
        buttonsData.push(newButton);
    }

    saveAndRender();
    formModal.style.display = 'none';
});

// Salin Embed Code ke Clipboard
document.getElementById('btnCopyEmbed').addEventListener('click', () => {
    embedCodeArea.select();
    document.execCommand('copy');
    alert("Embed code berhasil disalin ke clipboard!");
});

// Konfirmasi Aksi Hapus
document.getElementById('btnConfirmDelete').addEventListener('click', () => {
    if (currentDeleteId) {
        buttonsData = buttonsData.filter(btn => btn.id !== currentDeleteId);
        saveAndRender();
        deleteModal.style.display = 'none';
        currentDeleteId = null;
    }
});

// --- FUNCTIONS ---

function saveAndRender() {
    localStorage.setItem('daus_buttons', JSON.stringify(buttonsData));
    renderButtons();
}

function resetForm() {
    inputName.value = "";
    inputText.value = "";
    inputLink.value = "";
    inputIcon.value = "";
    base64IconData = "";
    iconPreview.src = "";
    iconPreviewContainer.classList.add('hidden');
}

// Generate Struktur HTML Asli untuk disematkan di website luar
function generateEmbedHTML(btn) {
    return `<a href="${btn.link}" target="_blank" style="display: inline-flex; align-items: center; gap: 10px; background: linear-gradient(45deg, #ff007f, #9d00ff); color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-family: sans-serif; font-weight: bold; border: 2px solid #ff007f; box-shadow: 0 0 10px rgba(255,0,127,0.5); transition: 0.3s;">` +
    `\n  <img src="${btn.icon}" alt="icon" style="width: 24px; height: 24px; object-fit: cover; border-radius: 4px;">` +
    `\n  <span>${btn.text}</span>` +
    `\n</a>`;
}

function renderButtons() {
    buttonList.innerHTML = "";
    
    if (buttonsData.length === 0) {
        buttonList.innerHTML = `<p style="text-align:center; color:#666;">Belum ada button yang dibuat.</p>`;
        return;
    }

    buttonsData.forEach(btn => {
        const item = document.createElement('div');
        item.className = 'button-item';
        item.innerHTML = `
            <div class="button-info">
                <img src="${btn.icon}" alt="Icon">
                <div>
                    <strong>${btn.name}</strong>
                    <div style="font-size:11px; color:#aaa;">Teks: ${btn.text}</div>
                </div>
            </div>
            <div class="button-controls">
                <button class="btn-action btn-install" onclick="openInstall('${btn.id}')">Install</button>
                <button class="btn-action btn-edit" onclick="openEdit('${btn.id}')">Edit</button>
                <button class="btn-action btn-delete" onclick="triggerDelete('${btn.id}')">Hapus</button>
            </div>
        `;
        buttonList.appendChild(item);
    });
}

// Handler Global Aksi Baris List
window.openInstall = function(id) {
    const btn = buttonsData.find(b => b.id === id);
    if (btn) {
        embedCodeArea.value = generateEmbedHTML(btn);
        embedModal.style.display = 'flex';
    }
};

window.openEdit = function(id) {
    const btn = buttonsData.find(b => b.id === id);
    if (btn) {
        currentEditId = id;
        document.getElementById('modalTitle').innerText = "Edit Tombol";
        
        inputName.value = btn.name;
        inputText.value = btn.text;
        inputLink.value = btn.link;
        
        if (btn.icon && !btn.icon.startsWith('https://via.placeholder.com')) {
            base64IconData = btn.icon;
            iconPreview.src = btn.icon;
            iconPreviewContainer.classList.remove('hidden');
        } else {
            base64IconData = "";
            iconPreviewContainer.classList.add('hidden');
        }
        
        formModal.style.display = 'flex';
    }
};

window.triggerDelete = function(id) {
    currentDeleteId = id;
    deleteModal.style.display = 'flex';
};

// Inisialisasi Pertama Kali saat Aplikasi Dibuka
renderButtons();
