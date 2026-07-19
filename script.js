// State & Storage System
let buttons = JSON.parse(localStorage.getItem('daus_custom_buttons')) || [];

// DOM Elements
const formModal = document.getElementById('formModal');
const embedModal = document.getElementById('embedModal');
const buttonForm = document.getElementById('buttonForm');
const buttonList = document.getElementById('buttonList');
const modalTitle = document.getElementById('modalTitle');

// Inputs
const editIdInput = document.getElementById('editId');
const btnNameInput = document.getElementById('btnName');
const btnTextInput = document.getElementById('btnText');
const btnLinkInput = document.getElementById('btnLink');
const btnColorPreset = document.getElementById('btnColorPreset');
const customColorGroup = document.getElementById('customColorGroup');
const customBgInput = document.getElementById('customBg');
const customTextInput = document.getElementById('customText');

// Live Preview Element
const livePreviewBtn = document.getElementById('livePreviewBtn');

// Color Mappings Preset
const colorPresets = {
    red: { bg: '#ef5350', text: '#ffffff' },
    green: { bg: '#4caf50', text: '#ffffff' },
    blue: { bg: '#2196f3', text: '#ffffff' },
    black: { bg: '#000000', text: '#ffffff' },
    white: { bg: '#ffffff', text: '#000000' }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    renderButtons();
    setupEventListeners();
    updateLivePreview();
});

function setupEventListeners() {
    // Open Create Modal
    document.getElementById('btnOpenCreate').addEventListener('click', () => {
        openFormModal();
    });

    // Close Modals (Hanya lewat tombol Batal/Tutup sesuai aturan instruksi)
    document.getElementById('btnCloseForm').addEventListener('click', () => closeModal(formModal));
    document.getElementById('btnCloseEmbed').addEventListener('click', () => closeModal(embedModal));

    // Preset Color Visibility & Preview Updates
    btnColorPreset.addEventListener('change', (e) => {
        if (e.target.value === 'custom') {
            customColorGroup.style.display = 'block';
        } else {
            customColorGroup.style.display = 'none';
        }
        updateLivePreview();
    });

    // Inputs listener for live preview
    btnTextInput.addEventListener('input', updateLivePreview);
    customBgInput.addEventListener('input', updateLivePreview);
    customTextInput.addEventListener('input', updateLivePreview);

    // Form Submit (Save / Update)
    buttonForm.addEventListener('submit', handleFormSubmit);

    // Copy Embed Code Button
    document.getElementById('btnCopyEmbed').addEventListener('click', copyEmbedCode);
}

// Render Data ke UI
function renderButtons() {
    buttonList.innerHTML = '';
    if (buttons.length === 0) {
        buttonList.innerHTML = '<p style="color: var(--text-muted); text-align: center;">Belum ada tombol yang dibuat.</p>';
        return;
    }

    buttons.forEach(btn => {
        const item = document.createElement('div');
        item.className = 'button-item';
        item.innerHTML = `
            <div class="button-info">
                <h4>${escapeHTML(btn.name)}</h4>
                <p>Teks: "${escapeHTML(btn.text)}" | Aksi: ${escapeHTML(btn.link)}</p>
            </div>
            <div class="button-actions">
                <button class="btn-install" onclick="openEmbedModal('${btn.id}')">Install</button>
                <button class="btn-edit" onclick="editButton('${btn.id}')">Edit</button>
                <button class="btn-delete" onclick="deleteButton('${btn.id}')">Hapus</button>
            </div>
        `;
        buttonList.appendChild(item);
    });
}

// Live Preview Engine
function updateLivePreview() {
    const preset = btnColorPreset.value;
    let bg = '#ff007f';
    let text = '#ffffff';

    if (preset === 'custom') {
        bg = customBgInput.value;
        text = customTextInput.value;
    } else if (colorPresets[preset]) {
        bg = colorPresets[preset].bg;
        text = colorPresets[preset].text;
    }

    livePreviewBtn.innerText = btnTextInput.value || 'Contoh Tombol';
    livePreviewBtn.style.backgroundColor = bg;
    livePreviewBtn.style.color = text;
    livePreviewBtn.style.border = preset === 'white' ? '1px solid #ccc' : 'none';
    livePreviewBtn.style.padding = '10px 20px';
    livePreviewBtn.style.borderRadius = '5px';
    livePreviewBtn.style.cursor = 'pointer';
    livePreviewBtn.style.fontWeight = 'bold';
}

// Open Form Modal (Create Mode / Edit Mode)
function openFormModal(data = null) {
    buttonForm.reset();
    if (data) {
        modalTitle.innerText = "Edit Tombol";
        editIdInput.value = data.id;
        btnNameInput.value = data.name;
        btnTextInput.value = data.text;
        btnLinkInput.value = data.link;
        btnColorPreset.value = data.preset;
        
        if (data.preset === 'custom') {
            customColorGroup.style.display = 'block';
            customBgInput.value = data.customBg;
            customTextInput.value = data.customText;
        } else {
            customColorGroup.style.display = 'none';
        }
    } else {
        modalTitle.innerText = "Buat Tombol Baru";
        editIdInput.value = '';
        customColorGroup.style.display = 'none';
    }
    updateLivePreview();
    formModal.style.display = 'flex';
}

function closeModal(modalElement) {
    modalElement.style.display = 'none';
}

// Handle Save Data
function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = editIdInput.value || 'btn_' + Date.now();
    const name = btnNameInput.value;
    const text = btnTextInput.value;
    const link = btnLinkInput.value;
    const preset = btnColorPreset.value;
    const customBg = customBgInput.value;
    const customText = customTextInput.value;

    const buttonData = { id, name, text, link, preset, customBg, customText };

    if (editIdInput.value) {
        // Mode Edit Update
        buttons = buttons.map(b => b.id === id ? buttonData : b);
    } else {
        // Mode Baru
        buttons.push(buttonData);
    }

    saveData();
    closeModal(formModal);
    renderButtons();
}

// Edit Trigger
window.editButton = function(id) {
    const target = buttons.find(b => b.id === id);
    if (target) openFormModal(target);
};

// Delete System dengan Konfirmasi
window.deleteButton = function(id) {
    const confirmDelete = confirm("Apakah Anda yakin ingin menghapus tombol ini?");
    if (confirmDelete) {
        buttons = buttons.filter(b => b.id !== id);
        saveData();
        renderButtons();
    }
};

// Generate Embed Code Asli (Dioptimalkan agar Tidak Lag Menggunakan String Builder Sederhana)
window.openEmbedModal = function(id) {
    const btn = buttons.find(b => b.id === id);
    if (!btn) return;

    let bg = '#ff007f';
    let text = '#ffffff';

    if (btn.preset === 'custom') {
        bg = btn.customBg;
        text = btn.customText;
    } else if (colorPresets[btn.preset]) {
        bg = colorPresets[btn.preset].bg;
        text = colorPresets[btn.preset].text;
    }

    const borderStyle = btn.preset === 'white' ? 'border:1px solid #ccc;' : 'border:none;';

    // HTML asli yang siap dipasang di situs mana saja secara eksternal
    const rawHTML = `<a href="${escapeHTML(btn.link)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;text-decoration:none;background-color:${bg};color:${text};padding:10px 20px;font-family:'Segoe UI',Arial,sans-serif;font-weight:bold;border-radius:5px;${borderStyle}box-shadow:0 2px 5px rgba(0,0,0,0.2);transition:all 0.2s ease;" onmouseover="this.style.opacity='0.9'" onmouseout="this.style.opacity='1'">\n  ${escapeHTML(btn.text)}\n</a>`;

    document.getElementById('embedTextArea').value = rawHTML;
    embedModal.style.display = 'flex';
};

// Copy System
function copyEmbedCode() {
    const textArea = document.getElementById('embedTextArea');
    textArea.select();
    textArea.setSelectionRange(0, 99999); // Mobile
    navigator.clipboard.writeText(textArea.value);
    alert('Embed code berhasil disalin ke clipboard!');
}

// Storage Save
function saveData() {
    localStorage.setItem('daus_custom_buttons', JSON.stringify(buttons));
}

// Helper Sanitasi input HTML mencegah XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}
