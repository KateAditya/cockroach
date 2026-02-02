import PDFDocument from "pdfkit";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
} from "docx";
import ExcelJS from "exceljs";

/**
 * Generate PDF for order details
 */
export async function generateOrderPDF(order, project) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Header
      doc.fontSize(20).text("Order Details", { align: "center" });
      doc.moveDown();

      // Company/Store Info
      doc.fontSize(14).text("ProjectMart", { align: "center" });
      doc.fontSize(10).text("Digital Project Marketplace", { align: "center" });
      doc.moveDown(2);

      // Order Information
      doc.fontSize(16).text("Order Information", { underline: true });
      doc.moveDown(0.5);

      doc
        .fontSize(11)
        .text(`Order ID: ${order.id}`, { continued: false })
        .text(
          `Order Date: ${new Date(order.createdAt || order.created_at).toLocaleString()}`,
          { continued: false },
        )
        .text(`Status: ${order.status.toUpperCase()}`, { continued: false });

      if (order.razorpayOrderId) {
        doc.text(`Razorpay Order ID: ${order.razorpayOrderId}`, {
          continued: false,
        });
      }
      if (order.razorpayPaymentId) {
        doc.text(`Payment ID: ${order.razorpayPaymentId}`, {
          continued: false,
        });
      }

      doc.moveDown();

      // Customer Information
      doc.fontSize(16).text("Customer Information", { underline: true });
      doc.moveDown(0.5);

      doc
        .fontSize(11)
        .text(`Name: ${order.userName}`, { continued: false })
        .text(`Email: ${order.email}`, { continued: false })
        .text(`Phone: ${order.phone}`, { continued: false });

      if (order.alternatePhone) {
        doc.text(`Alternate Phone: ${order.alternatePhone}`, {
          continued: false,
        });
      }

      // Delivery Address
      if (order.addressLine1) {
        doc.moveDown(0.5);
        doc.fontSize(14).text("Delivery Address", { underline: true });
        doc.moveDown(0.3);
        doc.fontSize(11).text(order.addressLine1, { continued: false });
        if (order.addressLine2) {
          doc.text(order.addressLine2, { continued: false });
        }
        if (order.landmark) {
          doc.text(`Landmark: ${order.landmark}`, { continued: false });
        }
        doc.text(`${order.city}, ${order.state} - ${order.pincode}`, {
          continued: false,
        });
        if (order.country && order.country !== "India") {
          doc.text(order.country, { continued: false });
        }
      }

      doc.moveDown();

      // Project Information
      doc.fontSize(16).text("Project Information", { underline: true });
      doc.moveDown(0.5);

      doc
        .fontSize(11)
        .text(`Project: ${project.title}`, { continued: false })
        .text(
          `Description: ${project.description.substring(0, 200)}${project.description.length > 200 ? "..." : ""}`,
          { continued: false },
        );

      if (
        project.techStack &&
        Array.isArray(project.techStack) &&
        project.techStack.length > 0
      ) {
        doc.text(`Tech Stack: ${project.techStack.join(", ")}`, {
          continued: false,
        });
      }

      doc.moveDown();

      // Addons Information
      if (
        order.selectedAddons &&
        Array.isArray(order.selectedAddons) &&
        order.selectedAddons.length > 0
      ) {
        doc.fontSize(16).text("Selected Add-ons", { underline: true });
        doc.moveDown(0.5);

        order.selectedAddons.forEach((addon, index) => {
          if (typeof addon === "object" && addon.name) {
            doc
              .fontSize(11)
              .text(
                `${index + 1}. ${addon.name} - $${parseFloat(addon.price || 0).toFixed(2)}`,
                { continued: false },
              );
          }
        });
        doc.moveDown();
      }

      // Pricing Information
      doc.fontSize(16).text("Pricing Information", { underline: true });
      doc.moveDown(0.5);

      const basePrice = parseFloat(order.amount || 0);
      const addonsTotal =
        order.selectedAddons && Array.isArray(order.selectedAddons)
          ? order.selectedAddons.reduce((sum, addon) => {
              if (typeof addon === "object" && addon.price) {
                return sum + parseFloat(addon.price || 0);
              }
              return sum;
            }, 0)
          : 0;
      const total = basePrice + addonsTotal;

      doc
        .fontSize(11)
        .text(`Base Price: $${basePrice.toFixed(2)}`, { continued: false });

      if (addonsTotal > 0) {
        doc.text(`Add-ons: $${addonsTotal.toFixed(2)}`, { continued: false });
      }

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text(`Total Amount: $${total.toFixed(2)}`, { continued: false });

      doc.moveDown(2);

      // Footer
      doc
        .fontSize(8)
        .text("Thank you for your purchase!", { align: "center" })
        .text("This is an automated invoice generated by ProjectMart.", {
          align: "center",
        });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate Word document for order details
 */
export async function generateOrderWord(order, project) {
  const addonsTotal =
    order.selectedAddons && Array.isArray(order.selectedAddons)
      ? order.selectedAddons.reduce((sum, addon) => {
          if (typeof addon === "object" && addon.price) {
            return sum + parseFloat(addon.price || 0);
          }
          return sum;
        }, 0)
      : 0;
  const total = parseFloat(order.amount || 0) + addonsTotal;

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: "Order Details",
                bold: true,
                size: 32,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "ProjectMart - Digital Project Marketplace",
                size: 20,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Order Information",
                bold: true,
                size: 24,
                underline: {},
              }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Order ID: ${order.id}`,
                size: 22,
              }),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Order Date: ${new Date(order.createdAt || order.created_at).toLocaleString()}`,
                size: 22,
              }),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Status: ${order.status.toUpperCase()}`,
                size: 22,
              }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Customer Information",
                bold: true,
                size: 24,
                underline: {},
              }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Name: ${order.userName}`,
                size: 22,
              }),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Email: ${order.email}`,
                size: 22,
              }),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Phone: ${order.phone}`,
                size: 22,
              }),
            ],
            spacing: { after: 100 },
          }),
          ...(order.alternatePhone
            ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Alternate Phone: ${order.alternatePhone}`,
                      size: 22,
                    }),
                  ],
                  spacing: { after: 100 },
                }),
              ]
            : []),
          ...(order.addressLine1
            ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Delivery Address",
                      bold: true,
                      size: 24,
                      underline: {},
                    }),
                  ],
                  spacing: { after: 200, before: 100 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: order.addressLine1,
                      size: 22,
                    }),
                  ],
                  spacing: { after: 100 },
                }),
                ...(order.addressLine2
                  ? [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: order.addressLine2,
                            size: 22,
                          }),
                        ],
                        spacing: { after: 100 },
                      }),
                    ]
                  : []),
                ...(order.landmark
                  ? [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: `Landmark: ${order.landmark}`,
                            size: 22,
                          }),
                        ],
                        spacing: { after: 100 },
                      }),
                    ]
                  : []),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${order.city}, ${order.state} - ${order.pincode}`,
                      size: 22,
                    }),
                  ],
                  spacing: { after: 100 },
                }),
                ...(order.country && order.country !== "India"
                  ? [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: order.country,
                            size: 22,
                          }),
                        ],
                        spacing: { after: 100 },
                      }),
                    ]
                  : []),
              ]
            : []),
          new Paragraph({
            children: [
              new TextRun({
                text: "Project Information",
                bold: true,
                size: 24,
                underline: {},
              }),
            ],
            spacing: { after: 200, before: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Project: ${project.title}`,
                size: 22,
              }),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Description: ${project.description.substring(0, 300)}${project.description.length > 300 ? "..." : ""}`,
                size: 22,
              }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Pricing Information",
                bold: true,
                size: 24,
                underline: {},
              }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Base Price: $${parseFloat(order.amount || 0).toFixed(2)}`,
                size: 22,
              }),
            ],
            spacing: { after: 100 },
          }),
          ...(addonsTotal > 0
            ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Add-ons: $${addonsTotal.toFixed(2)}`,
                      size: 22,
                    }),
                  ],
                  spacing: { after: 100 },
                }),
              ]
            : []),
          new Paragraph({
            children: [
              new TextRun({
                text: `Total Amount: $${total.toFixed(2)}`,
                bold: true,
                size: 24,
              }),
            ],
            spacing: { after: 400 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Thank you for your purchase!",
                size: 20,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "This is an automated invoice generated by ProjectMart.",
                size: 18,
                italics: true,
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
        ],
      },
    ],
  });

  return await Packer.toBuffer(doc);
}

/**
 * Generate Excel file for order details
 */
export async function generateOrderExcel(order, project) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Order Details");

  // Set column widths
  worksheet.getColumn(1).width = 25;
  worksheet.getColumn(2).width = 40;

  // Header
  worksheet.mergeCells("A1:B1");
  const headerCell = worksheet.getCell("A1");
  headerCell.value = "Order Details";
  headerCell.font = { size: 16, bold: true };
  headerCell.alignment = { horizontal: "center", vertical: "middle" };
  worksheet.getRow(1).height = 30;

  worksheet.mergeCells("A2:B2");
  const subtitleCell = worksheet.getCell("A2");
  subtitleCell.value = "ProjectMart - Digital Project Marketplace";
  subtitleCell.font = { size: 12 };
  subtitleCell.alignment = { horizontal: "center" };
  worksheet.getRow(2).height = 20;

  let currentRow = 4;

  // Order Information
  worksheet.getCell(`A${currentRow}`).value = "Order Information";
  worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
  currentRow++;

  const orderData = [
    ["Order ID", order.id],
    [
      "Order Date",
      new Date(order.createdAt || order.created_at).toLocaleString(),
    ],
    ["Status", order.status.toUpperCase()],
  ];

  if (order.razorpayOrderId) {
    orderData.push(["Razorpay Order ID", order.razorpayOrderId]);
  }
  if (order.razorpayPaymentId) {
    orderData.push(["Payment ID", order.razorpayPaymentId]);
  }

  orderData.forEach(([label, value]) => {
    worksheet.getCell(`A${currentRow}`).value = label;
    worksheet.getCell(`A${currentRow}`).font = { bold: true };
    worksheet.getCell(`B${currentRow}`).value = value;
    currentRow++;
  });

  currentRow++;

  // Customer Information
  worksheet.getCell(`A${currentRow}`).value = "Customer Information";
  worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
  currentRow++;

  const customerData = [
    ["Name", order.userName],
    ["Email", order.email],
    ["Phone", order.phone],
  ];

  if (order.alternatePhone) {
    customerData.push(["Alternate Phone", order.alternatePhone]);
  }

  customerData.forEach(([label, value]) => {
    worksheet.getCell(`A${currentRow}`).value = label;
    worksheet.getCell(`A${currentRow}`).font = { bold: true };
    worksheet.getCell(`B${currentRow}`).value = value;
    currentRow++;
  });

  // Delivery Address
  if (order.addressLine1) {
    currentRow++;
    worksheet.getCell(`A${currentRow}`).value = "Delivery Address";
    worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
    currentRow++;

    const addressData = [["Address Line 1", order.addressLine1]];

    if (order.addressLine2) {
      addressData.push(["Address Line 2", order.addressLine2]);
    }
    if (order.landmark) {
      addressData.push(["Landmark", order.landmark]);
    }
    addressData.push(["City", order.city]);
    addressData.push(["State", order.state]);
    addressData.push(["Pincode", order.pincode]);
    if (order.country && order.country !== "India") {
      addressData.push(["Country", order.country]);
    }

    addressData.forEach(([label, value]) => {
      worksheet.getCell(`A${currentRow}`).value = label;
      worksheet.getCell(`A${currentRow}`).font = { bold: true };
      worksheet.getCell(`B${currentRow}`).value = value;
      currentRow++;
    });
  }

  currentRow++;

  // Project Information
  worksheet.getCell(`A${currentRow}`).value = "Project Information";
  worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
  currentRow++;

  const projectData = [
    ["Project Title", project.title],
    ["Description", project.description],
  ];

  if (
    project.techStack &&
    Array.isArray(project.techStack) &&
    project.techStack.length > 0
  ) {
    projectData.push(["Tech Stack", project.techStack.join(", ")]);
  }

  projectData.forEach(([label, value]) => {
    worksheet.getCell(`A${currentRow}`).value = label;
    worksheet.getCell(`A${currentRow}`).font = { bold: true };
    worksheet.getCell(`B${currentRow}`).value = value;
    worksheet.getCell(`B${currentRow}`).alignment = { wrapText: true };
    currentRow++;
  });

  currentRow++;

  // Addons
  if (
    order.selectedAddons &&
    Array.isArray(order.selectedAddons) &&
    order.selectedAddons.length > 0
  ) {
    worksheet.getCell(`A${currentRow}`).value = "Selected Add-ons";
    worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
    currentRow++;

    order.selectedAddons.forEach((addon, index) => {
      if (typeof addon === "object" && addon.name) {
        worksheet.getCell(`A${currentRow}`).value =
          `${index + 1}. ${addon.name}`;
        worksheet.getCell(`B${currentRow}`).value =
          `$${parseFloat(addon.price || 0).toFixed(2)}`;
        currentRow++;
      }
    });

    currentRow++;
  }

  // Pricing Information
  worksheet.getCell(`A${currentRow}`).value = "Pricing Information";
  worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
  currentRow++;

  const addonsTotal =
    order.selectedAddons && Array.isArray(order.selectedAddons)
      ? order.selectedAddons.reduce((sum, addon) => {
          if (typeof addon === "object" && addon.price) {
            return sum + parseFloat(addon.price || 0);
          }
          return sum;
        }, 0)
      : 0;
  const total = parseFloat(order.amount || 0) + addonsTotal;

  worksheet.getCell(`A${currentRow}`).value = "Base Price";
  worksheet.getCell(`A${currentRow}`).font = { bold: true };
  worksheet.getCell(`B${currentRow}`).value =
    `$${parseFloat(order.amount || 0).toFixed(2)}`;
  currentRow++;

  if (addonsTotal > 0) {
    worksheet.getCell(`A${currentRow}`).value = "Add-ons Total";
    worksheet.getCell(`A${currentRow}`).font = { bold: true };
    worksheet.getCell(`B${currentRow}`).value = `$${addonsTotal.toFixed(2)}`;
    currentRow++;
  }

  worksheet.getCell(`A${currentRow}`).value = "Total Amount";
  worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
  worksheet.getCell(`B${currentRow}`).value = `$${total.toFixed(2)}`;
  worksheet.getCell(`B${currentRow}`).font = { bold: true, size: 12 };
  worksheet.getCell(`B${currentRow}`).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE0E0E0" },
  };

  return await workbook.xlsx.writeBuffer();
}
