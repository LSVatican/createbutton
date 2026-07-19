// Database State (Local Storage)
let buttonsData = JSON.parse(localStorage.getItem('daus_generator_buttons')) || [];
let currentIconBase64 = "";

// DOM Elements
const buttonContainer = document.getElementById('buttonContainer');
const formModal = document.getElementById('formModal');
const embedModal = document.getElementById('embedModal');
const buttonForm = document.getElementById('buttonForm');
const modalTitle = document.getElementById('modalTitle');
const editIndexField = document.getElementById('editIndex');

// Form Input Elements
const btnNameInput = document.getElementById('btnName');
const btnTextInput = document.getElementById('btnText');
const btnLinkInput = document.getElementById('btnLink');
const btnIconInput = document.getElementById('btnIcon');
const iconPreviewContainer = document.getElementById('iconPreviewContainer');
const iconPreview = document.getElementById('iconPreview');
const btnClearIcon = document.getElementById('btnClearIcon');

// Textarea & Action Embed
const embedTextArea = document.getElementById('embedTextArea');
const btnCopyEmbed = document.getElementById('btnCopyEmbed');

// Init
document.addEventListener('DOMContentLoaded', renderButtonList);

// Open Modal For Create
document.getElementById('btnOpenCreate').addEventListener('click', () => {
    resetForm();
    modalTitle.innerText = "Buat Tombol Baru";
    openModal(formModal);
});

// Close Modals
document.getElementById('btnCloseForm').addEventListener('click', () => closeModal(formModal));
document.getElementById('btnCloseEmbed').addEventListener('click', () => closeModal(embedModal));

// Pastikan Pop up TIDAK BISA ditutup dengan mengklik area kosong/background hitam luar
[formModal, embedModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            // Dibiarkan kosong agar tidak menutup secara tidak sengaja sesuai aturan ledger
            e.stopPropagation();
        }
    });
});

// Handle Mengunggah Icon Gambar & Mengubah ke Base64 (Disimpan Lokal)
btnIconInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentIconBase64 = event.target.result;
            iconPreview.src = currentIconBase64;
            iconPreviewContainer.classList.remove('hide');
        };
        reader.readAsDataURL(file);
    }
});

// Sistem close/hapus gambar yang sedang di-upload
btnClearIcon.addEventListener('click', () => {
    currentIconBase64 = "";
    btnIconInput.value = "";
    iconPreview.src = "";
    iconPreviewContainer.classList.add('hide');
});

// Simpan Data / Publikasikan (Create & Update)
buttonForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const buttonObj = {
        name: btnNameInput.value.trim(),
        text: btnTextInput.value.trim(),
        link: btnLinkInput.value.trim(),
        icon: currentIconBase64 // Menyimpan data gambar base64
    };

    const editIndex = editIndexField.value;

    if (editIndex !== "") {
        // Edit Mode
        buttonsData[editIndex] = buttonObj;
    } else {
        // Create Mode
        buttonsData.push(buttonObj);
    }

    saveToStorage();
    renderButtonList();
    closeModal(formModal);
});

// Render List Utama ke Dashboard
function renderButtonList() {
    buttonContainer.innerHTML = "";
    
    if (buttonsData.length === 0) {
        buttonContainer.innerHTML = `<p style="color:#777; text-align:center;">Belum ada tombol terpublikasi.</p>`;
        return;
    }

    buttonsData.forEach((btn, index) => {
        const item = document.createElement('div');
        item.className = 'button-item';

        // Tampilan icon di kiri jika ada gambar
        const iconHtml = btn.icon ? `<img src="${btn.icon}" alt="Icon">` : '';

        item.innerHTML = `
            <div class="item-left">
                <div class="item-info">
                    <h4>${escapeHtml(btn.name)}</h4>
                    <span>Aksi: ${escapeHtml(btn.link)}</span>
                </div>
                <div class="preview-zone">
                    <a href="#" class="preview-btn-render" style="background:#007bff;">
                        ${iconHtml} <span>${escapeHtml(btn.text)}</span>
                    </a>
                </div>
            </div>
            <div class="item-actions">
                <button class="btn-success" onclick="openEmbedModal(${index})">📥 Install</button>
                <button class="btn-primary" onclick="openEditModal(${index})">📝 Edit</button>
                <button class="btn-danger" onclick="deleteButton(${index})">🗑️ Hapus</button>
            </div>
        `;
        buttonContainer.appendChild(item);
    });
}

// Open Modal Edit dengan Data Terisi
window.openEditModal = function(index) {
    resetForm();
    const data = buttonsData[index];
    
    modalTitle.innerText = "Edit Sistem Tombol";
    editIndexField.value = index;
    btnNameInput.value = data.name;
    btnTextInput.value = data.text;
    btnLinkInput.value = data.link;
    
    if (data.icon) {
        currentIconBase64 = data.icon;
        iconPreview.src = data.icon;
        iconPreviewContainer.classList.remove('hide');
    }
    
    openModal(formModal);
};

// Generasi HTML Embed Asli tanpa lag & Membuka Pop up
window.openEmbedModal = function(index) {
    const data = buttonsData[index];
    
    // Optimasi performa: Icon diubah ke inline image base64 hanya jika diunggah.
    const embedIconHtml = data.icon ? `<img src="${data.icon}" alt="Icon" style="width:20px; height:20px; object-fit:cover; margin-right:8px; border-radius:2px; vertical-align:middle;">` : '';
    
    // HTML Mentah/Asli siap tempel di website target manapun
    const rawHtmlCode = `<a href="${data.link}" target="_blank" class="daus-custom-btn" style="display:inline-flex; align-items:center; justify-content:center; padding:10px 20px; background-color:#007bff; color:#ffffff; font-family:sans-serif; font-size:16px; font-weight:bold; text-decoration:none; border-radius:5px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); transition: opacity 0.2s;">${embedIconHtml}<span>${data.text}</span></a>`;

    embedTextArea.value = rawHtmlCode;
    openModal(embedModal);
};

// Salin Embed Code ke Clipboard
btnCopyEmbed.addEventListener('click', () => {
    embedTextArea.select();
    embedTextArea.setSelectionRange(0, 99999); // Untuk perangkat mobile
    navigator.clipboard.writeText(embedTextArea.value)
        .then(() => alert('Embed HTML berhasil disalin!'))
        .catch(() => alert('Gagal menyalin text.'));
});

// Hapus Button dengan Sistem Konfirmasi
window.deleteButton = function(index) {
    const konfirmasi = confirm(`Apakah Anda yakin ingin menghapus tombol "${buttonsData[index].name}"?`);
    if (konfirmasi) {
        buttonsData.splice(index, 1);
        saveToStorage();
        renderButtonList();
    }
};

// Helper Utility Functions
function openModal(modalTarget) { modalTarget.classList.add('show'); }
function closeModal(modalTarget) { modalTarget.classList.remove('show'); }

function resetForm() {
    buttonForm.reset();
    editIndexField.value = "";
    currentIconBase64 = "";
    iconPreview.src = "";
    iconPreviewContainer.classList.add('hide');
}

function saveToStorage() {
    localStorage.setItem('daus_generator_buttons', JSON.stringify(buttonsData));
}

function escapeHtml(string) {
    return String(string).replace(/[&<>"'`=\/]/g, function (s) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '=': '&#x3D;' }[s];
    });
}
