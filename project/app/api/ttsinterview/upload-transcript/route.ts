import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const metadata = formData.get("metadata") as string;

    if (!file) {
      return NextResponse.json({ error: "No file received" }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const uint8 = new Uint8Array(buffer);
    
    // Parse metadata if provided
    let parsedMetadata: {
      userId: string | null;
      userName: string | null;
      jobTitle: string;
      jobDescription: string;
      timestamp: number;
    } = {
      userId: null,
      userName: null,
      jobTitle: 'unknown',
      jobDescription: 'SDE',
      timestamp: Date.now()
    };
    
    if (metadata) {
      try {
        parsedMetadata = { ...parsedMetadata, ...JSON.parse(metadata) };
      } catch (e) {
        console.log('Failed to parse metadata', e);
      }
    }
    
    // Generate user-specific filename
    const userId = parsedMetadata.userId || 'anonymous';
    const userName = parsedMetadata.userName ? String(parsedMetadata.userName).replace(/[^a-zA-Z0-9]/g, '_') : 'user';
    const jobTitle = parsedMetadata.jobTitle ? String(parsedMetadata.jobTitle).replace(/[^a-zA-Z0-9]/g, '_') : 'unknown';
    const jobDescription = parsedMetadata.jobDescription ? String(parsedMetadata.jobDescription).replace(/[^a-zA-Z0-9]/g, '_') : 'unknown';
    const timestamp = parsedMetadata.timestamp || Date.now();
    
    // Create filename: userId-userName-jobTitle-timestamp.txt
    const filename = `transcript-${userId}-${userName}-${jobTitle}-${jobDescription}-${timestamp}.txt`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    const filePath = path.join(uploadsDir, filename);

    // Ensure the uploads folder exists
    await mkdir(uploadsDir, { recursive: true });

    await writeFile(filePath, uint8);

    console.log(`Transcript saved to ${filePath}`);

    return NextResponse.json({ 
      success: true, 
      filename, 
      path: `/uploads/${filename}`,
      metadata: parsedMetadata 
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
