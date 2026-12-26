import './style.css'

document.querySelector('#app').innerHTML = `
<div class="app">
  <header>
    <div class="brand">
      <div class="logo">H</div>
      <div><h1>هماورد</h1><small>HAMAVARD</small></div>
    </div>
    <button class="lang" id="lang">EN</button>
  </header>

  <section class="welcome">
    <span class="eyebrow">ARE YOU READY?</span>
    <h2>آماده‌ای<br>قهرمان باشی؟</h2>
    <p>مهارتت را به چالش بکش و در رقابت بدرخش.</p>
    <div class="trophy">🏆</div>
  </section>

  <section class="stats">
    <div><small>رتبه شما</small><strong>--</strong></div>
    <div><small>امتیاز</small><strong>۰</strong></div>
    <div><small>مسابقات</small><strong>۰</strong></div>
  </section>

  <section class="section">
    <div class="section-title"><h3>مسابقات</h3><span>چالش‌های هماورد</span></div>
    <div class="contest">
      <div class="contest-icon">🧠</div>
      <div class="contest-info"><b>چالش هوش و اطلاعات</b><small>۵ مرحله رقابتی · زمان‌دار</small></div>
      <span class="status">به‌زودی</span>
    </div>
    <div class="contest">
      <div class="contest-icon">⚡</div>
      <div class="contest-info"><b>چالش سرعت و تمرکز</b><small>مهارت، دقت و سرعت</small></div>
      <span class="status">به‌زودی</span>
    </div>
  </section>

  <section class="section">
    <div class="section-title"><h3>مسیر قهرمانی</h3></div>
    <div class="levels">
      <div>①<small>آمادگی</small></div>
      <div>②<small>رقابت</small></div>
      <div>③<small>فینال</small></div>
      <div>🏆<small>قهرمانی</small></div>
    </div>
  </section>

  <nav class="bottom">
    <button class="active" data-page="home">⌂<small>خانه</small></button>
    <button data-page="contests">🏆<small>مسابقات</small></button>
    <button data-page="rank">🥇<small>رتبه‌بندی</small></button>
    <button data-page="wallet">💰<small>کیف پول</small></button>
    <button data-page="profile">👤<small>پروفایل</small></button>
  </nav>
</div>
`

const pages = {
  home: ['خانه هماورد', 'به محیط رقابت خوش آمدی.'],
  contests: ['مسابقات', 'مسابقات هماورد در حال آماده‌سازی هستند.'],
  rank: ['رتبه‌بندی', 'جدول رتبه‌بندی پس از برگزاری مسابقات نمایش داده می‌شود.'],
  wallet: ['کیف پول', 'سیستم مالی هنوز راه‌اندازی نشده است.'],
  profile: ['پروفایل', 'اطلاعات حساب کاربری شما در این بخش قرار می‌گیرد.']
}

document.querySelectorAll('.bottom button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.bottom button').forEach(b => b.classList.remove('active'))
    button.classList.add('active')
    const page = pages[button.dataset.page]
    if (button.dataset.page === 'home') {
      document.querySelector('.welcome h2').innerHTML = 'آماده‌ای<br>قهرمان باشی؟'
      document.querySelector('.welcome p').textContent = 'مهارتت را به چالش بکش و در رقابت بدرخش.'
    } else {
      document.querySelector('.welcome h2').textContent = page[0]
      document.querySelector('.welcome p').textContent = page[1]
    }
  })
})

document.querySelector('#lang').addEventListener('click', () => {
  alert('نسخه انگلیسی در مرحله آماده‌سازی است.')
})

// Telegram Mini App initialization
const tg = window.Telegram?.WebApp

if (tg) {
  tg.ready()
  tg.expand()
  tg.setHeaderColor('#0b1018')
  tg.setBackgroundColor('#0b1018')
}

// Secure Telegram authentication
async function authenticateTelegram() {
  const welcomeText = document.querySelector('.welcome p');

  if (!tg) {
    welcomeText.textContent = 'Telegram WebApp بارگذاری نشده است.';
    return;
  }

  if (!tg.initData) {
    welcomeText.textContent = 'اطلاعات ورود تلگرام دریافت نشده است.';
    return;
  }

  try {
    const response = await fetch('/api/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        initData: tg.initData
      })
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      welcomeText.textContent = 'تأیید هویت انجام نشد. دوباره وارد شوید.';
      return;
    }

    const user = result.user;

    welcomeText.innerHTML = `
      <div style="line-height:2.2">
        <div style="color:#d4af37;font-weight:bold">● هویت تلگرام تأیید شد</div>
        <div>خوش آمدی، ${user.first_name || 'کاربر هماورد'}</div>
        <div>شناسه تلگرام: ${user.id}</div>
        <div>نام کاربری: ${user.username ? '@' + user.username : 'ثبت نشده'}</div>
        <div style="color:#35c98b">وضعیت حساب: فعال</div>
      </div>
    `;

  } catch (error) {
    welcomeText.textContent = 'ارتباط با سرور برقرار نشد.';
  }
}

authenticateTelegram();

console.log("Telegram WebApp:", Boolean(window.Telegram?.WebApp));
console.log("Telegram initData:", Boolean(window.Telegram?.WebApp?.initData));
console.log("Telegram user:", window.Telegram?.WebApp?.initDataUnsafe?.user);
