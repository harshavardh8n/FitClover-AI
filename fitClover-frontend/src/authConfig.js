const KEYCLOAK_URL = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8181';
const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI || window.location.origin;

export const authConfig = {
  clientId: 'oauth2-pkce-client',
  authorizationEndpoint: `${KEYCLOAK_URL}/realms/fitness-oauth2/protocol/openid-connect/auth`,
  tokenEndpoint: `${KEYCLOAK_URL}/realms/fitness-oauth2/protocol/openid-connect/token`,
  redirectUri: REDIRECT_URI,
  scope: 'openid profile email offline_access',
  onRefreshTokenExpire: (event) => event.logIn(),
};