/** Dev-only: set NEXT_PUBLIC_BYPASS_AUTH=true in .env.local */
export function isAuthBypassed(): boolean {
  return process.env.NEXT_PUBLIC_BYPASS_AUTH === 'true';
}
