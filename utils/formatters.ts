
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: 'MAD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value).replace('MAD', 'DH');
};

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('fr-MA').format(value);
};
