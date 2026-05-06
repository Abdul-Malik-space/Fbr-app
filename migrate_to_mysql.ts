import fs from 'fs';
import path from 'path';
import pool from './src/lib/db';
import bcrypt from 'bcryptjs';

async function migrate() {
  console.log('Starting migration...');

  try {
    // 1. Migrate Users
    const usersPath = path.join(process.cwd(), 'src/data/users.json');
    if (fs.existsSync(usersPath)) {
      const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
      for (const user of users) {
        await pool.query(
          'INSERT IGNORE INTO users (id, email, password, role) VALUES (?, ?, ?, ?)',
          [user.id || Date.now().toString(), user.email, user.password, user.role || 'user']
        );
      }
      console.log('Users migrated.');
    }

    // 2. Migrate Clients
    const clientsPath = path.join(process.cwd(), 'src/data/clients.json');
    if (fs.existsSync(clientsPath)) {
      const clients = JSON.parse(fs.readFileSync(clientsPath, 'utf8'));
      for (const client of clients) {
        await pool.query(
          'INSERT IGNORE INTO clients (id, userEmail, name, ntnCnic, type, address, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [client.id, client.userEmail, client.name, client.ntnCnic, client.type, client.address, client.phone, client.email]
        );
      }
      console.log('Clients migrated.');
    }

    // 3. Migrate Products
    const productsPath = path.join(process.cwd(), 'src/data/products.json');
    if (fs.existsSync(productsPath)) {
      const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
      for (const prod of products) {
        await pool.query(
          'INSERT IGNORE INTO products (id, userEmail, name, price, category, sku, hsCode, stock, type, stRate, uom, sro, itemNo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [prod.id, prod.userEmail, prod.name, prod.price, prod.category, prod.sku, prod.hsCode, prod.stock, prod.type, prod.stRate, prod.uom, prod.sro, prod.itemNo]
        );
      }
      console.log('Products migrated.');
    }

    // 4. Migrate Invoices
    const invoicesPath = path.join(process.cwd(), 'src/data/invoices.json');
    if (fs.existsSync(invoicesPath)) {
      const invoices = JSON.parse(fs.readFileSync(invoicesPath, 'utf8'));
      for (const inv of invoices) {
        await pool.query(
          'INSERT IGNORE INTO invoices (id, userEmail, docType, customerId, customerName, businessName, salesOrigin, supplyDest, subtotal, totalTax, totalFurtherTax, netTotal, status, isSandbox, isAdvanceTaxActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [inv.id, inv.userEmail, inv.docType, inv.customerId, inv.customerName, inv.businessName, inv.salesOrigin, inv.supplyDest, inv.subtotal, inv.totalTax, inv.totalFurtherTax, inv.netTotal, inv.status, inv.isSandbox, inv.isAdvanceTaxActive]
        );

        if (inv.items && Array.isArray(inv.items)) {
          for (const item of inv.items) {
            await pool.query(
              'INSERT INTO invoice_items (invoiceId, productId, name, hsCode, price, qty, rpFp, discount, valueExclSt, stRate, salesTax, furtherTaxActive, furtherTax, valueInclSt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
              [inv.id, item.productId, item.name, item.hsCode, item.price, item.qty, item.rpFp, item.discount, item.valueExclSt, item.stRate, item.salesTax, item.furtherTaxActive, item.furtherTax, item.valueInclSt]
            );
          }
        }
      }
      console.log('Invoices migrated.');
    }

    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
