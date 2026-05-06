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
    const [rows] = await pool.query('SELECT *, created_at as createdAt FROM products WHERE userEmail = ? ORDER BY created_at DESC', [userEmail]);
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Products GET Error:', error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const userEmail = cookieStore.get("userEmail")?.value;

  if (!userEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const product = await request.json();
    const id = Date.now().toString();

    await pool.query(
      'INSERT INTO products (id, userEmail, name, price, category, sku, hsCode, stock, type, stRate, uom, sro, itemNo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, userEmail, product.name, product.price, product.category, product.sku, product.hsCode, product.stock || 0, product.type, product.stRate, product.uom, product.sro, product.itemNo]
    );

    return NextResponse.json({ ...product, id, userEmail });
  } catch (error) {
    console.error('Products POST Error:', error);
    return NextResponse.json({ error: "Failed to add product" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const cookieStore = await cookies();
  const userEmail = cookieStore.get("userEmail")?.value;

  if (!userEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const product = await request.json();
    
    const [result]: any = await pool.query(
      'UPDATE products SET name=?, price=?, category=?, sku=?, hsCode=?, stock=?, type=?, stRate=?, uom=?, sro=?, itemNo=? WHERE id=? AND userEmail=?',
      [product.name, product.price, product.category, product.sku, product.hsCode, product.stock, product.type, product.stRate, product.uom, product.sro, product.itemNo, product.id, userEmail]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Product not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error('Products PUT Error:', error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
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
    const [result]: any = await pool.query('DELETE FROM products WHERE id = ? AND userEmail = ?', [id, userEmail]);
    
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Product not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted" });
  } catch (error) {
    console.error('Products DELETE Error:', error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
