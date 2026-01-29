// import { CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

type HandshakeData = {
    state: string;
    nonce: string;
    codeVerifier: string;
};

const COOKIE_OPTS: Record<string, unknown> = {
    httpOnly: true,
    // secure: process.env.NODE_ENV === "production",
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60, // 10 minutes
};

export class OidcHandshakeState {
    private static STATE = "oidc_state";
    private static NONCE = "oidc_nonce";
    private static VERIFIER = "oidc_pkce_verifier";

    static async store(data: HandshakeData) {
        const c = await cookies();
        c.set(this.STATE, data.state, COOKIE_OPTS);
        c.set(this.NONCE, data.nonce, COOKIE_OPTS);
        c.set(this.VERIFIER, data.codeVerifier, COOKIE_OPTS);
    }

    static async load(): Promise<HandshakeData | null> {
        const c = await cookies();
        const state = c.get(this.STATE)?.value;
        const nonce = c.get(this.NONCE)?.value;
        const codeVerifier = c.get(this.VERIFIER)?.value;

        if (!state || !nonce || !codeVerifier) {
            return null;
        }

        return { state, nonce, codeVerifier };
    }

    static async clear() {
        const c = await cookies();
        c.delete(this.STATE);
        c.delete(this.NONCE);
        c.delete(this.VERIFIER);
    }
}
