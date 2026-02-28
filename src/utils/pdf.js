export async function generateInvoicePDF(data) {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/+esm');
    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let y = 25;

    // Brand color
    const brand = [108, 92, 231];

    // Header - Brand
    doc.setFillColor(...brand);
    doc.rect(0, 0, pageWidth, 8, 'F');

    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...brand);
    doc.text('InvoiceForge', margin, y);

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    y += 7;
    doc.text(data.settings?.business_name || 'Your Business', margin, y);
    y += 5;
    doc.text(data.settings?.business_email || '', margin, y);
    if (data.settings?.business_phone) {
        y += 5;
        doc.text(data.settings.business_phone, margin, y);
    }
    if (data.settings?.business_address) {
        y += 5;
        doc.text(data.settings.business_address, margin, y);
    }

    // Invoice number and dates - right side
    const rightX = pageWidth - margin;
    let ry = 20;

    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 50);
    doc.text('INVOICE', rightX, ry, { align: 'right' });

    ry += 10;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 100, 100);
    doc.text(data.invoice_number || 'INV-XXXX', rightX, ry, { align: 'right' });

    ry += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Issue Date: ${data.issue_date || ''}`, rightX, ry, { align: 'right' });
    ry += 5;
    doc.text(`Due Date: ${data.due_date || ''}`, rightX, ry, { align: 'right' });

    // Divider
    y = Math.max(y, ry) + 15;
    doc.setDrawColor(230, 230, 230);
    doc.line(margin, y, pageWidth - margin, y);
    y += 12;

    // Bill To
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.setFont('helvetica', 'bold');
    doc.text('BILL TO', margin, y);
    y += 6;
    doc.setFontSize(12);
    doc.setTextColor(30, 30, 50);
    doc.text(data.client?.name || 'Client Name', margin, y);
    y += 6;
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    if (data.client?.email) { doc.text(data.client.email, margin, y); y += 5; }
    if (data.client?.address) { doc.text(data.client.address, margin, y); y += 5; }
    if (data.client?.city) { doc.text(data.client.city, margin, y); y += 5; }
    if (data.client?.country) { doc.text(data.client.country, margin, y); y += 5; }

    y += 10;

    // Table Header
    doc.setFillColor(245, 245, 250);
    doc.rect(margin, y - 4, pageWidth - 2 * margin, 10, 'F');

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 100, 120);
    doc.text('DESCRIPTION', margin + 4, y + 2);
    doc.text('QTY', 120, y + 2, { align: 'center' });
    doc.text('PRICE', 148, y + 2, { align: 'right' });
    doc.text('AMOUNT', rightX - 4, y + 2, { align: 'right' });

    y += 12;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 30, 50);

    // Line items
    const items = data.items || [];
    items.forEach(item => {
        doc.setFontSize(10);
        doc.text(item.description || '', margin + 4, y);
        doc.text(String(item.quantity || 0), 120, y, { align: 'center' });
        doc.text(`$${(item.unit_price || 0).toFixed(2)}`, 148, y, { align: 'right' });
        const amount = (item.quantity || 0) * (item.unit_price || 0);
        doc.setFont('helvetica', 'bold');
        doc.text(`$${amount.toFixed(2)}`, rightX - 4, y, { align: 'right' });
        doc.setFont('helvetica', 'normal');

        y += 4;
        doc.setDrawColor(240, 240, 240);
        doc.line(margin, y, pageWidth - margin, y);
        y += 8;
    });

    y += 6;

    // Totals
    const totalsX = 140;
    const totalsValX = rightX - 4;

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Subtotal', totalsX, y, { align: 'right' });
    doc.setTextColor(30, 30, 50);
    doc.text(`$${(data.subtotal || 0).toFixed(2)}`, totalsValX, y, { align: 'right' });
    y += 7;

    doc.setTextColor(100, 100, 100);
    doc.text(`Tax (${data.tax_rate || 0}%)`, totalsX, y, { align: 'right' });
    doc.setTextColor(30, 30, 50);
    doc.text(`$${(data.tax_amount || 0).toFixed(2)}`, totalsValX, y, { align: 'right' });
    y += 7;

    if (data.discount > 0) {
        doc.setTextColor(100, 100, 100);
        doc.text('Discount', totalsX, y, { align: 'right' });
        doc.setTextColor(225, 112, 85);
        doc.text(`-$${(data.discount || 0).toFixed(2)}`, totalsValX, y, { align: 'right' });
        y += 7;
    }

    // Total line
    doc.setDrawColor(...brand);
    doc.setLineWidth(0.5);
    doc.line(totalsX - 20, y, rightX, y);
    y += 8;

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...brand);
    doc.text('TOTAL', totalsX, y, { align: 'right' });
    doc.text(`$${(data.total || 0).toFixed(2)}`, totalsValX, y, { align: 'right' });

    // Notes
    if (data.notes) {
        y += 20;
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.setFont('helvetica', 'bold');
        doc.text('NOTES', margin, y);
        y += 6;
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.setFont('helvetica', 'normal');
        const splitNotes = doc.splitTextToSize(data.notes, pageWidth - 2 * margin);
        doc.text(splitNotes, margin, y);
    }

    // Payment terms
    if (data.payment_terms) {
        y += 14;
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.setFont('helvetica', 'bold');
        doc.text('PAYMENT TERMS', margin, y);
        y += 6;
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.setFont('helvetica', 'normal');
        doc.text(data.payment_terms, margin, y);
    }

    // Footer
    const footerY = doc.internal.pageSize.getHeight() - 15;
    doc.setFillColor(...brand);
    doc.rect(0, footerY + 5, pageWidth, 10, 'F');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Generated by InvoiceForge — invoiceforge.com', pageWidth / 2, footerY, { align: 'center' });

    // Save
    doc.save(`${data.invoice_number || 'invoice'}.pdf`);
}
