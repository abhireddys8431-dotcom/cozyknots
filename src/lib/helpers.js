export const currencySymbols = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹'
};

/**
 * Convert and format prices based on active currency selection and rate sheet
 * @param {number} priceInUsd 
 * @param {string} currency 
 * @param {object} rates 
 * @returns {string} Formatted price with correct symbol
 */
export const formatPrice = (priceInUsd, currency, rates = {}) => {
  const rate = rates[currency] || 1;
  const converted = priceInUsd * rate;
  const symbol = currencySymbols[currency] || '$';
  
  if (currency === 'INR') {
    // Round rupees to integer, format with Indian number system
    return `${symbol}${Math.round(converted).toLocaleString('en-IN')}`;
  }
  
  return `${symbol}${converted.toFixed(2)}`;
};
