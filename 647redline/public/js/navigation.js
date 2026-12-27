// Moving between pages and reading the page address.

// For product.html?id=plenum-spacer, getFromAddress('id') returns 'plenum-spacer'.
export function getFromAddress(name) {
  return new URLSearchParams(window.location.search).get(name) || '';
}

export function goToPage(address) {
  window.location.href = address;
}
