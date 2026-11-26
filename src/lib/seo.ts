// Sem numero de CRMV o site nao deve ser indexado; preencher `site.crmv` libera.
export function robotsContent(crmv: string | null): string | null {
  return crmv ? null : "noindex, nofollow";
}
