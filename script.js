document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENT SELECTORS ---
    const itemControlsContainer = document.getElementById('item-controls');
    const addItemBtn = document.getElementById('add-item-btn');
    const currencySelect = document.getElementById('currency-select');
    const templateSelect = document.getElementById('template-select');
    const allInputs = document.querySelectorAll('input, select, textarea');
    const saveBtn = document.getElementById('save-btn');
    const loadBtn = document.getElementById('load-btn');
    const downloadBtn = document.getElementById('download-btn');
    const logoUpload = document.getElementById('logo-upload');
    const previewMap = {
        'company-name': 'preview-company-name', 'company-address': 'preview-company-address',
        'client-name': 'preview-client-name', 'client-address': 'preview-client-address',
        'invoice-no': 'preview-invoice-no', 'invoice-date': 'preview-invoice-date', 'due-date': 'preview-due-date',
    };

    // --- MAIN UPDATE FUNCTION ---
    function updatePreview() {
        for (const [inputId, previewId] of Object.entries(previewMap)) {
            const inputElement = document.getElementById(inputId);
            const previewElement = document.getElementById(previewId);
            if (inputElement && previewElement) {
                if (inputElement.type === 'date' && inputElement.value) {
                    previewElement.textContent = new Date(inputElement.value).toLocaleDateString();
                } else {
                    previewElement.textContent = inputElement.value || `[${inputElement.placeholder}]`;
                }
            }
        }
        const currencySymbol = currencySelect.value;
        const previewTableBody = document.getElementById('invoice-items-preview');
        previewTableBody.innerHTML = '';
        let subtotal = 0;
        document.querySelectorAll('.item-control-row').forEach(row => {
            const description = row.querySelector('.description').value;
            const quantity = parseFloat(row.querySelector('.quantity').value) || 0;
            const price = parseFloat(row.querySelector('.price').value) || 0;
            const total = quantity * price;
            subtotal += total;
            const previewRow = document.createElement('tr');
            previewRow.innerHTML = `
                <td class="p-3 border-b border-slate-200">${description || '-'}</td>
                <td class="p-3 border-b border-slate-200 text-center">${quantity}</td>
                <td class="p-3 border-b border-slate-200 text-right">${currencySymbol}${price.toFixed(2)}</td>
                <td class="p-3 border-b border-slate-200 text-right font-semibold">${currencySymbol}${total.toFixed(2)}</td>
            `;
            previewTableBody.appendChild(previewRow);
        });
        const gst = subtotal * 0.18;
        const grandTotal = subtotal + gst;
        document.getElementById('subtotal').textContent = `${currencySymbol}${subtotal.toFixed(2)}`;
        document.getElementById('gst').textContent = `${currencySymbol}${gst.toFixed(2)}`;
        document.getElementById('grand-total').textContent = `${currencySymbol}${grandTotal.toFixed(2)}`;
        applyTemplate(templateSelect.value);
    }

    // --- CONTROL CREATION & DELETION ---
    function createItemControlRow() {
        const div = document.createElement('div');
        div.className = 'item-control-row grid grid-cols-12 gap-2 items-center';
        div.innerHTML = `
            <input type="text" placeholder="Description" class="col-span-5 p-2 bg-slate-700 border border-slate-600 text-white rounded-md description">
            <input type="number" placeholder="Qty" class="col-span-2 p-2 bg-slate-700 border border-slate-600 text-white rounded-md quantity" value="1">
            <input type="number" placeholder="Price" class="col-span-3 p-2 bg-slate-700 border border-slate-600 text-white rounded-md price" value="0">
            <button class="delete-btn col-span-2 bg-red-500 text-white rounded-md py-2 hover:bg-red-600 transition"><i class="fas fa-trash"></i></button>
        `;
        itemControlsContainer.appendChild(div);
        div.querySelectorAll('input').forEach(input => input.addEventListener('input', updatePreview));
        div.querySelector('.delete-btn').addEventListener('click', () => {
            div.remove();
            updatePreview();
        });
    }

    // --- UPDATED TEMPLATE FUNCTION ---
    function applyTemplate(templateName) {
        const headerRow = document.getElementById('table-header');
        if (templateName === 'modern') {
            // Use a vibrant violet for the modern theme's header
            headerRow.className = 'bg-violet-600 text-white';
        } else {
            // Default theme uses a neutral gray
            headerRow.className = 'bg-slate-200 text-slate-700';
        }
    }
    
    // --- PDF & DATA HANDLING ---
    function generatePDF() {
        const invoiceElement = document.getElementById('invoice-box');
        const invoiceNumber = document.getElementById('invoice-no').value;
        html2pdf().from(invoiceElement).set({
            margin: 0.5, filename: `Invoice-${invoiceNumber}.pdf`, image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
        }).save();
    }

    // --- EVENT LISTENERS ---
    addItemBtn.addEventListener('click', () => { createItemControlRow(); updatePreview(); });
    allInputs.forEach(input => input.addEventListener('input', updatePreview));
    downloadBtn.addEventListener('click', generatePDF);
    logoUpload.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => { document.getElementById('logo-preview').src = e.target.result; };
            reader.readAsDataURL(file);
        }
    });
    // Save/Load functionality can be added back here if desired

    // --- INITIALIZATION ---
    document.getElementById('invoice-date').valueAsDate = new Date();
    document.getElementById('due-date').valueAsDate = new Date(new Date().setDate(new Date().getDate() + 30));
    createItemControlRow();
    updatePreview();
});