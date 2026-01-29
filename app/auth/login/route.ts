import { NextResponse } from "next/server";
import * as client from 'openid-client'
import { clientConfig, getClientConfig } from "../lib";
import { OidcHandshakeState } from "../oidc-handshake-state";

type parameters = {
    redirect_uri: string;
    scope: string;
    code_challenge: string;
    nonce: string;
    state: string;
    code_challenge_method: string;
    client_id: string;
    response_type: string;
}

export async function GET(request: Request) {
    let code_verifier = client.randomPKCECodeVerifier()
    let code_challenge = await client.calculatePKCECodeChallenge(code_verifier)
    let openIdClientConfig
    try {
        openIdClientConfig = await getClientConfig()
    } catch (error) {
        console.error("Error getting client config:", error);
        return new NextResponse("Error getting client config", { status: 500 });
    }
    let parameters: parameters = {
        redirect_uri: clientConfig.redirect_uri,
        scope: clientConfig.scope,
        code_challenge,
        code_challenge_method: 'S256',
        client_id: clientConfig.client_id,
        response_type: 'code',
        nonce: client.randomNonce(),
        state: client.randomState(),
    }

    if (!clientConfig.client_id) {
        return new NextResponse("Missing JUMPCLOUD_CLIENT_ID", { status: 500 });
    }

    let redirectTo = client.buildAuthorizationUrl(openIdClientConfig, parameters)

    await OidcHandshakeState.store({
        state: parameters.state,
        nonce: parameters.nonce,
        codeVerifier: code_verifier,
    })

    // --- Redirect browser ---
    return NextResponse.redirect(redirectTo, 302);
}