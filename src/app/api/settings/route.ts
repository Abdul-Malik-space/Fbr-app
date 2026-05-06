import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

const filePath = path.join(process.cwd(), "src/data/settings.json");

export async function GET() {
  const fileData = fs.readFileSync(filePath, "utf8");
  const settings = JSON.parse(fileData);
  return NextResponse.json(settings);
}

export async function POST(request: Request) {
  const updatedSettings = await request.json();
  fs.writeFileSync(filePath, JSON.stringify(updatedSettings, null, 2));
  return NextResponse.json(updatedSettings);
}
