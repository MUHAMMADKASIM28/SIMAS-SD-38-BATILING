/**
 * Menyiapkan fungsionalitas pratinjau langsung untuk formulir Surat Titip Belajar.
 */
function setupLivePreview() {
    // Atur tanggal hari ini di pratinjau
    const tglElement = document.getElementById('preview-tanggal');
    if (tglElement) {
        tglElement.textContent = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    // Pemetaan dari ID input formulir ke ID elemen pratinjau
    const mappings = {
        'namaSiswa': 'preview-namaSiswa',
        'tempatLahir': 'preview-tempatLahir', // Input baru
        'kelasSiswa': 'preview-kelasSiswa',
        'sekolahTujuan': 'preview-sekolahTujuan',
    };

    // Pasang event listener untuk input teks biasa
    for (const inputId in mappings) {
        const inputElement = document.getElementById(inputId);
        const previewElement = document.getElementById(mappings[inputId]);

        if (inputElement && previewElement) {
            const placeholder = previewElement.textContent;
            previewElement.textContent = inputElement.value || placeholder;
            inputElement.addEventListener('input', (e) => {
                previewElement.textContent = e.target.value || placeholder;
            });
        }
    }

    // Penanganan khusus untuk input tanggal agar formatnya cantik
    const tanggalLahirInput = document.getElementById('tanggalLahir');
    const tanggalLahirPreview = document.getElementById('preview-tanggalLahir');
    if (tanggalLahirInput && tanggalLahirPreview) {
        const placeholder = tanggalLahirPreview.textContent;
        tanggalLahirInput.addEventListener('input', (e) => {
            const value = e.target.value;
            if (value) {
                const date = new Date(value);
                tanggalLahirPreview.textContent = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
            } else {
                tanggalLahirPreview.textContent = placeholder;
            }
        });
    }
}

// Jalankan fungsi setup secara otomatis saat skrip dimuat
document.addEventListener('DOMContentLoaded', setupLivePreview);