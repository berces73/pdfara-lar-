// ==================== GLOBAL STATE ====================
const { PDFDocument, rgb, degrees } = PDFLib;

// Daily usage tracking (20 işlem)
const DAILY_LIMIT = 20;
let usageData = {
    count: 0,
    date: new Date().toDateString(),
    history: []
};

// Load usage from localStorage
function loadUsage() {
    const saved = localStorage.getItem('pdfMerkeziUsage');
    if (saved) {
        const data = JSON.parse(saved);
        if (data.date !== new Date().toDateString()) {
            usageData = {
                count: 0,
                date: new Date().toDateString(),
                history: []
            };
        } else {
            usageData = data;
        }
    }
    updateUsageDisplay();
}

function saveUsage() {
    localStorage.setItem('pdfMerkeziUsage', JSON.stringify(usageData));
    updateUsageDisplay();
}

function updateUsageDisplay() {
    const remaining = DAILY_LIMIT - usageData.count;
    document.getElementById('remaining-uses').textContent = Math.max(0, remaining);
}

function incrementUsage(toolName) {
    if (usageData.count >= DAILY_LIMIT) {
        openLimitModal();
        return false;
    }
    
    usageData.count++;
    usageData.history.push({
        tool: toolName,
        timestamp: new Date().toISOString()
    });
    saveUsage();
    return true;
}

loadUsage();

// ==================== NAVIGATION FILTERING ====================
document.querySelectorAll('.main-nav .nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        document.querySelectorAll('.main-nav .nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        const category = link.dataset.category;
        filterTools(category);
    });
});

function filterTools(category) {
    const cards = document.querySelectorAll('.tool-card');
    
    cards.forEach(card => {
        if (category === 'all') {
            card.style.display = 'block';
        } else {
            card.style.display = card.dataset.category === category ? 'block' : 'none';
        }
    });
    
    scrollToTop();
}

// ==================== MODALS ====================
function openUpgradeModal() {
    document.getElementById('upgrade-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeUpgradeModal() {
    document.getElementById('upgrade-modal').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function openLimitModal() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const diff = tomorrow - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    document.getElementById('reset-time').textContent = `${hours} saat ${minutes} dakika`;
    document.getElementById('limit-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeLimitModal() {
    document.getElementById('limit-modal').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// ==================== SCROLL FUNCTIONS ====================
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToSection(id) {
    const element = document.getElementById(id);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ==================== TOOL WORKSPACE ====================
let currentTool = null;
let uploadedFiles = [];
let currentRotation = 0;

function openTool(toolName) {
    currentTool = toolName;
    uploadedFiles = [];
    currentRotation = 0;
    
    const mainPage = document.getElementById('main-page');
    const workspace = document.getElementById('workspace');
    const title = document.getElementById('workspace-title');
    const content = document.getElementById('workspace-content');
    
    const titles = {
        'merge': 'PDF Birleştir',
        'split': 'PDF Böl',
        'compress': 'PDF Sıkıştır',
        'pdf-to-word': 'PDF → Word',
        'word-to-pdf': 'Word → PDF',
        'pdf-to-excel': 'PDF → Excel',
        'excel-to-pdf': 'Excel → PDF',
        'pdf-to-ppt': 'PDF → PowerPoint',
        'ppt-to-pdf': 'PowerPoint → PDF',
        'pdf-to-jpg': 'PDF → JPG',
        'jpg-to-pdf': 'JPG → PDF',
        'rotate': 'PDF Döndür',
        'watermark': 'Filigran Ekle',
        'page-numbers': 'Sayfa Numarası',
        'unlock': 'Kilidi Aç',
        'protect': 'PDF Koruma',
        'sign': 'PDF İmzala',
        'delete-pages': 'Sayfa Sil',
        'repair': 'PDF Onar',
        'ocr': 'OCR PDF'
    };
    
    title.textContent = titles[toolName] || 'PDF Aracı';
    mainPage.style.display = 'none';
    workspace.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    
    buildToolInterface(toolName, content);
}

function closeWorkspace() {
    const mainPage = document.getElementById('main-page');
    const workspace = document.getElementById('workspace');
    
    mainPage.style.display = 'block';
    workspace.classList.add('hidden');
    document.body.style.overflow = 'auto';
    
    uploadedFiles = [];
    currentTool = null;
    
    scrollToTop();
}

function buildToolInterface(tool, container) {
    const builders = {
        'merge': buildMergeInterface,
        'split': buildSplitInterface,
        'compress': buildCompressInterface,
        'pdf-to-jpg': buildPdfToJpgInterface,
        'jpg-to-pdf': buildJpgToPdfInterface,
        'rotate': buildRotateInterface,
        'watermark': buildWatermarkInterface,
        'page-numbers': buildPageNumbersInterface,
        'unlock': buildUnlockInterface,
        'protect': buildProtectInterface,
        'delete-pages': buildDeletePagesInterface,
        'repair': buildRepairInterface
    };
    
    const builder = builders[tool];
    if (builder) {
        builder(container);
    } else {
        buildComingSoonInterface(container, tool);
    }
}

function buildComingSoonInterface(container, tool) {
    container.innerHTML = `
        <div class="result">
            <i class="fas fa-rocket" style="font-size: 5rem; color: var(--primary); margin-bottom: 1.5rem;"></i>
            <h3>Yakında Geliyor!</h3>
            <p style="color: var(--text-gray); margin: 1.5rem 0; font-size: 1.125rem;">Bu özellik şu anda geliştirme aşamasındadır. Diğer araçları kullanabilirsiniz.</p>
            <button class="btn-primary" onclick="closeWorkspace()">Ana Sayfaya Dön</button>
        </div>
    `;
}

// ==================== INTERFACE BUILDERS ====================
function buildMergeInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-merge">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">PDF Dosyalarını Seçin</label>
            <p class="upload-hint">Birden fazla dosya seçebilirsiniz (sürükle-bırak yapabilirsiniz)</p>
            <input type="file" id="file-merge" accept=".pdf" multiple>
        </div>
        <div id="file-list-merge" class="file-list"></div>
        <button id="btn-merge" class="btn-primary hidden">PDF'leri Birleştir</button>
        <div id="result-merge" class="result hidden"></div>
    `;
    setupFileUpload('merge', true);
}

function buildSplitInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-split">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">PDF Dosyası Seçin</label>
            <p class="upload-hint">Bölmek istediğiniz PDF'i yükleyin</p>
            <input type="file" id="file-split" accept=".pdf">
        </div>
        <button id="btn-split" class="btn-primary hidden">Her Sayfayı Ayır</button>
        <div id="result-split" class="result hidden"></div>
    `;
    setupFileUpload('split', false);
}

function buildCompressInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-compress">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">PDF Dosyası Seçin</label>
            <p class="upload-hint">Sıkıştırmak istediğiniz PDF'i yükleyin</p>
            <input type="file" id="file-compress" accept=".pdf">
        </div>
        <button id="btn-compress" class="btn-primary hidden">PDF'i Sıkıştır</button>
        <div id="result-compress" class="result hidden"></div>
    `;
    setupFileUpload('compress', false);
}

function buildPdfToJpgInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-pdf-to-jpg">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">PDF Dosyası Seçin</label>
            <p class="upload-hint">JPG'ye dönüştürmek istediğiniz PDF</p>
            <input type="file" id="file-pdf-to-jpg" accept=".pdf">
        </div>
        <button id="btn-pdf-to-jpg" class="btn-primary hidden">JPG'ye Dönüştür</button>
        <div id="result-pdf-to-jpg" class="result hidden"></div>
    `;
    setupFileUpload('pdf-to-jpg', false);
}

function buildJpgToPdfInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-jpg-to-pdf">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">Resim Dosyaları Seçin</label>
            <p class="upload-hint">JPG, PNG veya diğer resim formatları (birden fazla seçebilirsiniz)</p>
            <input type="file" id="file-jpg-to-pdf" accept="image/*" multiple>
        </div>
        <div id="file-list-jpg-to-pdf" class="file-list"></div>
        <button id="btn-jpg-to-pdf" class="btn-primary hidden">PDF Oluştur</button>
        <div id="result-jpg-to-pdf" class="result hidden"></div>
    `;
    setupFileUpload('jpg-to-pdf', true, true);
}

function buildRotateInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-rotate">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">PDF Dosyası Seçin</label>
            <p class="upload-hint">Döndürmek istediğiniz PDF</p>
            <input type="file" id="file-rotate" accept=".pdf">
        </div>
        <div id="preview-rotate" class="hidden" style="margin: 2rem 0; text-align: center;">
            <canvas id="canvas-rotate" style="max-width: 100%; border-radius: 1rem; box-shadow: var(--shadow-lg);"></canvas>
            <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 1.5rem; flex-wrap: wrap;">
                <button onclick="rotatePreview(-90)" style="padding: 1rem 1.5rem; background: var(--primary); color: white; border: none; border-radius: 0.75rem; font-weight: 700; cursor: pointer; font-size: 1rem;">
                    <i class="fas fa-undo"></i> 90° Sola
                </button>
                <button onclick="rotatePreview(90)" style="padding: 1rem 1.5rem; background: var(--primary); color: white; border: none; border-radius: 0.75rem; font-weight: 700; cursor: pointer; font-size: 1rem;">
                    <i class="fas fa-redo"></i> 90° Sağa
                </button>
            </div>
        </div>
        <button id="btn-rotate" class="btn-primary hidden">Döndürülmüş PDF'i Kaydet</button>
        <div id="result-rotate" class="result hidden"></div>
    `;
    setupFileUpload('rotate', false);
}

function buildWatermarkInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-watermark">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">PDF Dosyası Seçin</label>
            <p class="upload-hint">Filigran eklemek istediğiniz PDF</p>
            <input type="file" id="file-watermark" accept=".pdf">
        </div>
        <div id="controls-watermark" class="hidden" style="background: var(--bg); padding: 1.5rem; border-radius: 1rem; margin: 2rem 0;">
            <label style="display: block; font-weight: 700; margin-bottom: 0.75rem; font-size: 1.125rem;">Filigran Metni:</label>
            <input type="text" id="watermark-text" placeholder="TASLAK" value="TASLAK" style="width: 100%; padding: 1rem; border: 2px solid var(--border); border-radius: 0.75rem; font-size: 1.125rem;">
        </div>
        <button id="btn-watermark" class="btn-primary hidden">Filigran Ekle</button>
        <div id="result-watermark" class="result hidden"></div>
    `;
    setupFileUpload('watermark', false);
}

function buildPageNumbersInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-page-numbers">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">PDF Dosyası Seçin</label>
            <p class="upload-hint">Sayfa numarası eklemek istediğiniz PDF</p>
            <input type="file" id="file-page-numbers" accept=".pdf">
        </div>
        <button id="btn-page-numbers" class="btn-primary hidden">Sayfa Numarası Ekle</button>
        <div id="result-page-numbers" class="result hidden"></div>
    `;
    setupFileUpload('page-numbers', false);
}

function buildUnlockInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-unlock">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">Şifreli PDF Seçin</label>
            <p class="upload-hint">Kilidini açmak istediğiniz PDF</p>
            <input type="file" id="file-unlock" accept=".pdf">
        </div>
        <button id="btn-unlock" class="btn-primary hidden">Kilidi Aç</button>
        <div id="result-unlock" class="result hidden"></div>
    `;
    setupFileUpload('unlock', false);
}

function buildProtectInterface(container) {
    container.innerHTML = `
        <div class="upload-area" id="upload-protect">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <label class="upload-label">PDF Dosyası Seçin</label>
            <p class="upload-hint">Şifrelemek istediğiniz PDF</p>
            <input type="file" id="file-protect" accept=".pdf">
        </div>
        <div id="controls-protect" class="hidden" style="background: var(--bg); padding: 1.5rem; border-radius: 1rem; margin: 2rem 0;">
            <label style="display: block; font-weight: 700; margin-bottom: 0.75rem; font-size: 1.125rem;">Şifre:</label>
            <input type="password" id="protect-password" placeholder="Güçlü bir şifre girin" style="width: 100%; padding: 1rem; border: 2px solid var(--border); border-radius: 0.75rem; font-size: 1.125rem;">
        </div>
        <button id="btn-protect" class="btn-primary hidden">PDF'i Şifrele</button>
        <div id="result-protect" class="result hidden"></div>
    `;
    setupFileUpload('protect', false);
}

function buildDeletePagesInterface(container) {
    buildComingSoonInterface(container, 'delete-pages');
}

function buildRepairInterface(container) {
    buildComingSoonInterface(container, 'repair');
}

// ==================== FILE UPLOAD SETUP ====================
function setupFileUpload(tool, multiple = false, isImage = false) {
    const uploadArea = document.getElementById(`upload-${tool}`);
    const fileInput = document.getElementById(`file-${tool}`);
    
    if (!uploadArea || !fileInput) return;
    
    uploadArea.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary)';
        uploadArea.style.background = '#eff6ff';
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'var(--border)';
        uploadArea.style.background = 'var(--bg)';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--border)';
        uploadArea.style.background = 'var(--bg)';
        handleFiles(e.dataTransfer.files, tool, multiple, isImage);
    });
    
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files, tool, multiple, isImage);
    });
}

function handleFiles(files, tool, multiple, isImage = false) {
    if (!files.length) return;
    
    if (multiple) {
        uploadedFiles = Array.from(files);
        displayFileList(tool);
    } else {
        uploadedFiles = [files[0]];
        
        const controls = document.getElementById(`controls-${tool}`);
        if (controls) controls.classList.remove('hidden');
        
        if (tool === 'rotate') {
            loadRotatePreview(files[0]);
        }
    }
    
    document.getElementById(`btn-${tool}`).classList.remove('hidden');
    attachProcessHandler(tool);
}

function displayFileList(tool) {
    const fileList = document.getElementById(`file-list-${tool}`);
    if (!fileList) return;
    
    fileList.innerHTML = '';
    uploadedFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.innerHTML = `
            <div class="file-info">
                <i class="fas ${file.type.includes('image') ? 'fa-image' : 'fa-file-pdf'}"></i>
                <div>
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${(file.size / 1024).toFixed(2)} KB</div>
                </div>
            </div>
            <button class="btn-remove" onclick="removeFile(${index})">
                <i class="fas fa-times"></i> Sil
            </button>
        `;
        fileList.appendChild(item);
    });
}

function removeFile(index) {
    uploadedFiles.splice(index, 1);
    displayFileList(currentTool);
    
    if (uploadedFiles.length === 0) {
        document.getElementById(`btn-${currentTool}`).classList.add('hidden');
    }
}

// ==================== ROTATE PREVIEW ====================
async function loadRotatePreview(file) {
    const preview = document.getElementById('preview-rotate');
    const canvas = document.getElementById('canvas-rotate');
    const ctx = canvas.getContext('2d');
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1.5 });
    
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    
    await page.render({ canvasContext: ctx, viewport }).promise;
    preview.classList.remove('hidden');
}

function rotatePreview(angle) {
    currentRotation = (currentRotation + angle) % 360;
    const canvas = document.getElementById('canvas-rotate');
    canvas.style.transform = `rotate(${currentRotation}deg)`;
}

// ==================== PROCESS HANDLERS ====================
function attachProcessHandler(tool) {
    const btn = document.getElementById(`btn-${tool}`);
    if (!btn) return;
    
    const processors = {
        'merge': processMerge,
        'split': processSplit,
        'compress': processCompress,
        'pdf-to-jpg': processPdfToJpg,
        'jpg-to-pdf': processJpgToPdf,
        'rotate': processRotate,
        'watermark': processWatermark,
        'page-numbers': processPageNumbers,
        'unlock': processUnlock,
        'protect': processProtect
    };
    
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    
    newBtn.addEventListener('click', () => {
        if (!incrementUsage(tool)) return;
        const processor = processors[tool];
        if (processor) processor();
    });
}

// ==================== PROCESSORS (Same as before) ====================
async function processMerge() {
    if (uploadedFiles.length < 2) {
        alert('En az 2 PDF gerekli!');
        return;
    }
    
    showProcessing('merge');
    
    try {
        const mergedPdf = await PDFDocument.create();
        
        for (const file of uploadedFiles) {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            pages.forEach(page => mergedPdf.addPage(page));
        }
        
        const pdfBytes = await mergedPdf.save();
        downloadPDF(pdfBytes, 'birlestirilmis.pdf', 'merge');
    } catch (error) {
        showError('merge', error.message);
    }
}

async function processSplit() {
    if (!uploadedFiles[0]) return;
    
    showProcessing('split');
    
    try {
        const arrayBuffer = await uploadedFiles[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const zip = new JSZip();
        
        for (let i = 0; i < pdf.getPageCount(); i++) {
            const newPdf = await PDFDocument.create();
            const [page] = await newPdf.copyPages(pdf, [i]);
            newPdf.addPage(page);
            const pdfBytes = await newPdf.save();
            zip.file(`sayfa-${i + 1}.pdf`, pdfBytes);
        }
        
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(zipBlob, 'bolunmus-sayfalar.zip', 'split');
    } catch (error) {
        showError('split', error.message);
    }
}

async function processCompress() {
    if (!uploadedFiles[0]) return;
    
    showProcessing('compress');
    
    try {
        const arrayBuffer = await uploadedFiles[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const pdfBytes = await pdf.save({ useObjectStreams: true });
        
        const reduction = ((1 - pdfBytes.length / uploadedFiles[0].size) * 100).toFixed(1);
        downloadPDF(pdfBytes, 'sikistirilmis.pdf', 'compress', 
            `Orijinal: ${(uploadedFiles[0].size/1024).toFixed(0)}KB → Sıkıştırılmış: ${(pdfBytes.length/1024).toFixed(0)}KB (${reduction}% azalma)`);
    } catch (error) {
        showError('compress', error.message);
    }
}

async function processPdfToJpg() {
    if (!uploadedFiles[0]) return;
    
    showProcessing('pdf-to-jpg');
    
    try {
        const arrayBuffer = await uploadedFiles[0].arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const zip = new JSZip();
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 2 });
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            
            await page.render({ canvasContext: ctx, viewport }).promise;
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95));
            zip.file(`sayfa-${i}.jpg`, blob);
        }
        
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(zipBlob, 'pdf-to-jpg.zip', 'pdf-to-jpg');
    } catch (error) {
        showError('pdf-to-jpg', error.message);
    }
}

async function processJpgToPdf() {
    if (!uploadedFiles.length) return;
    
    showProcessing('jpg-to-pdf');
    
    try {
        const pdfDoc = await PDFDocument.create();
        
        for (const file of uploadedFiles) {
            const arrayBuffer = await file.arrayBuffer();
            const image = file.type === 'image/png' 
                ? await pdfDoc.embedPng(arrayBuffer)
                : await pdfDoc.embedJpg(arrayBuffer);
            
            const page = pdfDoc.addPage([image.width, image.height]);
            page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
        
        const pdfBytes = await pdfDoc.save();
        downloadPDF(pdfBytes, 'resimlerden-pdf.pdf', 'jpg-to-pdf');
    } catch (error) {
        showError('jpg-to-pdf', error.message);
    }
}

async function processRotate() {
    if (!uploadedFiles[0]) return;
    
    showProcessing('rotate');
    
    try {
        const arrayBuffer = await uploadedFiles[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const pages = pdf.getPages();
        pages.forEach(page => page.setRotation(degrees(currentRotation)));
        
        const pdfBytes = await pdf.save();
        downloadPDF(pdfBytes, 'dondurumus.pdf', 'rotate');
    } catch (error) {
        showError('rotate', error.message);
    }
}

async function processWatermark() {
    if (!uploadedFiles[0]) return;
    
    showProcessing('watermark');
    
    try {
        const arrayBuffer = await uploadedFiles[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const text = document.getElementById('watermark-text').value || 'TASLAK';
        
        const pages = pdf.getPages();
        pages.forEach(page => {
            const { width, height } = page.getSize();
            page.drawText(text, {
                x: width / 2 - (text.length * 20),
                y: height / 2,
                size: 70,
                color: rgb(0.7, 0.7, 0.7),
                opacity: 0.3,
                rotate: degrees(-45)
            });
        });
        
        const pdfBytes = await pdf.save();
        downloadPDF(pdfBytes, 'filigranli.pdf', 'watermark');
    } catch (error) {
        showError('watermark', error.message);
    }
}

async function processPageNumbers() {
    if (!uploadedFiles[0]) return;
    
    showProcessing('page-numbers');
    
    try {
        const arrayBuffer = await uploadedFiles[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const pages = pdf.getPages();
        
        pages.forEach((page, index) => {
            const { width, height } = page.getSize();
            page.drawText(`${index + 1}`, {
                x: width / 2 - 10,
                y: 30,
                size: 12,
                color: rgb(0, 0, 0)
            });
        });
        
        const pdfBytes = await pdf.save();
        downloadPDF(pdfBytes, 'numaralanmis.pdf', 'page-numbers');
    } catch (error) {
        showError('page-numbers', error.message);
    }
}

async function processUnlock() {
    if (!uploadedFiles[0]) return;
    
    showProcessing('unlock');
    
    try {
        const arrayBuffer = await uploadedFiles[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pdfBytes = await pdf.save();
        downloadPDF(pdfBytes, 'kilidi-acilmis.pdf', 'unlock');
    } catch (error) {
        showError('unlock', 'Kilit açılamadı: ' + error.message);
    }
}

async function processProtect() {
    if (!uploadedFiles[0]) return;
    
    const password = document.getElementById('protect-password').value;
    if (!password) {
        alert('Lütfen şifre girin!');
        return;
    }
    
    showProcessing('protect');
    
    try {
        const arrayBuffer = await uploadedFiles[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const pdfBytes = await pdf.save({ 
            userPassword: password,
            ownerPassword: password 
        });
        downloadPDF(pdfBytes, 'sifrelenmis.pdf', 'protect');
    } catch (error) {
        showError('protect', 'Şifreleme hatası: ' + error.message);
    }
}

// ==================== UI HELPERS ====================
function showProcessing(tool) {
    const result = document.getElementById(`result-${tool}`);
    result.classList.remove('hidden');
    result.innerHTML = `
        <div class="processing">
            <div class="spinner"></div>
            <p style="font-size: 1.125rem; margin-top: 1rem;">İşleniyor...</p>
        </div>
    `;
}

function showError(tool, message) {
    const result = document.getElementById(`result-${tool}`);
    result.innerHTML = `
        <i class="fas fa-exclamation-circle" style="font-size: 5rem; color: var(--red); margin-bottom: 1.5rem;"></i>
        <h3>Hata</h3>
        <p style="color: var(--text-gray); font-size: 1.125rem;">${message}</p>
    `;
}

function downloadPDF(pdfBytes, filename, tool, message = '') {
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    downloadBlob(blob, filename, tool, message);
}

function downloadBlob(blob, filename, tool, message = '') {
    const url = URL.createObjectURL(blob);
    const result = document.getElementById(`result-${tool}`);
    
    result.innerHTML = `
        <i class="fas fa-check-circle success-icon"></i>
        <h3>İşlem Tamamlandı!</h3>
        ${message ? `<p style="color: var(--text-gray); margin: 1rem 0; font-size: 1.125rem;">${message}</p>` : ''}
        <button class="btn-download" onclick="window.open('${url}', '_blank')">
            <i class="fas fa-download"></i>
            Dosyayı İndir
        </button>
    `;
}

console.log('✅ PDF Merkezi yüklendi');
console.log(`📊 Günlük limit: ${usageData.count}/${DAILY_LIMIT}`);
