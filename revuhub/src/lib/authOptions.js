import GoogleProvider from "next-auth/providers/google";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  callbacks: {
    async signIn({ account }) {
      const res = await fetch(
        process.env.NEXT_PUBLIC_BACKEND_URL + "/api/auth/google",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tokenId: account.id_token }),
        }
      );

      const data = await res.json();
      if (!data.token) return false;

      account.backendToken = data.token;
      account._id = data.user._id;
      account.role = data.user.role;
      account.name = data.user.name;
      account.picture = data.user.picture;

      return true;
    },

    async jwt({ token, account, trigger, session }) {
      if (account) {
        token.backendToken = account.backendToken;
        token._id = account._id;
        token.role = account.role;
        token.name = account.name;
        token.picture = account.picture;
      }

      if (trigger === "update" && session?.user) {
        token.name = session.user.name ?? token.name;
        token.picture = session.user.picture ?? token.picture;
      }

      return token;
    },

    async session({ session, token }) {
      session.user.token = token.backendToken;
      session.user._id = token._id;
      session.user.role = token.role;
      session.user.name = token.name;
      session.user.picture = token.picture;
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};
