import { NextResponse, type NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const isLoggedIn =
    request.cookies.has("sb-access-token") ||
    request.cookies
      .getAll()
      .some((cookie) => cookie.name.includes("auth-token"))

  const path = request.nextUrl.pathname

  const publicRoutes = [
    "/auth/login",
    "/auth/signup",
  ]

  const isPublicRoute = publicRoutes.includes(path)

  if (!isLoggedIn && !isPublicRoute) {
    return NextResponse.redirect(new URL("/auth/login", request.url))
  }

  if (isLoggedIn && path === "/auth/login") {
    return NextResponse.redirect(new URL("/", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}