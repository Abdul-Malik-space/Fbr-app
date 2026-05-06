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
    // Get all invoices for this user
    const [rows]: any = await pool.query('SELECT *, created_at as createdAt FROM invoices WHERE userEmail = ? ORDER BY created_at DESC', [userEmail]);
    
    // For each invoice, get its items
    for (let inv of rows) {
      const [items]: any = await pool.query('SELECT * FROM invoice_items WHERE invoiceId = ?', [inv.id]);
      inv.items = items;
      // Convert 1/0 to true/false if needed (mysql2 usually does this but just in case)
      inv.isSandbox = !!inv.isSandbox;
      inv.isAdvanceTaxActive = !!inv.isAdvanceTaxActive;
    }

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Invoices GET Error:', error);
    return NextResponse.json({ error: "Failed to fetch invoices" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const userEmail = cookieStore.get("userEmail")?.value;

  if (!userEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connection = await pool.getConnection();
  try {
    const inv = await request.json();
    const id = Date.now().toString();

    await connection.beginTransaction();

    // Insert Invoice
    await connection.query(
      'INSERT INTO invoices (id, userEmail, docType, customerId, customerName, businessName, salesOrigin, supplyDest, subtotal, totalTax, totalFurtherTax, netTotal, status, isSandbox, isAdvanceTaxActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, userEmail, inv.docType, inv.customerId, inv.customerName, inv.businessName, inv.salesOrigin, inv.supplyDest, inv.subtotal, inv.totalTax, inv.totalFurtherTax, inv.netTotal, inv.status || 'draft', inv.isSandbox, inv.isAdvanceTaxActive]
    );

    // Insert Items
    if (inv.items && Array.isArray(inv.items)) {
      for (const item of inv.items) {
        await connection.query(
          'INSERT INTO invoice_items (invoiceId, productId, name, hsCode, price, qty, rpFp, discount, valueExclSt, stRate, salesTax, furtherTaxActive, furtherTax, valueInclSt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [id, item.productId, item.name, item.hsCode, item.price, item.qty, item.rpFp, item.discount, item.valueExclSt, item.stRate, item.salesTax, item.furtherTaxActive, item.furtherTax, item.valueInclSt]
        );
      }
    }

    await connection.commit();
    return NextResponse.json({ ...inv, id, userEmail });
  } catch (error) {
    await connection.rollback();
    console.error('Invoices POST Error:', error);
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 });
  } finally {
    connection.release();
  }
}

export async function PUT(request: Request) {
  const cookieStore = await cookies();
  const userEmail = cookieStore.get("userEmail")?.value;

  if (!userEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connection = await pool.getConnection();
  try {
    const inv = await request.json();
    const { id, items, ...invoiceData } = inv;

    await connection.beginTransaction();

    // Verify ownership first
    const [existing]: any = await connection.query('SELECT userEmail FROM invoices WHERE id = ?', [id]);
    if (!existing[0] || existing[0].userEmail !== userEmail) {
      throw new Error("Unauthorized access to this invoice");
    }

    // Update Invoice
    await connection.query(
      'UPDATE invoices SET docType=?, customerId=?, customerName=?, businessName=?, salesOrigin=?, supplyDest=?, subtotal=?, totalTax=?, totalFurtherTax=?, netTotal=?, status=?, isSandbox=?, isAdvanceTaxActive=? WHERE id=? AND userEmail=?',
      [inv.docType, inv.customerId, inv.customerName, inv.businessName, inv.salesOrigin, inv.supplyDest, inv.subtotal, inv.totalTax, inv.totalFurtherTax, inv.netTotal, inv.status || 'draft', inv.isSandbox, inv.isAdvanceTaxActive, id, userEmail]
    );

    // Update Items: Delete existing and re-insert (simpler than syncing)
    await connection.query('DELETE FROM invoice_items WHERE invoiceId = ?', [id]);
    
    if (items && Array.isArray(items)) {
      for (const item of items) {
        await connection.query(
          'INSERT INTO invoice_items (invoiceId, productId, name, hsCode, price, qty, rpFp, discount, valueExclSt, stRate, salesTax, furtherTaxActive, furtherTax, valueInclSt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [id, item.productId, item.name, item.hsCode, item.price, item.qty, item.rpFp, item.discount, item.valueExclSt, item.stRate, item.salesTax, item.furtherTaxActive, item.furtherTax, item.valueInclSt]
        );
      }
    }

    await connection.commit();
    return NextResponse.json({ message: "Invoice updated successfully" });
  } catch (error: any) {
    await connection.rollback();
    console.error('Invoices PUT Error:', error);
    return NextResponse.json({ error: error.message || "Failed to update invoice" }, { status: 500 });
  } finally {
    connection.release();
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
    // Ensure the invoice belongs to the user before deleting
    const [result]: any = await pool.query('DELETE FROM invoices WHERE id = ? AND userEmail = ?', [id, userEmail]);
    
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Invoice not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ message: "Invoice deleted" });
  } catch (error) {
    console.error('Invoices DELETE Error:', error);
    return NextResponse.json({ error: "Failed to delete invoice" }, { status: 500 });
  }
}
