import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import fs from "fs/promises";
import path from "path";

export async function GET(req: Request) {
  // 1. Verify the user is an ADMIN
  const cookieStore = await cookies();
  const session = await getSession(cookieStore.get("tbb_token")?.value);

  if (!session || session.role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // 2. Get the filename
  const { searchParams } = new URL(req.url);
  const filename = searchParams.get("file");

  if (!filename) return new NextResponse("File not specified", { status: 400 });

  try {
    const filepath = path.join(process.cwd(), "private-uploads/ids", filename);
    const fileBuffer = await fs.readFile(filepath);
    
    // 3. Dynamically figure out the image type based on the extension
    const ext = path.extname(filename).toLowerCase();
    let contentType = "image/jpeg"; // Default
    
    if (ext === ".png") contentType = "image/png";
    else if (ext === ".webp") contentType = "image/webp";
    else if (ext === ".gif") contentType = "image/gif";

    // 4. Send the image
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType, 
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Error loading secure ID:", error);
    return new NextResponse("Image not found", { status: 404 });
  }
}