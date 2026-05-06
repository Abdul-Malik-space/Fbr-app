import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";

export const dynamic = 'force-dynamic';

async function checkAdmin() {
  const cookieStore = await cookies();
  const role = cookieStore.get("userRole")?.value;
  return role === "admin";
}

export async function GET() {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [rows]: any = await pool.query('SELECT id, email, role, created_at FROM users ORDER BY created_at DESC');
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Users GET Error:', error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const newUser = await request.json();
    
    // Check if user exists
    const [exists]: any = await pool.query('SELECT id FROM users WHERE email = ?', [newUser.email]);
    if (exists.length > 0) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    // Hash the password
    let hashedPassword = "";
    if (newUser.password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(newUser.password, salt);
    }

    const id = Date.now().toString();
    await pool.query(
      'INSERT INTO users (id, email, password, role) VALUES (?, ?, ?, ?)',
      [id, newUser.email, hashedPassword, newUser.role || 'user']
    );
    
    return NextResponse.json({ id, email: newUser.email, role: newUser.role || 'user' });
  } catch (error) {
    console.error('Users POST Error:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const updatedUser = await request.json();
    
    // If password is being updated, hash it
    if (updatedUser.password && !updatedUser.password.startsWith("$2b$")) {
      const salt = await bcrypt.genSalt(10);
      updatedUser.password = await bcrypt.hash(updatedUser.password, salt);
      await pool.query(
        'UPDATE users SET email=?, password=?, role=? WHERE id=?',
        [updatedUser.email, updatedUser.password, updatedUser.role, updatedUser.id]
      );
    } else {
      await pool.query(
        'UPDATE users SET email=?, role=? WHERE id=?',
        [updatedUser.email, updatedUser.role, updatedUser.id]
      );
    }

    return NextResponse.json({ message: "User updated" });
  } catch (error) {
    console.error('Users PUT Error:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await request.json();
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    return NextResponse.json({ message: "User deleted" });
  } catch (error) {
    console.error('Users DELETE Error:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
