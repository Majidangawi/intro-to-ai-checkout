/* Anywhere except the real checkout address, these pages are a preview: test keys, no order server, a visible notice. */
window.SHOOT_LIVE = location.protocol === 'https:' && location.hostname === 'checkout.malearnsa.com';
window.SHOOT_CONFIG = window.SHOOT_LIVE ? {} : { appsScriptUrl: './preview-has-no-order-server', moyasarKey: 'pk_test_' + 'preview'.padEnd(40, '0'), paypalClientId: 'test', fbq: false };
if (!window.SHOOT_LIVE) document.addEventListener('DOMContentLoaded', function () {
  var n = document.createElement('p'); n.className = 'preview'; n.textContent = 'معاينة خاصة، الدفع موقّف هنا'; document.body.prepend(n);
});
