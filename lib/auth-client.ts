import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    // If baseURL is not provided, it will use the current origin
    // which is correct for Next.js same-origin deployment.
});

export const { signIn, signUp, signOut, useSession } = authClient;
