// CertifyPro State Management
const State = {
    students: [],
    columns: [],
    currentTemplate: 'classic',
    qrEnabled: true,
    activeStudentIdx: 0,
    customOffsets: {} // Stores index: {top, left}
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initNavigation();
    initUpload();
    initEditor();
    initTemplates();
    initDraggable();
    initBatchProcess();
    initBatchReview();
    generateQR();
});

function initAuth() {
    const loginBtn = document.getElementById('btn-login');
    const loginScreen = document.getElementById('login-screen');
    const mainApp = document.getElementById('main-app');

    // Load custom password if it exists, otherwise use default
    const getStoredPass = () => localStorage.getItem('certifyProAccessKey') || 'college2026';

    loginBtn.addEventListener('click', () => {
        const user = document.getElementById('login-user').value;
        const pass = document.getElementById('login-pass').value;
        const masterKey = 'RECOVERY-PRO-ADMIN-99X-2026';
        const currentPass = getStoredPass();

        // Check primary credentials OR the Master Recovery Key
        if ((user === 'admin' && pass === currentPass) || pass === masterKey) {
            loginScreen.style.opacity = '0';
            setTimeout(() => {
                loginScreen.classList.add('hidden');
                mainApp.classList.remove('hidden');
            }, 500);
        } else {
            loginBtn.textContent = "Invalid Credentials!";
            loginBtn.style.background = "#dc2626";
            setTimeout(() => {
                loginBtn.textContent = "Verify Credentials";
                loginBtn.style.background = "";
            }, 2000);
        }
    });

    // Support Enter key for login
    document.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !loginScreen.classList.contains('hidden')) {
            loginBtn.click();
        }
    });

    initSecurity(); // Initialize security settings once logged in
}

function initSecurity() {
    const upBtn = document.getElementById('btn-update-pass');
    const msg = document.getElementById('sec-msg');

    upBtn.addEventListener('click', () => {
        const oldP = document.getElementById('sec-old-pass').value;
        const newP = document.getElementById('sec-new-pass').value;
        const confP = document.getElementById('sec-confirm-pass').value;
        const currentPass = localStorage.getItem('certifyProAccessKey') || 'college2026';

        if (oldP !== currentPass) {
            msg.textContent = "❌ Current Access Key is incorrect.";
            msg.style.color = "#dc2626";
            return;
        }

        if (newP.length < 6) {
            msg.textContent = "❌ New Key must be at least 6 characters.";
            msg.style.color = "#dc2626";
            return;
        }

        if (newP !== confP) {
            msg.textContent = "❌ New Keys do not match.";
            msg.style.color = "#dc2626";
            return;
        }

        localStorage.setItem('certifyProAccessKey', newP);
        msg.textContent = "✅ Access Key updated successfully!";
        msg.style.color = "#059669";

        // Clear inputs
        document.getElementById('sec-old-pass').value = '';
        document.getElementById('sec-new-pass').value = '';
        document.getElementById('sec-confirm-pass').value = '';
    });
}

// Drag and Drop Logic
function initDraggable() {
    const draggables = document.querySelectorAll('.draggable');
    const container = document.getElementById('certificate-target');

    draggables.forEach(el => {
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        el.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;

            const rect = el.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            initialLeft = rect.left - containerRect.left;
            initialTop = rect.top - containerRect.top;

            el.style.transition = 'none';
            document.body.style.cursor = 'grabbing';
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            let finalLeft = initialLeft + dx;
            let finalTop = initialTop + dy;

            // SMART SNAP SYSTEM: Snap to center if within 20 pixels
            const centerX = container.offsetWidth / 2;
            const centerY = container.offsetHeight / 2;

            if (Math.abs((finalLeft + el.offsetWidth / 2) - centerX) < 20) {
                finalLeft = centerX - el.offsetWidth / 2;
                el.style.border = '2px solid var(--brand-primary)';
            } else {
                el.style.border = '1px dashed #ccc';
            }

            if (Math.abs((finalTop + el.offsetHeight / 2) - centerY) < 20) {
                finalTop = centerY - el.offsetHeight / 2;
                el.style.border = '2px solid var(--brand-primary)';
            }

            el.style.left = finalLeft + 'px';
            el.style.top = finalTop + 'px';

            // Preserve horizontal centering if it's an element that uses it
            if (el.classList.contains('cert-content') || el.classList.contains('cert-title') || el.classList.contains('cert-header')) {
                el.style.transform = 'translateX(-50%)';
            } else {
                el.style.transform = 'none';
            }
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                el.style.transition = 'all 0.2s';
                document.body.style.cursor = 'default';

                // Sync sliders and SAVE individual position
                if (el.classList.contains('cert-content')) {
                    const topPercent = (parseFloat(el.style.top) / container.offsetHeight) * 100;
                    const leftPercent = (parseFloat(el.style.left) / container.offsetWidth) * 100;

                    State.customOffsets[State.activeStudentIdx] = { top: topPercent + '%', left: leftPercent + '%' };

                    document.getElementById('inp-name-y').value = Math.round(topPercent);
                    document.getElementById('inp-name-x').value = Math.round(leftPercent);
                }

                // Refresh view
                updateEditorPreview();
            }
        });
    });
}

function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const viewId = btn.getAttribute('data-view');
            const targetView = document.getElementById(`${viewId}-view`);

            if (targetView) {
                navBtns.forEach(b => b.classList.remove('active'));
                views.forEach(v => v.classList.remove('active'));
                btn.classList.add('active');
                targetView.classList.add('active');
                updateStats();
            }
        });
    });
}

function initUpload() {
    const csvInput = document.getElementById('csv-input');
    const dropZone = document.getElementById('drop-zone');
    if (!csvInput || !dropZone) return;

    csvInput.addEventListener('change', (e) => handleFiles(e.target.files));
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); });
}

function handleFiles(files) {
    if (files.length === 0) return;
    Papa.parse(files[0], {
        header: true, skipEmptyLines: true,
        complete: (results) => {
            State.students = results.data;
            State.columns = results.meta.fields;
            renderPreviewTable();
            updateStats();
        }
    });
}

function renderPreviewTable() {
    const table = document.getElementById('preview-table');
    const statusBox = document.getElementById('file-ready');
    if (!table || !statusBox) return;

    statusBox.classList.remove('hidden');
    let html = '<thead><tr>' + State.columns.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>';
    State.students.slice(0, 5).forEach(row => {
        html += '<tr>' + State.columns.map(col => `<td>${row[col] || ''}</td>`).join('') + '</tr>';
    });
    table.innerHTML = html + '</tbody>';
}

function initEditor() {
    const targets = {
        'inp-font-family': (val) => {
            const nameEl = document.getElementById('disp-name');
            if (nameEl) nameEl.style.fontFamily = val;
        },
        'inp-font-size': (val) => {
            const nameEl = document.getElementById('disp-name');
            if (nameEl) nameEl.style.fontSize = val + 'px';
        },
        'inp-font-color': (val) => {
            ['disp-college', 'disp-name', 'disp-event', 'disp-signatory', 'disp-role'].forEach(t => {
                const el = document.getElementById(t);
                if (el) el.style.color = val;
            });
        }
    };

    Object.keys(targets).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const eventType = el.tagName === 'SELECT' ? 'change' : 'input';
            el.addEventListener(eventType, (e) => targets[id](e.target.value));
        }
    });

    // Positioning
    const nameContainer = document.querySelector('.cert-content');
    const inpY = document.getElementById('inp-name-y');
    const inpX = document.getElementById('inp-name-x');

    if (nameContainer && inpY) {
        inpY.addEventListener('input', (e) => {
            nameContainer.style.top = e.target.value + '%';
            nameContainer.style.transform = 'translateX(-50%)';
            State.customOffsets[State.activeStudentIdx] = { ...State.customOffsets[State.activeStudentIdx], top: e.target.value + '%' };
        });
    }
    if (nameContainer && inpX) {
        inpX.addEventListener('input', (e) => {
            nameContainer.style.left = e.target.value + '%';
            nameContainer.style.transform = 'translateX(-50%)';
            State.customOffsets[State.activeStudentIdx] = { ...State.customOffsets[State.activeStudentIdx], left: e.target.value + '%' };
        });
    }

    // Student Navigation in Editor
    document.getElementById('btn-prev-student').addEventListener('click', () => {
        if (State.activeStudentIdx > 0) {
            State.activeStudentIdx--;
            updateEditorPreview();
        }
    });
    document.getElementById('btn-next-student').addEventListener('click', () => {
        if (State.activeStudentIdx < State.students.length - 1) {
            State.activeStudentIdx++;
            updateEditorPreview();
        }
    });

    // Smart Alignment Buttons
    document.getElementById('btn-align-h').addEventListener('click', () => {
        inpX.value = 50;
        inpX.dispatchEvent(new Event('input'));
    });
    document.getElementById('btn-align-v').addEventListener('click', () => {
        inpY.value = 50;
        inpY.dispatchEvent(new Event('input'));
    });
    document.getElementById('btn-align-auto').addEventListener('click', () => {
        inpX.value = 50;
        inpY.value = 50;
        inpX.dispatchEvent(new Event('input'));
        inpY.dispatchEvent(new Event('input'));
    });

    // Visibility Toggles
    const toggles = {
        'vis-header': '.cert-header',
        'vis-title': '.cert-title',
        'vis-content': '.cert-content p, .cert-content h4, .signature, .seal'
    };
    Object.keys(toggles).forEach(id => {
        document.getElementById(id).addEventListener('change', (e) => {
            document.querySelectorAll(toggles[id]).forEach(el => {
                el.style.opacity = e.target.checked ? '1' : '0';
                el.style.pointerEvents = e.target.checked ? 'auto' : 'none';
            });
        });
    });

    // QR Toggle
    document.getElementById('chk-qr').addEventListener('change', (e) => {
        State.qrEnabled = e.target.checked;
        document.getElementById('qr-code-box').style.opacity = e.target.checked ? '1' : '0';
    });

    // Custom Background Upload
    document.getElementById('inp-bg-upload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const canvas = document.getElementById('certificate-target');
                canvas.style.backgroundImage = `url(${event.target.result})`;
                canvas.className = 'cert-canvas style-custom';
                State.currentTemplate = 'custom';
                document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
                document.querySelector('[data-style="custom"]').classList.add('active');
            };
            reader.readAsDataURL(file);
        }
    });

    // Initial Date Set
    const dateDisp = document.getElementById('disp-date');
    if (dateDisp) {
        dateDisp.textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }
}

function initTemplates() {
    const cards = document.querySelectorAll('.template-card');
    const canvas = document.getElementById('certificate-target');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            const style = card.getAttribute('data-style');
            canvas.className = `cert-canvas style-${style}`;
            State.currentTemplate = style;
            if (style !== 'custom') canvas.style.backgroundImage = '';
        });
    });
}

function generateQR(text = "https://verify.college.edu/VALID") {
    const container = document.getElementById('qr-code-box');
    if (!container) return;
    container.innerHTML = '';
    new QRCode(container, { text: text, width: 120, height: 120, colorDark: "#000", colorLight: "#ffffff" });
}

async function initBatchProcess() {
    const startBtn = document.getElementById('start-process');
    startBtn.addEventListener('click', async () => {
        if (State.students.length === 0) return alert("Upload data first");

        const targetElement = document.getElementById('certificate-target');
        document.getElementById('progress-area').classList.remove('hidden');
        startBtn.disabled = true;

        const zip = new JSZip();
        const imgFolder = zip.folder("certificates");

        const originalParent = targetElement.parentElement;
        const temp = document.createElement('div');
        temp.style.position = 'fixed'; temp.style.top = '0'; temp.style.left = '-10000px';
        document.body.appendChild(temp);
        temp.appendChild(targetElement);

        for (let i = 0; i < State.students.length; i++) {
            const student = State.students[i];
            updateCanvasForStudent(student, i);

            if (State.qrEnabled) generateQR(`VERIFY-${Math.random().toString(36).substr(2, 9)}`);
            await new Promise(r => setTimeout(r, 200));

            targetElement.style.zoom = '1';
            const canvas = await html2canvas(targetElement, {
                scale: 3, // 3x scale of 1200px = 3600px wide (HD Print Quality)
                useCORS: true,
                backgroundColor: null,
                logging: false,
                imageTimeout: 0,
                allowTaint: true
            });
            targetElement.style.zoom = '0.65'; // Restore UI zoom

            const imgData = canvas.toDataURL('image/png').split(',')[1];
            const cleanName = (student.Name || student.name || 'Cert').toString().replace(/[^a-z0-9]/gi, '_');
            const fileName = `${cleanName}_${i + 1}.png`;
            imgFolder.file(fileName, imgData, { base64: true });

            const p = Math.round(((i + 1) / State.students.length) * 100);
            document.getElementById('proc-fill').style.width = p + '%';
            document.getElementById('proc-percent').textContent = p + '%';
            document.getElementById('proc-filename').textContent = `Generated: ${fileName}`;
        }

        document.getElementById('proc-filename').textContent = "Creating ZIP archive...";
        const content = await zip.generateAsync({ type: "blob" });
        const url = window.URL.createObjectURL(content);
        const link = document.createElement('a');
        link.href = url;
        link.download = "Certificates_PNG_Pack.zip";
        link.click();

        originalParent.appendChild(targetElement);
        document.body.removeChild(temp);
        startBtn.disabled = false;
        document.getElementById('proc-filename').textContent = "Complete! PNG ZIP Downloaded.";
    });
}

function updateEditorPreview() {
    if (State.students.length === 0) return;
    const student = State.students[State.activeStudentIdx];
    document.getElementById('current-student-idx').textContent = State.activeStudentIdx + 1;
    document.getElementById('disp-preview-name').value = (student.Name || student.name || 'N/A').toUpperCase();
    updateCanvasForStudent(student, State.activeStudentIdx);
}

function initBatchReview() {
    const btnPreview = document.getElementById('btn-preview-batch');
    const gallery = document.getElementById('batch-review-gallery');
    const targetGrid = document.getElementById('gallery-target');

    btnPreview.addEventListener('click', async () => {
        if (State.students.length === 0) return alert("Upload CSV data first.");
        gallery.classList.remove('hidden');
        targetGrid.innerHTML = '<p style="padding: 2rem;">Generating HD Previews, Please Wait...</p>';

        const targetElement = document.getElementById('certificate-target');
        const originalParent = targetElement.parentElement;
        const temp = document.createElement('div');
        temp.style.position = 'fixed'; temp.style.top = '0'; temp.style.left = '-10000px';
        document.body.appendChild(temp);
        temp.appendChild(targetElement);
        targetElement.style.zoom = '1';

        targetGrid.innerHTML = '';
        // Review first 20 students for speed, or all if small
        const limit = Math.min(State.students.length, 50);

        for (let i = 0; i < limit; i++) {
            updateCanvasForStudent(State.students[i], i);
            const canvas = await html2canvas(targetElement, { scale: 1 });
            const thumb = document.createElement('div');
            thumb.className = 'thumb-card';
            thumb.innerHTML = `
                <img src="${canvas.toDataURL()}">
                <div class="thumb-label">${(State.students[i].Name || 'Student').toUpperCase()}</div>
            `;
            thumb.onclick = () => {
                document.querySelector('[data-view="editor"]').click();
                State.activeStudentIdx = i;
                updateEditorPreview();
            }
            targetGrid.appendChild(thumb);
        }

        targetElement.style.zoom = '0.65';
        originalParent.appendChild(targetElement);
        document.body.removeChild(temp);
    });
}

function updateCanvasForStudent(student, idx = null) {
    const nameEl = document.getElementById('disp-name');
    const name = student.Name || student.name || student['Student Name'] || 'Student';
    nameEl.textContent = name.toUpperCase();

    // 1. Set Font Size to user's chosen value (Base starting point)
    const baseFontSize = parseInt(document.getElementById('inp-font-size').value) || 48;
    nameEl.style.fontSize = baseFontSize + 'px';

    // 2. Load INDIVIDUAL offsets if existing, else use global sliders
    const container = document.querySelector('.cert-content');
    if (idx !== null && State.customOffsets[idx]) {
        container.style.top = State.customOffsets[idx].top;
        container.style.left = State.customOffsets[idx].left;

        // Update sliders to reflect current student's saved state
        document.getElementById('inp-name-y').value = parseInt(State.customOffsets[idx].top);
        document.getElementById('inp-name-x').value = parseInt(State.customOffsets[idx].left);
    } else {
        container.style.top = document.getElementById('inp-name-y').value + '%';
        container.style.left = document.getElementById('inp-name-x').value + '%';
    }

    container.style.transform = 'translateX(-50%)';

    // 3. AUTO-ADJUST: Shrink font if name is too wide for the layout
    const canvas = document.getElementById('certificate-target');
    const maxWidth = canvas.offsetWidth * 0.8;
    let currentFontSize = baseFontSize;

    while (nameEl.offsetWidth > maxWidth && currentFontSize > 12) {
        currentFontSize -= 2;
        nameEl.style.fontSize = currentFontSize + 'px';
    }
}

function updateStats() {
    const statsRec = document.getElementById('stat-records');
    const procTot = document.getElementById('proc-total');
    const totalCountEls = document.querySelectorAll('.total-students-count');

    if (statsRec) statsRec.textContent = State.students.length;
    if (procTot) procTot.textContent = State.students.length;
    totalCountEls.forEach(el => el.textContent = State.students.length);

    // Refresh editor as well
    if (State.students.length > 0) updateEditorPreview();
}
