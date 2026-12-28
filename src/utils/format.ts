export function formatEur(value: number): string {
  return `€${Math.round(value).toLocaleString('tr-TR')}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('tr-TR');
}

export function formatDateTr(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Oca',
    'Şub',
    'Mar',
    'Nis',
    'May',
    'Haz',
    'Tem',
    'Ağu',
    'Eyl',
    'Eki',
    'Kas',
    'Ara',
  ];
  const m = Number(parts[1]) - 1;
  return `${Number(parts[2])} ${months[m] ?? parts[1]} ${parts[0]}`;
}
