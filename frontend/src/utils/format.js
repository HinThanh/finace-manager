export const formatCurrency = (amount, language = 'ja') => {
    const localeMap = {
        vi: 'vi-VN',
        ja: 'ja-JP',
        en: 'en-US'
    };

    const currencyMap = {
        vi: 'VND',
        ja: 'JPY',
        en: 'USD'
    };

    const locale = localeMap[language] || 'ja-JP';
    const currency = currencyMap[language] || 'JPY';

    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
        maximumFractionDigits: (currency === 'VND' || currency === 'JPY') ? 0 : 2
    }).format(amount);
};
