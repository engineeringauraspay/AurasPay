import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generates a professional invoice PDF for a payment
 * @param {Object} payment - Payment details
 * @param {Object} merchantInfo - Merchant account information
 * @param {String} qrCodeDataUrl - QR code as base64 data URL
 * @returns {jsPDF} PDF document
 */
export const generateInvoicePDF = (payment, merchantInfo, qrCodeDataUrl = null) => {
  const doc = new jsPDF();

  // Company logo and header
  const primaryColor = [0, 0, 0]; // Black color
  const secondaryColor = [71, 85, 105]; // Gray color
  const accentColor = [34, 197, 94]; // Green for success

  // Header background - minimal black header
  doc.setFillColor(0, 0, 0);
  doc.rect(0, 0, 210, 40, 'F');

  // Merchant Business name (instead of AURAS PAY)
  const businessName = merchantInfo.companyName || merchantInfo.name || 'INVOICE';
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(businessName.toUpperCase(), 15, 22);

  // Invoice title
  doc.setFontSize(26);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 140, 22);

  // Invoice number and date
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const invoiceNumber = payment.invoiceId || payment.publicId || payment.id.substring(0, 8).toUpperCase();
  doc.text(`Invoice #: ${invoiceNumber}`, 140, 30);
  doc.text(`Date: ${new Date(payment.createdAt).toLocaleDateString()}`, 140, 35);

  // Reset text color
  doc.setTextColor(0, 0, 0);

  // Merchant Information Section
  let yPos = 50;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('MERCHANT INFORMATION', 15, yPos);

  yPos += 7;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);

  if (merchantInfo.name) {
    doc.setFont('helvetica', 'bold');
    doc.text(merchantInfo.name, 15, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'normal');
  }

  if (merchantInfo.companyName || merchantInfo.legalTradeName) {
    doc.text(merchantInfo.legalTradeName || merchantInfo.companyName, 15, yPos);
    yPos += 5;
  }

  // Registered Business Address
  if (merchantInfo.registeredAddress) {
    doc.text(merchantInfo.registeredAddress, 15, yPos);
    yPos += 5;
  }

  // Fallback to old address fields if registered address not available
  if (!merchantInfo.registeredAddress && merchantInfo.address) {
    doc.text(merchantInfo.address, 15, yPos);
    yPos += 5;
  }

  if (merchantInfo.location) {
    doc.text(merchantInfo.location, 15, yPos);
    yPos += 5;
  }

  if (merchantInfo.city) {
    doc.text(merchantInfo.city, 15, yPos);
    yPos += 5;
  }

  if (merchantInfo.postalCode || merchantInfo.zipCode) {
    doc.text(merchantInfo.postalCode || merchantInfo.zipCode, 15, yPos);
    yPos += 5;
  }

  if (merchantInfo.country) {
    doc.text(merchantInfo.country, 15, yPos);
    yPos += 5;
  }

  // Company Mobile Number
  if (merchantInfo.companyMobile) {
    doc.text(`Mobile: ${merchantInfo.companyMobile}`, 15, yPos);
    yPos += 5;
  }

  if (merchantInfo.email) {
    doc.text(`Email: ${merchantInfo.email}`, 15, yPos);
    yPos += 5;
  }

  // Tax Number (if exists)
  if (merchantInfo.taxNumber) {
    doc.text(`Tax Number: ${merchantInfo.taxNumber}`, 15, yPos);
    yPos += 5;
  }

  // Payment Status Badge
  const statusY = 50;
  const statusConfigs = {
    COMPLETED: {
      color: [0, 0, 0], // Black
      text: 'PAID',
      icon: '✓'
    },
    PENDING: {
      color: [100, 100, 100], // Gray
      text: 'PENDING',
      icon: '⏱'
    },
    EXPIRED: {
      color: [150, 150, 150], // Light Gray
      text: 'EXPIRED',
      icon: '✕'
    },
    FAILED: {
      color: [80, 80, 80], // Dark Gray
      text: 'FAILED',
      icon: '✕'
    }
  };

  const statusConfig = statusConfigs[payment.status] || statusConfigs.PENDING;
  doc.setFillColor(statusConfig.color[0], statusConfig.color[1], statusConfig.color[2]);
  doc.roundedRect(140, statusY - 5, 55, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`${statusConfig.icon} ${statusConfig.text}`, 167.5, statusY + 1, { align: 'center' });

  // Reset color
  doc.setTextColor(0, 0, 0);

  // Payment Details Section
  yPos = Math.max(yPos, 75);
  yPos += 10;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('PAYMENT DETAILS', 15, yPos);

  yPos += 2;

  // Payment details table
  const paymentDetailsData = [];

  // Label
  if (payment.label) {
    paymentDetailsData.push(['Description', payment.label]);
  }

  // Message
  if (payment.message) {
    paymentDetailsData.push(['Message', payment.message]);
  }

  // Network
  const networkLabels = {
    solana: 'Solana',
    bitcoin: 'Bitcoin',
    ethereum: 'Ethereum',
    bnb: 'BNB Smart Chain'
  };
  paymentDetailsData.push(['Network', networkLabels[payment.network] || payment.network]);

  // Amount
  paymentDetailsData.push(['Amount', `${payment.amount} ${payment.currency}`]);

  // Created date
  paymentDetailsData.push([
    'Created',
    new Date(payment.createdAt).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  ]);

  // Completed date (if applicable)
  if (payment.status === 'COMPLETED' && payment.updatedAt) {
    paymentDetailsData.push([
      'Completed',
      new Date(payment.updatedAt).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    ]);
  }

  // Recipient address
  if (payment.recipientAddress) {
    paymentDetailsData.push(['Recipient Address', payment.recipientAddress]);
  }

  // Transaction hash
  if (payment.transactionHash) {
    paymentDetailsData.push(['Transaction Hash', payment.transactionHash]);
  }

  // Public ID
  if (payment.publicId) {
    paymentDetailsData.push(['Payment ID', payment.publicId]);
  }

  autoTable(doc, {
    startY: yPos + 3,
    head: [],
    body: paymentDetailsData,
    theme: 'plain',
    headStyles: {
      fillColor: [0, 0, 0],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [0, 0, 0],
      lineColor: [220, 220, 220],
      lineWidth: 0.5
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250]
    },
    columnStyles: {
      0: {
        cellWidth: 45,
        fontStyle: 'bold',
        textColor: [0, 0, 0]
      },
      1: {
        cellWidth: 135,
        cellPadding: 3
      }
    },
    margin: { left: 15, right: 15 },
    didParseCell: function(data) {
      // Wrap long text
      if (data.column.index === 1 && data.cell.text[0] && data.cell.text[0].length > 60) {
        data.cell.styles.fontSize = 7;
      }
    }
  });

  // Amount Summary Box and QR Code Section
  yPos = doc.lastAutoTable.finalY + 15;

  // QR Code (left side) - if available
  if (qrCodeDataUrl && payment.status !== 'COMPLETED') {
    const qrX = 15;
    const qrY = yPos;
    const qrSize = 50;

    // QR Code title
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('SCAN TO PAY', qrX, qrY - 3);

    // Add QR code image
    try {
      doc.addImage(qrCodeDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

      // Border around QR code
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(1);
      doc.rect(qrX, qrY, qrSize, qrSize, 'S');
    } catch (error) {
      console.error('Failed to add QR code to PDF:', error);
    }
  }

  // Amount Summary Box (right side)
  const boxX = 120;
  const boxY = yPos;
  const boxWidth = 75;
  const boxHeight = 25;

  // Summary box background
  doc.setFillColor(0, 0, 0);
  doc.roundedRect(boxX, boxY, boxWidth, boxHeight, 2, 2, 'F');

  // Total label
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL AMOUNT:', boxX + 5, boxY + 8);

  // Amount value
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(`${payment.amount} ${payment.currency}`, boxX + 5, boxY + 18);

  // Footer
  const pageHeight = doc.internal.pageSize.height;
  const footerY = pageHeight - 25;

  // Footer line
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(1);
  doc.line(15, footerY - 5, 195, footerY - 5);

  // Footer text
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Thank you for your payment!', 105, footerY, { align: 'center' });
  doc.text('This is a computer-generated invoice and does not require a signature.', 105, footerY + 4, { align: 'center' });

  // Platform info
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.text('Powered by AURAS Pay - Cryptocurrency Payment Platform', 105, footerY + 10, { align: 'center' });

  // Page number
  doc.text(`Page 1 of 1`, 195, footerY + 14, { align: 'right' });

  // Watermark for non-completed payments
  if (payment.status !== 'COMPLETED') {
    doc.setFontSize(50);
    doc.setTextColor(200, 200, 200);
    doc.setFont('helvetica', 'bold');
    doc.saveGraphicsState();
    doc.setGState(new doc.GState({ opacity: 0.1 }));

    const watermarkText = payment.status === 'PENDING' ? 'UNPAID' : payment.status;
    doc.text(watermarkText, 105, 150, {
      align: 'center',
      angle: 45
    });
    doc.restoreGraphicsState();
  }

  return doc;
};

/**
 * Downloads the invoice as a PDF file
 * @param {Object} payment - Payment details
 * @param {Object} merchantInfo - Merchant account information
 * @param {String} qrCodeDataUrl - QR code as base64 data URL (optional)
 */
export const downloadInvoice = (payment, merchantInfo, qrCodeDataUrl = null) => {
  const doc = generateInvoicePDF(payment, merchantInfo, qrCodeDataUrl);
  const fileName = `Invoice_${payment.invoiceId || payment.publicId || payment.id.substring(0, 8)}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};
