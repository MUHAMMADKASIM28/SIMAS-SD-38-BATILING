/**
 * Menangani logika pratinjau langsung untuk formulir Surat Aktivasi PIP,
 * termasuk fitur "tempel dari Excel".
 */
function setupLivePreview() {
    const textarea = document.getElementById('dataSiswaPIP');
    const previewTableBody = document.getElementById('preview-pip-tbody');
    const tglElement = document.getElementById('preview-tanggal');

    // Fungsi utama untuk mengurai data dan memperbarui pratinjau
    const parseDataAndUpdatePreview = (text) => {
        const lines = text.trim().split('\n');
        previewTableBody.innerHTML = '';

        if (lines.length === 0 || lines[0].trim() === '') {
            previewTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center;"><em>Data siswa akan muncul di sini...</em></td></tr>';
            return;
        }

        lines.forEach(line => {
            // Mengganti karakter tab (dari Excel) dengan koma, lalu memisahkan datanya
            const parts = line.replace(/\t/g, ',').split(',');
            const [no, nama, kelas, rekening] = parts.map(item => item.trim());
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="text-align: center;">${no || ''}</td>
                <td>${nama || ''}</td>
                <td style="text-align: center;">${kelas || ''}</td>
                <td>${rekening || ''}</td>
            `;
            previewTableBody.appendChild(row);
        });
    };

    // Event listener untuk input manual (ketikan)
    textarea.addEventListener('input', (e) => {
        parseDataAndUpdatePreview(e.target.value);
    });

    // Event listener khusus untuk 'paste' (tempel)
    textarea.addEventListener('paste', (e) => {
        e.preventDefault(); 
        const pastedData = (e.clipboardData || window.clipboardData).getData('text');
        
        const start = e.target.selectionStart;
        const end = e.target.selectionEnd;
        e.target.value = e.target.value.substring(0, start) + pastedData + e.target.value.substring(end);

        parseDataAndUpdatePreview(e.target.value);
        e.target.selectionStart = e.target.selectionEnd = start + pastedData.length;
    });

    // Inisialisasi saat halaman dimuat
    if (tglElement) {
        tglElement.textContent = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    parseDataAndUpdatePreview(textarea.value);
}

document.addEventListener('DOMContentLoaded', setupLivePreview);