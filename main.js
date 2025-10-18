// =================================================================
// KONFIGURASI & VARIABEL GLOBAL
// =================================================================

// PASTIKAN INI ADALAH URL DEPLOYMENT LAMA ANDA
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwI6y6xionq86ae16N68XfUg7Q55cBNqp2qoYNS9ffHsYEKrClMymvd0tW4b9zAt2hRJw/exec"; // <-- GANTI DENGAN URL DEPLOYMENT ANDA

const sidebarContainer = document.querySelector('.sidebar');
let semuaDataArsip = []; 

// Variabel Global untuk Modal Pratinjau
let previewModal, previewModalOverlay, previewContentElement, previewModalTitle;
let btnCloseModal, btnPrint, btnDownload;
let lastGeneratedBlob = null; 
let lastGeneratedFileName = 'surat.docx';

// =================================================================
// INISIALISASI HALAMAN
// =================================================================
document.addEventListener('DOMContentLoaded', () => {

    // [BARU] Logika Landing atau Dasbor
    const landingSection = document.getElementById('landingSection');
    const appLayout = document.querySelector('.app-layout');

    // Fungsi untuk menginisialisasi halaman utama (Dasbor atau Riwayat)
    const initializePage = () => {
        renderSidebar();
        if (document.getElementById('suratChart')) {
            loadDashboardData();
        }

        const riwayatTableBody = document.getElementById('riwayatLengkapTableBody');
        if (riwayatTableBody) {
            loadFullHistory();

            // Temukan elemen modal dari riwayat.html
            previewModal = document.getElementById('previewModal');
            previewModalOverlay = document.getElementById('previewModalOverlay');
            previewContentElement = document.getElementById('previewModalContent');
            previewModalTitle = document.getElementById('previewModalTitle');
            btnCloseModal = document.getElementById('btnCloseModal');
            btnPrint = document.getElementById('btnPrint');
            btnDownload = document.getElementById('btnDownload');

            // Tambahkan event listener ke tbody untuk tombol "Lihat"
            riwayatTableBody.addEventListener('click', (event) => {
                if (event.target.classList.contains('btn-regenerate')) {
                    handleRegenerateDocument(event.target);
                }
            });

            // Tambahkan event listener untuk tombol-tombol modal
            if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
            if (previewModalOverlay) previewModalOverlay.addEventListener('click', closeModal);
            if (btnDownload) btnDownload.addEventListener('click', handleModalDownload);
            if (btnPrint) btnPrint.addEventListener('click', handleModalPrint);
        }

        const suratForm = document.getElementById('suratForm');
        if (suratForm) {
            suratForm.addEventListener('submit', handleFormSubmit);
        }
    };


    if (!sessionStorage.getItem('simas_landed')) {
        // Sesi baru: Tampilkan Landing
        if (landingSection) landingSection.style.display = 'flex';
        sessionStorage.setItem('simas_landed', 'true');

        setTimeout(() => {
            if (landingSection) landingSection.style.display = 'none'; // Sembunyikan Landing
            if (appLayout) appLayout.style.display = 'flex';       // Tampilkan Layout Utama
            initializePage(); // Jalankan inisialisasi setelah layout tampil
        }, 3000); // Tunggu 3 detik

    } else {
        // Sesi sudah ada: Langsung Tampilkan Layout Utama
        if (landingSection) landingSection.style.display = 'none'; // Pastikan Landing tersembunyi
        if (appLayout) appLayout.style.display = 'flex';       // Tampilkan Layout Utama
        initializePage(); // Langsung jalankan inisialisasi
    }

});

// =================================================================
// RENDER KOMPONEN UI
// =================================================================
function renderSidebar() {
    if (!sidebarContainer) return;
    const currentPath = window.location.pathname;
    const links = [
        { href: '/index.html', icon: 'dashboard', text: 'Dasbor' },
        { href: '/pilih-kategori.html', icon: 'edit_document', text: 'Buat Surat Baru' },
        { href: '/riwayat.html', icon: 'history', text: 'Riwayat Surat' }
    ];
    const isSuratSubPage = currentPath.startsWith('/surat/');
    const sidebarHTML = `
        <div class="sidebar-header"><h2>SIMAS</h2></div>
        <ul>${links.map(link => {
            let isActive = false;
            if (link.href === '/index.html' && (currentPath === '/' || currentPath.endsWith('/index.html'))) isActive = true;
            else if (link.href !== '/index.html' && currentPath.includes(link.href)) isActive = true;
            else if (isSuratSubPage && link.href === '/pilih-kategori.html') isActive = true;
            return `<li><a href="${link.href}" class="nav-link ${isActive ? 'active' : ''}"><span class="material-symbols-outlined">${link.icon}</span> ${link.text}</a></li>`;
        }).join('')}</ul>`;
    sidebarContainer.innerHTML = sidebarHTML;
}

function renderSuratChart(daily, weekly, monthly) {
    const ctx = document.getElementById('suratChart')?.getContext('2d');
    if (!ctx) return;
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Hari Ini', 'Minggu Ini', 'Bulan Ini'],
            datasets: [{
                label: 'Jumlah Surat', data: [daily, weekly, monthly],
                backgroundColor: ['rgba(59, 130, 246, 0.6)', 'rgba(96, 165, 250, 0.6)', 'rgba(147, 197, 253, 0.6)'],
                borderColor: ['#3B82F6', '#60A5FA', '#93C5FD'],
                borderWidth: 2, borderRadius: 5,
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#E5E7EB' } }, x: { grid: { display: false } } } }
    });
}

// =================================================================
// LOGIKA MEMUAT DATA
// =================================================================
async function fetchData() {
    try {
        const response = await fetch(SCRIPT_URL);
        if (!response.ok) throw new Error('Network response was not ok.');
        const result = await response.json();
        if (result.status !== "success") throw new Error(result.message || 'Unknown API error.');
        return result;
    } catch (error) {
        console.error("Failed to fetch data:", error);
        return null;
    }
}

async function loadDashboardData() {
    const result = await fetchData();
    if (!result) { 
        document.getElementById('totalHarian').textContent = "Err"; 
        document.getElementById('totalMingguan').textContent = "Err";
        document.getElementById('totalBulanan').textContent = "Err";
        return; 
    }
    document.getElementById('totalHarian').textContent = result.dailyCount;
    document.getElementById('totalMingguan').textContent = result.weeklyCount;
    document.getElementById('totalBulanan').textContent = result.monthlyCount;
    renderSuratChart(result.dailyCount, result.weeklyCount, result.monthlyCount);
}

function formatTanggalArsip(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        return dateString;
    }
    const options = {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    };
    return new Intl.DateTimeFormat('id-ID', options).format(date).replace(/\./g, ':');
}

/**
 * Merender tabel riwayat dengan tombol "Lihat".
 */
function renderRiwayatTable() {
    const tableBody = document.getElementById('riwayatLengkapTableBody');
    const searchInput = document.getElementById('searchInput');
    const kategoriFilter = document.getElementById('kategoriFilter');

    if (!tableBody) return; 

    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const kategori = kategoriFilter ? kategoriFilter.value : '';

    const dataTersaring = semuaDataArsip.filter(surat => {
        const cocokSearch = (
            (surat.NomorLengkap || '').toLowerCase().includes(searchTerm) ||
            (surat.Perihal || '').toLowerCase().includes(searchTerm) ||
            (surat.Pengirim || '').toLowerCase().includes(searchTerm)
        );
        const cocokKategori = (kategori === "") ? true : (surat.Kategori === kategori);
        return cocokSearch && cocokKategori;
    });

    tableBody.innerHTML = ''; 
    
    if (dataTersaring.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Tidak ada surat yang cocok.</td></tr>';
    } else {
        dataTersaring.forEach(surat => {
            const row = document.createElement('tr');
            const tanggalArsipFormatted = formatTanggalArsip(surat.Timestamp);

            // Beri fallback "{}" untuk data lama yang tidak punya FormData.
            const formDataHtml = JSON.stringify(surat.FormData || "{}").replace(/'/g, '&apos;');

            row.innerHTML = `
                <td>${surat.NomorLengkap}</td>
                <td>${surat.Perihal}</td>
                <td>${surat.Pengirim}</td>
                <td>${tanggalArsipFormatted}</td>
                <td>
                    <button class="btn-regenerate" 
                            data-kategori="${surat.Kategori || ''}" 
                            data-nomor="${surat.NomorLengkap}"
                            data-form-data='${formDataHtml}'>
                        Lihat
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
}

async function loadFullHistory() {
    const tableBody = document.getElementById('riwayatLengkapTableBody');
    if(!tableBody) return;
    
    const result = await fetchData();
    
    if (!result) { 
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Gagal memuat data.</td></tr>'; 
        return; 
    }
    
    if (result.data.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Belum ada riwayat surat.</td></tr>';
        return;
    }

    semuaDataArsip = result.data.map(surat => ({
        ...surat,
        Kategori: surat.Kategori || '',
        // Pastikan FormData adalah objek, bukan string
        FormData: (typeof surat.FormData === 'string' && surat.FormData.startsWith('{')) 
                    ? JSON.parse(surat.FormData) 
                    : surat.FormData 
    }));
    
    renderRiwayatTable();

    const searchInput = document.getElementById('searchInput');
    const kategoriFilter = document.getElementById('kategoriFilter');
    if (searchInput) searchInput.addEventListener('input', renderRiwayatTable);
    if (kategoriFilter) kategoriFilter.addEventListener('change', renderRiwayatTable);
}

// =================================================================
// LOGIKA SUBMIT FORM (VERSI OPSI 1)
// =================================================================
function loadFile(url) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", url, true);
        xhr.responseType = "arraybuffer";
        xhr.onload = () => (xhr.status === 200) ? resolve(xhr.response) : reject(new Error(`Gagal memuat template: ${xhr.statusText}`));
        xhr.onerror = () => reject(new Error("Terjadi kesalahan jaringan saat memuat template."));
        xhr.send();
    });
}

function generateDocument(content, data) {
    const zip = new PizZip(content);
    const doc = new docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
    doc.render(data);
    return doc.getZip().generate({
        type: "blob",
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
}

/**
 * [FUNGSI FINAL] Menangani submit formulir.
 * 1. Minta Nomor ke Backend.
 * 2. Buat file .docx, unduh lokal.
 */
async function handleFormSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const kategori = form.dataset.kategori;
    const templatePath = form.dataset.template; 

    const btn = document.getElementById('buatSuratBtn');
    const btnText = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.loader');
    const statusEl = document.getElementById('status');

    btnText.style.display = 'none';
    loader.style.display = 'block';
    btn.disabled = true;
    statusEl.style.color = 'inherit'; 
    statusEl.textContent = 'Memproses...';

    try {
        // 1. Ambil semua data dari form
        const payload = {};
        form.querySelectorAll('input, select, textarea').forEach(input => {
            if (input.id) payload[input.id] = input.value;
        });
        
        // 2. Tentukan Perihal
        const namaSubjek = payload.namaSiswa || payload.namaPenerima || '';
        let perihal;
        if (kategori === 'PINDAH') perihal = `Permohonan Pindah a.n. ${namaSubjek}`;
        else if (kategori === 'SIAP_MENERIMA') perihal = `Keterangan Siap Menerima a.n. ${namaSubjek}`;
        else if (kategori === 'TITIP_BELAJAR') perihal = `Keterangan Titip Belajar a.n. ${namaSubjek}`;
        else if (kategori === 'IJIN_ATASAN') perihal = `Izin Atasan Langsung a.n. ${namaSubjek}`;
        else if (kategori === 'AKTIVASI_PIP') perihal = 'Keterangan Aktivasi PIP';
        else if (kategori === 'KUASA') perihal = `Surat Kuasa a.n. ${payload.namaPemberi} ke ${payload.namaPenerima}`;
        else perihal = `Surat Keterangan ${kategori}`;
        
        // 3. [PERUBAHAN] Kirim metadata + formData ke backend
        const backendPayload = {
            kategori: kategori,
            tujuan: payload.sekolahTujuan || payload.instansiPenerima || payload.lokasiKuasa || 'N/A',
            perihal: perihal,
            pengirim: payload.pengirim || "MUSDALIFAH, S.Pd",
            formData: JSON.stringify(payload) // <-- Kirim data formulir
        };

        const response = await fetch(SCRIPT_URL, {
            method: 'POST', 
            body: JSON.stringify(backendPayload),
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        });

        const result = await response.json();
        if (result.status !== "success") {
            throw new Error(`Gagal mendapat nomor: ${result.message}`);
        }
        
        const nomorSuratLengkap = result.nomorSuratLengkap; // <-- NOMOR ASLI DITERIMA
        statusEl.textContent = `Nomor ${nomorSuratLengkap} didapat. Membuat file...`;
        
        // 4. Buat file .docx di browser DENGAN NOMOR ASLI
        let fileBlob;
        let fileName = `${nomorSuratLengkap.replace(/\//g, '_')}.docx`;

        if (kategori === 'KUASA') {
            const { Packer, Document } = docx; 
            const dataKuasa = { ...payload, nomor_surat: nomorSuratLengkap }; // Masukkan nomor asli
            const docElements = formatKuasa(dataKuasa);
            const doc = new Document({ sections: [{ children: docElements }] });
            fileBlob = await Packer.toBlob(doc);
        } else {
            // Logika untuk semua surat berbasis template
            if (!templatePath) throw new Error("Path template tidak ditemukan.");
            
            let templateData;
            const tanggalSurat = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
            
            // Logika templateData LENGKAP
            if (kategori === 'PINDAH') {
                templateData = {
                    nomor_surat: nomorSuratLengkap,
                    nama_siswa: payload.namaSiswa.toUpperCase(),
                    kelas_siswa: payload.kelasSiswa,
                    jenis_kelamin: payload.jenisKelamin,
                    agama_siswa: payload.agamaSiswa,
                    sekolah_tujuan: payload.sekolahTujuan.toUpperCase(),
                    alasan_pindah: payload.alasanPindah,
                    tanggal_surat: tanggalSurat
                };
            } else if (kategori === 'SIAP_MENERIMA') {
                templateData = {
                    nomor_surat: nomorSuratLengkap,
                    nama_siswa: payload.namaSiswa.toUpperCase(),
                    kelas_siswa: payload.kelasSiswa,
                    tempat_lahir: payload.tempatLahir,
                    tanggal_lahir: new Date(payload.tanggalLahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
                    jenis_kelamin: payload.jenisKelamin,
                    agama_siswa: payload.agamaSiswa,
                    nama_ayah: payload.namaAyah,
                    nama_ibu: payload.namaIbu,
                    tanggal_surat: tanggalSurat
                };
            } else if (kategori === 'TITIP_BELAJAR') {
                const tanggalLahirFormatted = new Date(payload.tanggalLahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
                templateData = {
                    nomor_surat: nomorSuratLengkap,
                    nama_siswa: payload.namaSiswa.toUpperCase(),
                    tempat_lahir: payload.tempatLahir,
                    tanggal_lahir: tanggalLahirFormatted,
                    kelas_siswa: payload.kelasSiswa,
                    sekolah_tujuan: payload.sekolahTujuan.toUpperCase(),
                    tanggal_surat: tanggalSurat
                };
            } else if (kategori === 'IJIN_ATASAN') {
                templateData = {
                    nomor_surat: nomorSuratLengkap,
                    nama_penerima: payload.namaPenerima.toUpperCase(),
                    nuptk_penerima: payload.nuptkPenerima,
                    nip_penerima: payload.nipPenerima,
                    pangkat_penerima: payload.pangkatPenerima,
                    jabatan_penerima: payload.jabatanPenerima.toUpperCase(),
                    instansi_penerima: payload.instansiPenerima.toUpperCase(),
                    isi: payload.isi,
                    tempat_surat: "Pangkep",
                    tanggal_surat: tanggalSurat
                };
            } else if (kategori === 'AKTIVASI_PIP') {
                const siswa = payload.dataSiswaPIP.trim().split('\n').filter(line => line).map(line => {
                    const parts = line.replace(/\t/g, ',').split(',');
                    const [no, nama, kelas, rekening] = parts.map(item => item.trim());
                    return { no, nama, kelas, rekening };
                });
                if (siswa.length === 0) throw new Error("Data siswa tidak boleh kosong.");
                templateData = {
                    nomor_surat: nomorSuratLengkap,
                    tanggal_surat: tanggalSurat,
                    siswa: siswa
                };
            }
            
            if (!templateData) {
                throw new Error(`Kategori surat "${kategori}" tidak memiliki logika template.`);
            }

            const content = await loadFile(templatePath);
            fileBlob = generateDocument(content, templateData);
        }

        // 5. Unduh file lokal (File sudah benar)
        statusEl.textContent = 'Mengunduh file lokal...';
        const link = document.createElement("a");
        link.href = URL.createObjectURL(fileBlob);
        link.download = `${perihal.replace(/[^a-zA-Z0-9\s.-]/g, '').replace(/\s+/g, '_')}.docx`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        
        statusEl.textContent = `Surat ${perihal} berhasil dibuat dan diunduh!`;
        
        // 6. Selesai dan reset
        form.reset();
        // Reset pratinjau
        document.querySelectorAll('[id^="preview-"]').forEach(el => {
            const placeholderId = el.id.replace('preview-', '');
            const placeholderText = placeholderId.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            el.textContent = `[${placeholderText}]`;
        });
        if (kategori === 'AKTIVASI_PIP') {
            document.getElementById('preview-pip-tbody').innerHTML = '<tr><td colspan="4" style="text-align: center;"><em>Data siswa akan muncul di sini...</em></td></tr>';
        }
        
    } catch (error) {
        statusEl.textContent = `Terjadi kesalahan: ${error.message}`;
        statusEl.style.color = 'red';
    } finally {
        // Apapun yang terjadi, kembalikan tombolnya
        btnText.style.display = 'inline';
        loader.style.display = 'none';
        btn.disabled = false;
    }
}


/**
 * [FUNGSI PRATINJAU OPSI 1 - HYBRID]
 * Menangani pembuatan ulang dokumen dan menampilkannya di modal.
 * Menggunakan Mammoth.js untuk pratinjau CEPAT.
 * Menggunakan PizZip/Docxtemplater untuk unduhan RAPI.
 */
async function handleRegenerateDocument(button) {
    const kategori = button.dataset.kategori;
    const nomorSurat = button.dataset.nomor;
    const formDataString = button.dataset.formData;

    // Reset blob global
    lastGeneratedBlob = null;
    lastGeneratedFileName = 'surat.docx';

    if (kategori === 'KUASA') {
        alert("Maaf, pratinjau untuk Surat Kuasa belum didukung saat ini.");
        return;
    }

    if (!kategori || !formDataString || formDataString === "{}") {
        alert("Error: Data formulir tidak ditemukan untuk surat ini. (Data arsip lama). Tidak dapat membuat pratinjau.");
        return;
    }

    button.textContent = 'Memuat...';
    button.disabled = true;

    try {
        // 1. Parse data JSON
        const payload = JSON.parse(formDataString);
        
        // 2. Tentukan path template
        let templatePath;
        if (kategori === 'PINDAH') templatePath = '/surat/surat-pindah/template-surat-pindah.docx';
        else if (kategori === 'SIAP_MENERIMA') templatePath = '/surat/surat-siap-menerima/template-siap-menerima.docx';
        else if (kategori === 'TITIP_BELAJAR') templatePath = '/surat/surat-titip-belajar/template-titip-belajar.docx';
        else if (kategori === 'IJIN_ATASAN') templatePath = '/surat/surat-izin-atasan/template-izin-atasan.docx';
        else if (kategori === 'AKTIVASI_PIP') templatePath = '/surat/surat-aktivasi-pip/template-aktivasi-pip.docx';
        
        if (!templatePath) throw new Error(`Template untuk kategori "${kategori}" tidak ditemukan.`);

        // 3. Siapkan templateData (Logika aman untuk data lama/kosong)
        let templateData;
        const tanggalSurat = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        const fallbackText = "[DATA KOSONG]";

        if (kategori === 'PINDAH') {
            templateData = {
                nomor_surat: nomorSurat,
                nama_siswa: (payload.namaSiswa || fallbackText).toUpperCase(),
                kelas_siswa: payload.kelasSiswa || fallbackText,
                jenis_kelamin: payload.jenisKelamin || fallbackText,
                agama_siswa: payload.agamaSiswa || fallbackText,
                sekolah_tujuan: (payload.sekolahTujuan || fallbackText).toUpperCase(),
                alasan_pindah: payload.alasanPindah || fallbackText,
                tanggal_surat: tanggalSurat
            };
        } else if (kategori === 'SIAP_MENERIMA') {
            templateData = {
                nomor_surat: nomorSurat,
                nama_siswa: (payload.namaSiswa || fallbackText).toUpperCase(),
                kelas_siswa: payload.kelasSiswa || fallbackText,
                tempat_lahir: payload.tempatLahir || fallbackText,
                tanggal_lahir: payload.tanggalLahir ? new Date(payload.tanggalLahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : fallbackText,
                jenis_kelamin: payload.jenisKelamin || fallbackText,
                agama_siswa: payload.agamaSiswa || fallbackText,
                nama_ayah: payload.namaAyah || fallbackText,
                nama_ibu: payload.namaIbu || fallbackText,
                tanggal_surat: tanggalSurat
            };
        } else if (kategori === 'TITIP_BELAJAR') {
            const tanggalLahirFormatted = payload.tanggalLahir ? new Date(payload.tanggalLahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : fallbackText;
            templateData = {
                nomor_surat: nomorSurat,
                nama_siswa: (payload.namaSiswa || fallbackText).toUpperCase(),
                tempat_lahir: payload.tempatLahir || fallbackText,
                tanggal_lahir: tanggalLahirFormatted,
                kelas_siswa: payload.kelasSiswa || fallbackText,
                sekolah_tujuan: (payload.sekolahTujuan || fallbackText).toUpperCase(),
                tanggal_surat: tanggalSurat
            };
        } else if (kategori === 'IJIN_ATASAN') {
            templateData = {
                nomor_surat: nomorSurat,
                nama_penerima: (payload.namaPenerima || fallbackText).toUpperCase(),
                nuptk_penerima: payload.nuptkPenerima || fallbackText,
                nip_penerima: payload.nipPenerima || fallbackText,
                pangkat_penerima: payload.pangkatPenerima || fallbackText,
                jabatan_penerima: (payload.jabatanPenerima || fallbackText).toUpperCase(),
                instansi_penerima: (payload.instansiPenerima || fallbackText).toUpperCase(),
                isi: payload.isi || fallbackText,
                tempat_surat: "Pangkep",
                tanggal_surat: tanggalSurat
            };
        } else if (kategori === 'AKTIVASI_PIP') {
            const siswaData = payload.dataSiswaPIP || '';
            const siswa = siswaData.trim().split('\n').filter(line => line).map(line => {
                const parts = line.replace(/\t/g, ',').split(',');
                const [no, nama, kelas, rekening] = parts.map(item => item.trim());
                return { no, nama, kelas, rekening };
            });
            if (siswa.length === 0) {
                 siswa.push({ no: " ", nama: fallbackText, kelas: " ", rekening: " " });
            }
            templateData = {
                nomor_surat: nomorSurat,
                tanggal_surat: tanggalSurat,
                siswa: siswa
            };
        }
        
        if (!templateData) throw new Error(`Logika data untuk kategori "${kategori}" belum dibuat.`);

        // 4. Muat file dan buat dokumen (dalam memori)
        const content = await loadFile(templatePath);
        const fileBlob = generateDocument(content, templateData); // <-- Ini adalah file yang 100% RAPI
        
        // 5. Simpan blob RAPI untuk tombol Unduh & Cetak
        lastGeneratedBlob = fileBlob;
        lastGeneratedFileName = `[ARSIP]_${nomorSurat.replace(/[\/\\:]/g, '-')}.docx`;

        // 6. Tampilkan modal dan render pratinjau CEPAT
        previewContentElement.innerHTML = '<h4><span class="loader"></span> Memuat Pratinjau...</h4>';
        previewModalTitle.textContent = `Pratinjau: ${nomorSurat}`;
        openModal();

        // [PERUBAHAN] Gunakan docx-preview.js untuk render RAPI (tapi lambat)
        docx.renderAsync(fileBlob, previewContentElement); // <-- GANTI DENGAN INI

    } catch (error) {
        alert(`Gagal membuat pratinjau: ${error.message}`);
        closeModal();
    } finally {
        button.textContent = 'Lihat';
        button.disabled = false;
    }
}

// =================================================================
// LOGIKA MODAL PRATINJAU
// =================================================================

function openModal() {
    if (previewModal) previewModal.style.display = 'flex';
    if (previewModalOverlay) previewModalOverlay.style.display = 'block';
}

function closeModal() {
    if (previewModal) previewModal.style.display = 'none';
    if (previewModalOverlay) previewModalOverlay.style.display = 'none';
    if (previewContentElement) previewContentElement.innerHTML = ''; 
}

/**
 * Mengunduh file .docx yang RAPI (dibuat oleh docxtemplater)
 */
function handleModalDownload() {
    if (!lastGeneratedBlob) {
        alert("Kesalahan: Tidak ada file untuk diunduh.");
        return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(lastGeneratedBlob); // <-- Menggunakan blob asli yang rapi
    link.download = lastGeneratedFileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
}

/**
 * Mencetak pratinjau HTML (yang dibuat oleh mammoth.js)
 */
function handleModalPrint() {
    const content = previewContentElement.innerHTML;
    const printWindow = window.open('', '', 'height=800,width=800');
    
    printWindow.document.write('<html><head><title>Cetak Dokumen</title>');
    printWindow.document.write(`
        <style>
            body { font-family: 'Times New Roman', Times, serif; margin: 0; }
            article { padding: 2cm; } /* Mammoth.js membungkus dalam <article> */
            p { margin: 0; }
            table { border-collapse: collapse; width: 100%; }
            td, th { border: 1px solid #000; padding: 5px; }
        </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write(content);
    printWindow.document.write('</body></html>');
    
    printWindow.document.close();
    printWindow.focus(); 
    
    printWindow.onload = function() {
        printWindow.print();
        printWindow.close();
    };
}