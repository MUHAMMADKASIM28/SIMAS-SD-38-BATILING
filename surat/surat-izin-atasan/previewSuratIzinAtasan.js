/**
 * Menyiapkan fungsionalitas pratinjau langsung untuk formulir Surat Izin Atasan.
 */
function setupLivePreview() {
    const tglElement = document.getElementById('preview-tanggal');
    if (tglElement) {
        tglElement.textContent = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    const mappings = {
        'namaPenerima': 'preview-namaPenerima',
        'nuptkPenerima': 'preview-nuptkPenerima',
        'nipPenerima': 'preview-nipPenerima',
        'pangkatPenerima': 'preview-pangkatPenerima',
        'jabatanPenerima': 'preview-jabatanPenerima',
        'instansiPenerima': 'preview-instansiPenerima',
        'isi': 'preview-isi',
        'pengirim': 'preview-pengirim', // [BARU] Menambahkan mapping untuk pengirim
    };

    for (const inputId in mappings) {
        const inputElement = document.getElementById(inputId);
        const previewElement = document.getElementById(mappings[inputId]);

        if (inputElement && previewElement) {
            const placeholder = previewElement.textContent;
            
            if (inputElement.tagName === 'TEXTAREA') {
                previewElement.innerHTML = inputElement.value.replace(/\n/g, '<br>') || placeholder;
            } else {
                previewElement.textContent = inputElement.value || placeholder;
            }

            inputElement.addEventListener('input', (e) => {
                if (e.target.tagName === 'TEXTAREA') {
                    previewElement.innerHTML = e.target.value.replace(/\n/g, '<br>') || placeholder;
                } else {
                    previewElement.textContent = e.target.value || placeholder;
                }
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', setupLivePreview);