// The static Pix code ("copia e cola"), without an amount, so that the donor chooses it.
// Format: Manual de Padrões para Iniciação do Pix, by the Banco Central.

const field = (id, value) => `${id}${String(value.length).padStart(2, '0')}${value}`;

/** Banks expect plain letters in the name and in the city. */
function toPlainText(text, maxLength) {
  return text
    .normalize('NFD')
    .replace(/[^\x20-\x7e]/g, '')
    .trim()
    .slice(0, maxLength)
    .trim();
}

/** CRC-16/CCITT-FALSE, which closes the code. */
function checksum(text) {
  let crc = 0xffff;
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function isReceiverReady({ key, name, city }) {
  return [key, name, city].every((value) => value.trim() !== '');
}

function buildPixCode({ key, name, city }) {
  const code = [
    field('00', '01'),
    field('26', field('00', 'br.gov.bcb.pix') + field('01', key.trim())),
    field('52', '0000'),
    field('53', '986'),
    field('58', 'BR'),
    field('59', toPlainText(name, 25)),
    field('60', toPlainText(city, 15)),
    field('62', field('05', '***')),
    '6304',
  ].join('');
  return code + checksum(code);
}

module.exports = { isReceiverReady, buildPixCode };
