/**
 * Sets up the live preview functionality specifically for the Surat Pindah form.
 */
function setupSuratPindahPreview() {
    // Set today's date in the preview
    const tglElement = document.getElementById('preview-tanggal');
    if (tglElement) {
        tglElement.textContent = new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'});
    }

    // Mapping from form input IDs to preview element IDs
    const mappings = {
        'namaSiswa': 'preview-namaSiswa',
        'kelasSiswa': 'preview-kelasSiswa',
        'jenisKelamin': 'preview-jenisKelamin',
        'agamaSiswa': 'preview-agamaSiswa',
        'sekolahTujuan': 'preview-sekolahTujuan',
        'alasanPindah': 'preview-alasanPindah',
    };

    // Attach an event listener to each relevant input
    for (const inputId in mappings) {
        const inputElement = document.getElementById(inputId);
        const previewElement = document.getElementById(mappings[inputId]);

        if (inputElement && previewElement) {
            const placeholder = previewElement.textContent; // Store the initial placeholder

            // Update the preview immediately with the input's default value
            previewElement.textContent = inputElement.value || placeholder;

            // Update the preview on every keystroke or change
            inputElement.addEventListener('input', (e) => {
                previewElement.textContent = e.target.value || placeholder;
            });
        }
    }
}

// Automatically run the setup function when the script is loaded
setupSuratPindahPreview();