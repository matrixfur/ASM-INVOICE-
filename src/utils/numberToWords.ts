export function numberToWords(num: number): string {
  const a = [
    '',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];
  const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  const convert = (n: number): string => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
    if (n < 1000) {
      return (
        a[Math.floor(n / 100)] + ' hundred' + (n % 100 !== 0 ? ' and ' + convert(n % 100) : '')
      );
    }
    if (n < 100000) {
      return (
        convert(Math.floor(n / 1000)) +
        ' thousand' +
        (n % 1000 !== 0 ? ' ' + convert(n % 1000) : '')
      );
    }
    if (n < 10000000) {
      return (
        convert(Math.floor(n / 100000)) +
        ' lakh' +
        (n % 100000 !== 0 ? ' ' + convert(n % 100000) : '')
      );
    }
    return (
      convert(Math.floor(n / 10000000)) +
      ' crore' +
      (n % 10000000 !== 0 ? ' ' + convert(n % 10000000) : '')
    );
  };

  if (!Number.isFinite(num) || num <= 0) return 'Zero';

  const integerPart = Math.floor(num);
  if (integerPart === 0) return 'Zero';

  const words = convert(integerPart);
  return words.charAt(0).toUpperCase() + words.slice(1);
}
