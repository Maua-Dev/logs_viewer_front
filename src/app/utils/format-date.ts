const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
})

/** 01/12 14:03:22.123 — horário local, com milissegundos (úteis para ordenar eventos próximos). */
export function formatLogTimestamp(timestamp: number): string {
  const ms = String(timestamp % 1000).padStart(3, '0')
  return `${dateFormatter.format(new Date(timestamp))}.${ms}`
}
