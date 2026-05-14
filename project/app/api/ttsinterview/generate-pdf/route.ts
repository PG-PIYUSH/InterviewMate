import { NextRequest, NextResponse } from "next/server";

function generatePDFContent(answers: any[], metadata: any): string {
  const header = `
    <div style="font-family: Arial, sans-serif; padding: 20px; border-bottom: 2px solid #333;">
      <h1 style="color: #333; margin: 0;">Interview Transcript</h1>
      <div style="margin-top: 10px; color: #666; font-size: 14px;">
        <strong>Candidate:</strong> ${metadata.userName || 'Anonymous'}<br>
        <strong>Position:</strong> ${metadata.jobTitle || 'Unknown'}<br>
        <strong>Date:</strong> ${new Date(metadata.timestamp || Date.now()).toLocaleDateString()}<br>
        <strong>Level:</strong> ${metadata.level || 'N/A'} | <strong>Type:</strong> ${metadata.type || 'N/A'} | <strong>Duration:</strong> ${metadata.duration || 'N/A'} min
      </div>
    </div>
  `;

  const questions = answers.map((a, i) => `
    <div style="margin: 20px 0; page-break-inside: avoid;">
      <h2 style="color: #2563eb; margin-bottom: 8px; font-size: 16px;">
        Question ${i + 1}: ${a.question}
      </h2>
      ${a.suggested_points && a.suggested_points.length > 0 ? `
        <div style="background: #f0f9ff; padding: 8px; border-radius: 4px; margin-bottom: 10px; font-size: 12px; color: #0369a1;">
          <strong>Suggested Points:</strong> ${a.suggested_points.join(", ")}
        </div>
      ` : ''}
      <div style="background: #f9fafb; padding: 12px; border-radius: 4px; border-left: 3px solid #6b7280;">
        <strong style="color: #374151; font-size: 14px;">Answer:</strong>
        <div style="margin-top: 8px; color: #111827; line-height: 1.5;">
          ${a.answer || "(No answer provided)"}
        </div>
      </div>
    </div>
  `).join('');

  const footer = `
    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px;">
      Generated on ${new Date().toLocaleString()} | AI Interview System
    </div>
  `;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Interview Transcript</title>
      <style>
        @page {
          margin: 20px;
          size: A4;
        }
        body {
          margin: 0;
          padding: 0;
          font-family: Arial, sans-serif;
          font-size: 12px;
          line-height: 1.4;
          color: #000;
        }
      </style>
    </head>
    <body>
      ${header}
      ${questions}
      ${footer}
    </body>
    </html>
  `;
}

export async function POST(req: NextRequest) {
  try {
    const { answers, metadata } = await req.json();

    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Invalid answers data" }, { status: 400 });
    }

    // Generate HTML content for PDF
    const htmlContent = generatePDFContent(answers, metadata || {});

    // For now, we'll return the HTML content and let the browser handle PDF generation
    // In a production environment, you might want to use a library like Puppeteer or jsPDF
    return NextResponse.json({ 
      success: true, 
      htmlContent,
      filename: `transcript-${metadata?.userName || 'anonymous'}-${metadata?.jobTitle || 'unknown'}-${Date.now()}.pdf`
    });

  } catch (error) {
    console.error("PDF generation error:", error);
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
  }
}
