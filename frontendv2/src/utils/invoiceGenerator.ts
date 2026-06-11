import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Payment {
  id: string;
  publicId?: string;
  invoiceId?: string;
  label?: string;
  message?: string;
  network: string;
  amount: string | number;
  currency: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  recipientAddress?: string;
  transactionHash?: string;
}

interface MerchantInfo {
  name?: string;
  companyName?: string;
  legalTradeName?: string;
  registeredAddress?: string;
  address?: string;
  location?: string;
  city?: string;
  postalCode?: string;
  zipCode?: string;
  country?: string;
  companyMobile?: string;
  email?: string;
  taxNumber?: string;
}

export const generateInvoicePDF = (
  payment: Payment,
  merchantInfo: MerchantInfo,
  qrCodeDataUrl: string | null = null
): jsPDF => {
  const doc = new jsPDF();

  doc.setFillColor(0, 0, 0);
  doc.rect(0, 0, 210, 40, "F");

  const businessName = merchantInfo.companyName || merchantInfo.name || "INVOICE";
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(businessName.toUpperCase(), 15, 22);

  doc.setFontSize(26);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", 140, 22);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const invoiceNumber = (payment.invoiceId || payment.publicId || payment.id.substring(0, 8)).toUpperCase();
  doc.text(`Invoice #: ${invoiceNumber}`, 140, 30);
  doc.text(`Date: ${new Date(payment.createdAt).toLocaleDateString()}`, 140, 35);

  doc.setTextColor(0, 0, 0);

  let yPos = 50;
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("MERCHANT INFORMATION", 15, yPos);

  yPos += 7;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  if (merchantInfo.name) {
    doc.setFont("helvetica", "bold");
    doc.text(merchantInfo.name, 15, yPos);
    yPos += 5;
    doc.setFont("helvetica", "normal");
  }
  if (merchantInfo.legalTradeName || merchantInfo.companyName) {
    doc.text((merchantInfo.legalTradeName || merchantInfo.companyName)!, 15, yPos);
    yPos += 5;
  }
  if (merchantInfo.registeredAddress) {
    doc.text(merchantInfo.registeredAddress, 15, yPos);
    yPos += 5;
  } else if (merchantInfo.address) {
    doc.text(merchantInfo.address, 15, yPos);
    yPos += 5;
  }
  if (merchantInfo.location) { doc.text(merchantInfo.location, 15, yPos); yPos += 5; }
  if (merchantInfo.city) { doc.text(merchantInfo.city, 15, yPos); yPos += 5; }
  if (merchantInfo.postalCode || merchantInfo.zipCode) { doc.text((merchantInfo.postalCode || merchantInfo.zipCode)!, 15, yPos); yPos += 5; }
  if (merchantInfo.country) { doc.text(merchantInfo.country, 15, yPos); yPos += 5; }
  if (merchantInfo.companyMobile) { doc.text(`Mobile: ${merchantInfo.companyMobile}`, 15, yPos); yPos += 5; }
  if (merchantInfo.email) { doc.text(`Email: ${merchantInfo.email}`, 15, yPos); yPos += 5; }
  if (merchantInfo.taxNumber) { doc.text(`Tax Number: ${merchantInfo.taxNumber}`, 15, yPos); yPos += 5; }

  const statusY = 50;
  const statusConfigs: Record<string, { color: [number, number, number]; text: string; icon: string }> = {
    COMPLETED: { color: [0, 0, 0], text: "PAID", icon: "✓" },
    PENDING: { color: [100, 100, 100], text: "PENDING", icon: "⏱" },
    EXPIRED: { color: [150, 150, 150], text: "EXPIRED", icon: "✕" },
    FAILED: { color: [80, 80, 80], text: "FAILED", icon: "✕" },
  };
  const statusConfig = statusConfigs[payment.status] || statusConfigs.PENDING;
  doc.setFillColor(...statusConfig.color);
  doc.roundedRect(140, statusY - 5, 55, 10, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`${statusConfig.icon} ${statusConfig.text}`, 167.5, statusY + 1, { align: "center" });

  doc.setTextColor(0, 0, 0);

  yPos = Math.max(yPos, 75);
  yPos += 10;

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("PAYMENT DETAILS", 15, yPos);
  yPos += 2;

  const networkLabels: Record<string, string> = {
    solana: "Solana",
    bitcoin: "Bitcoin",
    ethereum: "Ethereum",
    bnb: "BNB Smart Chain",
    tron: "Tron",
  };

  const paymentDetailsData: string[][] = [];
  if (payment.label) paymentDetailsData.push(["Description", payment.label]);
  if (payment.message) paymentDetailsData.push(["Message", payment.message]);
  paymentDetailsData.push(["Network", networkLabels[payment.network] || payment.network]);
  paymentDetailsData.push(["Amount", `${payment.amount} ${payment.currency}`]);
  paymentDetailsData.push(["Created", new Date(payment.createdAt).toLocaleString()]);
  if (payment.status === "COMPLETED" && payment.updatedAt) {
    paymentDetailsData.push(["Completed", new Date(payment.updatedAt).toLocaleString()]);
  }
  if (payment.recipientAddress) paymentDetailsData.push(["Recipient Address", payment.recipientAddress]);
  if (payment.transactionHash) paymentDetailsData.push(["Transaction Hash", payment.transactionHash]);
  if (payment.publicId) paymentDetailsData.push(["Payment ID", payment.publicId]);

  autoTable(doc, {
    startY: yPos + 3,
    head: [],
    body: paymentDetailsData,
    theme: "plain",
    bodyStyles: { fontSize: 9, textColor: [0, 0, 0], lineColor: [220, 220, 220], lineWidth: 0.5 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    columnStyles: {
      0: { cellWidth: 45, fontStyle: "bold", textColor: [0, 0, 0] },
      1: { cellWidth: 135, cellPadding: 3 },
    },
    margin: { left: 15, right: 15 },
    didParseCell: (data) => {
      if (data.column.index === 1 && data.cell.text[0]?.length > 60) {
        data.cell.styles.fontSize = 7;
      }
    },
  });

  // @ts-expect-error jspdf-autotable extends jsPDF
  yPos = doc.lastAutoTable.finalY + 15;

  if (qrCodeDataUrl && payment.status !== "COMPLETED") {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.text("SCAN TO PAY", 15, yPos - 3);
    try {
      doc.addImage(qrCodeDataUrl, "PNG", 15, yPos, 50, 50);
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(1);
      doc.rect(15, yPos, 50, 50, "S");
    } catch {}
  }

  doc.setFillColor(0, 0, 0);
  doc.roundedRect(120, yPos, 75, 25, 2, 2, "F");
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("TOTAL AMOUNT:", 125, yPos + 8);
  doc.setFontSize(16);
  doc.text(`${payment.amount} ${payment.currency}`, 125, yPos + 18);

  const pageHeight = doc.internal.pageSize.height;
  const footerY = pageHeight - 25;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(1);
  doc.line(15, footerY - 5, 195, footerY - 5);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("Thank you for your payment!", 105, footerY, { align: "center" });
  doc.text("This is a computer-generated invoice and does not require a signature.", 105, footerY + 4, { align: "center" });
  doc.setFontSize(7);
  doc.text("Powered by AURAS Pay - Cryptocurrency Payment Platform", 105, footerY + 10, { align: "center" });
  doc.text("Page 1 of 1", 195, footerY + 14, { align: "right" });

  return doc;
};

export const downloadInvoice = (
  payment: Payment,
  merchantInfo: MerchantInfo,
  qrCodeDataUrl: string | null = null
) => {
  const doc = generateInvoicePDF(payment, merchantInfo, qrCodeDataUrl);
  const fileName = `Invoice_${payment.invoiceId || payment.publicId || payment.id.substring(0, 8)}_${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(fileName);
};
