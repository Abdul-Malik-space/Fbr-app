import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import pool from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET() {
  const cookieStore = await cookies();
  const userEmail = cookieStore.get("userEmail")?.value;

  if (!userEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [rows] = await pool.query('SELECT *, created_at as createdAt FROM clients WHERE userEmail = ? ORDER BY created_at DESC', [userEmail]);
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Clients GET Error:', error);
    return NextResponse.json({ error: "Failed to fetch clients" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const userEmail = cookieStore.get("userEmail")?.value;

  if (!userEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await request.json();
    const id = Date.now().toString();

    await pool.query(
      'INSERT INTO clients (id, userEmail, name, ntnCnic, type, address, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, userEmail, client.name, client.ntnCnic, client.type || 'REGISTERED', client.address, client.phone, client.email]
    );

    return NextResponse.json({ ...client, id, userEmail });
  } catch (error) {
    console.error('Clients POST Error:', error);
    return NextResponse.json({ error: "Failed to add client" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const cookieStore = await cookies();
  const userEmail = cookieStore.get("userEmail")?.value;

  if (!userEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = await request.json();
    
    const [result]: any = await pool.query(
      'UPDATE clients SET name=?, ntnCnic=?, type=?, address=?, phone=?, email=? WHERE id=? AND userEmail=?',
      [client.name, client.ntnCnic, client.type, client.address, client.phone, client.email, client.id, userEmail]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Client not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json(client);
  } catch (error) {
    console.error('Clients PUT Error:', error);
    return NextResponse.json({ error: "Failed to update client" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const cookieStore = await cookies();
  const userEmail = cookieStore.get("userEmail")?.value;

  if (!userEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await request.json();
    const [result]: any = await pool.query('DELETE FROM clients WHERE id = ? AND userEmail = ?', [id, userEmail]);
    
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Client not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ message: "Client deleted" });
  } catch (error) {
    console.error('Clients DELETE Error:', error);
    return NextResponse.json({ error: "Failed to delete client" }, { status: 500 });
  }
}
