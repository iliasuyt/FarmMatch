export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Er ging iets mis. Probeer opnieuw.';
}
