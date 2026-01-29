import { discovery } from 'openid-client'

// const APP_URL = process.env.NEXT_PUBLIC_BASE_URL!
const APP_URL = process.env.NEXT_PUBLIC_APP_URL!
const JUMPCLOUD_CLIENT_ID = process.env.NEXT_PUBLIC_JUMPCLOUD_CLIENT_ID!

const JUMPCLOUD_OIDC_ISSUER = "https://oauth.id.jumpcloud.com";

export const clientConfig = {
    url: JUMPCLOUD_OIDC_ISSUER,
    audience: APP_URL,
    client_id: JUMPCLOUD_CLIENT_ID,
    scope: process.env.JUMPCLOUD_SCOPE!,
    redirect_uri: `${APP_URL}/auth/callback`,
    post_logout_redirect_uri: `${APP_URL}`,
    response_type: 'code',
    grant_type: 'authorization_code',
    post_login_route: `${APP_URL}/auth/login`,
    code_challenge_method: 'S256',
}

// returns the servers configuration
export async function getClientConfig() {
    return await discovery(new URL(clientConfig.url), clientConfig.client_id)
}