import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Query the database for the user
    const [rows]: any = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Compare hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Set cookies from server side
    const cookieStore = await cookies();
    cookieStore.set("isLoggedIn", "true", { path: '/', maxAge: 86400, sameSite: 'strict' });
    cookieStore.set("userRole", user.role, { path: '/', maxAge: 86400, sameSite: 'strict' });
    cookieStore.set("userEmail", user.email, { path: '/', maxAge: 86400, sameSite: 'strict' });

    // Don't return the password to the client
    const { password: _, ...userWithoutPassword } = user;
    
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
