// Majid Pro's payment page on checkout.malearnsa.com. It knows one order number (after the # in its address, which no server sees) and asks our server what it is for.
// Moyasar's own form, one exact version, checked by its fingerprint. The card number goes from it to Moyasar, never to us.
const FORM = 'https://cdn.jsdelivr.net/npm/moyasar-payment-form@2.3.4/dist/moyasar', server = document.body.dataset.server, order = location.hash.slice(1);
const $ = id => document.getElementById(id), show = (title,help = '') => { $('title').textContent = title; $('help').textContent = help; };
const counted = (n,one,few,many) => { const r = n % 100; return `${n.toLocaleString('en-US')} ${r >= 3 && r <= 10 ? few : r >= 11 ? many : one}`; };
const riyals = halalas => { const n = halalas / 100; return Number.isInteger(n) ? counted(n,'ريال','ريالات','ريالًا') : `${n.toFixed(2)} ريال`; };
const ask = async (path,body) => { const r = await fetch(server + path,{method:'POST',credentials:'omit',headers:{'content-type':'application/json'},body:JSON.stringify(body)}); return {status:r.status,...await r.json()}; };
const load = (tag,props) => new Promise((ok,no) => { const el = Object.assign(document.createElement(tag),props,{crossOrigin:'anonymous'}); el.addEventListener('load',ok); el.addEventListener('error',no); document.head.append(el); });
async function open() {
  if (window.top !== window.self) return;                                                // never inside somebody else's page
  const o = await ask('/v1/order',{order});
  if (!o.ok) { if (o.status >= 500 || o.status === 429) throw new Error(o.code); show('انتهت صلاحية صفحة الدفع','لم يُخصم منك شيء من هذه الصفحة. ارجع إلى حسابك وابدأ الدفع من جديد.'); return; }
  await Promise.all([load('link',{rel:'stylesheet',href:FORM + '.css',integrity:'sha384-MzArv1EcEURMhgartt1Rxqx0J/YIVRkTSWSiYPAjcsPvCBawwsNU3KwGTpRU3FAu'}), load('script',{src:FORM + '.umd.js',integrity:'sha384-am4jLw3CDkrQn7mdoF9DwD9CfXqOUKIadNAFqgx9SwAYZcEzJVtGmDxijnp1uqYP'})]);
  const points = counted(o.points,'نقطة','نقاط','نقطة'), networks = ['mada','visa','mastercard'];
  show(o.days ? 'الاشتراك الشهري في وكيل ماجد برو الإبداعي' : 'رصيد إضافي',`المبلغ: ${riyals(o.amount)}. بالضغط على زر الدفع يتم الشراء ويلزمك دفع المبلغ المعروض.`);
  $('what').textContent = o.days ? `${o.days} يومًا و${points}` : points; $('amount').textContent = riyals(o.amount); $('bill').hidden = $('card-form').hidden = false;
  window.Moyasar.init({element:'#card-form',language:'ar',amount:o.amount,currency:'SAR',description:o.description,publishable_api_key:o.key,callback_url:o.back,metadata:o.metadata,supported_networks:networks,
    methods:window.ApplePaySession ? ['applepay','creditcard'] : ['creditcard'],credit_card:{save_card:o.save},apple_pay:{country:'SA',label:'Majid Pro',validate_merchant_url:'https://api.moyasar.com/v1/applepay/initiate',supported_networks:networks,save_card:o.save},
    async on_completed(p) { await ask('/v1/seen',{order,payment:p.id}).catch(() => {}); }});
}
open().catch(() => show('تعذّر تحميل صفحة الدفع','تحقّق من اتصالك ثم أعد تحميل الصفحة.'));
