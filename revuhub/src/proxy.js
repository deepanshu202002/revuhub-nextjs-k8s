import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: {
    authorized: ({ req, token }) => {
      const path = req.nextUrl.pathname;

      // If user is not logged in → block all protected pages
      if (!token) return false;

      // If accessing admin page → must have role=admin
      if (path.startsWith("/admin")) {
        return token.role === "admin"; // ✅ Only admin allowed
      }

      return true; // ✅ Logged-in users allowed everywhere else
    },
  },
});

export const config = {
  matcher: ["/create-review", "/profile", "/my-reviews", "/admin/:path*"],
};
