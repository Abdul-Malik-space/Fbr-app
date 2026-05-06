import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/request'

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  
  // Define protected routes
  const isAdminPath = path.startsWith('/admin')
  const isDashboardPath = path.startsWith('/dashboard')
  const isClientsPath = path.startsWith('/clients')
  const isProductsPath = path.startsWith('/products')
  const isInvoicesPath = path.startsWith('/invoices')

  // Get auth info from cookies (more secure than localStorage)
  const userRole = request.cookies.get('userRole')?.value
  const isLoggedIn = request.cookies.get('isLoggedIn')?.value

  if (isAdminPath) {
    if (!isLoggedIn || userRole !== 'admin') {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  if (isDashboardPath || isClientsPath || isProductsPath || isInvoicesPath) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/clients/:path*', '/products/:path*', '/invoices/:path*'],
}
