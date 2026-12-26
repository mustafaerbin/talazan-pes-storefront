/** Kiracı değişiminde scoped state sıfırlanmalı; ilk yüklemede mevcut depo korunmalı. */
export function shouldResetTenantScopedState(
  previousFirmaId: number | null | undefined,
  nextFirmaId: number,
): boolean {
  return previousFirmaId != null && previousFirmaId !== nextFirmaId;
}