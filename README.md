<div align="center">

  <img src="./logo.svg" alt="CoopStock Logo - Smart Warehouse, Cooperative & Supply Chain Management PWA" width="120" height="120" />

  <h1>CoopStock (کوپ‌استاک | كوب ستوك)</h1>
  
  <p>
    <strong>Next-Gen Offline-First ERP, Smart Warehouse (FIFO), Cooperative & Workforce Management PWA</strong><br/>
    <em>سامانه هوشمند و آفلاین مدیریت انبار، تعاونی‌ها، باسکول، بارنامه و پیمانکاری (نسخه ۸.۱۰.۱۰)</em><br/>
    <em>نظام إدارة المستودعات الذكي (FIFO) والتعاونيات وسلاسل الإمداد والقوى العاملة بدون إنترنت</em><br/>
    <em>Yeni Nesil Çevrimdışı Öncelikli Akıllı Depo (FIFO), Kooperatif, Kantar ve İşgücü Yönetim Sistemi</em>
  </p>

  <!-- Badges -->
  <p>
    <img src="https://img.shields.io/badge/Version-v8.10.10-2563eb?style=for-the-badge&logo=semanticrelease&logoColor=white" alt="Version 8.10.10" />
    <img src="https://img.shields.io/badge/Architecture-Offline--First_PWA-10b981?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA Ready" />
    <img src="https://img.shields.io/badge/Languages-FA_%7C_EN_%7C_AR_%7C_TR-f59e0b?style=for-the-badge&logo=googletranslate&logoColor=white" alt="4-Language Support" />
    <img src="https://img.shields.io/badge/Zero_Dependencies-Vanilla_JS_&_IndexedDB-8b5cf6?style=for-the-badge&logo=javascript&logoColor=white" alt="Zero Dependencies" />
  </p>

  <p>
    <a href="#-english-documentation">🇺🇸 English</a> •
    <a href="#-مستندات-فارسی">🇮🇷 فارسی</a> •
    <a href="#-التوثيق-العربي">🇸🇦 العربية</a> •
    <a href="#-türkçe-dokümantasyon">🇹🇷 Türkçe</a> •
    <a href="#-modular-architecture-v81010">🏗️ Architecture</a>
  </p>

</div>

---

<a name="-english-documentation"></a>
## 🇺🇸 English Documentation

### 🚀 What is CoopStock?
**CoopStock (v8.10.10)** is an ultra-fast, zero-dependency, **Offline-First Progressive Web App (PWA)** designed for **Agricultural Cooperatives, Warehouses, Cold Storages, Logistics Hubs, and Agro-Industrial Complexes**. Built with a modular 31-file architecture, CoopStock eliminates internet dependency in remote fields and warehouses while delivering enterprise-grade **FIFO inventory tracking, automated accounting vouchers, driver/freight CRM, contractor & worker payroll, and Ultra-HD QR-verified visual reports**.

### ✨ Key Features & Capabilities
* **📦 Smart FIFO Warehouse & Inventory Engine (`04-warehouse-fifo.js`):** Real-time stock valuation, automated First-In-First-Out (FIFO) batch deduction, spoilage/wastage tracking, and multi-warehouse transfers.
* **🚛 Weighing Scale, Waybill & Driver CRM (`03-entry-media.js`, `05-history-crm.js`):** Instant gross/tare/net weight calculation, media/photo attachment for cargo verification, driver debt/credit ledgers, and instant freight statements.
* **👷 Workforce, Attendance & Contractor Payroll (`07-workers-module.js`):** Daily shift tracking, piece-rate and hourly wage calculation, transport/service rosters, and automated contractor settlement invoices.
* **🖨️ Ultra-HD Visual Reports & QR Branding (`06-reports-canvas.js`, `10-multiselect-pwa.js`):** Generate crisp, high-resolution PNG receipts, accountant vouchers, driver ledgers, and multi-select batch summaries embedded with verifiable **CoopStock QR Footers** for instant sharing via WhatsApp/Telegram.
* **☁️ Hybrid Local-First & Cloud Sync (`01-core-db.js`, `08-cloud-auth-pro.js`):** Lightning-fast local storage powered by IndexedDB with seamless cloud backup, role-based access control, and encrypted JSON snapshots.
* **🌍 Native Multilingual & RTL/LTR Engine (`09-i18n-smart-tools.js`):** Instant language switching with automatic Jalali (Shamsi) / Gregorian calendar conversion and dynamic RTL/LTR layout adaptation.

### 🔥 What's New in `v8.10.10`?
1. **Unified `v8.10.10` Core & Cache Shell:** Synchronized Service Worker (`coopstock-pwa-v8.10.10`), `manifest.json`, and all 31 core assets for instant zero-latency offline loading.
2. **Viral QR Branding Footers Across All Canvases:** Integrated `drawCoopStockViralQrFooter` across Driver Status Reports, Worker Attendance & Transport Rosters, Contractor Invoices, and Multi-Select Accountant Vouchers.
3. **SEO & Discoverability Ready:** Includes dedicated `landing.html`, `privacy.html`, `robots.txt`, and `sitemap.xml` alongside maskable and monochrome PWA icons.

---

<a name="-مستندات-فارسی"></a>
## 🇮🇷 مستندات فارسی

<div dir="rtl">

### 🚀 کوپ‌استاک (CoopStock) چیست؟
**کوپ‌استاک (نسخه ۸.۱۰.۱۰)** یک سامانه جامع، فوق‌سریع و **کاملاً آفلاین (Offline-First PWA)** برای مدیریت هوشمند **انبارها، سردخانه‌ها، تعاونی‌های کشاورزی، باسکول، حمل‌ونقل و پیمانکاری نیروی انسانی** است. این نرم‌افزار بدون نیاز به اینترنت پرسرعت (مناسب محیط‌های صنعتی، مزارع و انبارهای خارج از شهر) و بدون هیچ‌گونه وابستگی به کتابخانه‌های سنگین خارجی، تمامی فرآیندهای ورود و خروج کالا، حسابداری انبار (FIFO)، مدیریت رانندگان و تسویه حساب کارگران و پیمانکاران را در یک پلتفرم یکپارچه انجام می‌دهد.

### ✨ امکانات کلیدی و متمایز کوپ‌استاک
* **📦 موتور هوشمند انبارداری FIFO (`04-warehouse-fifo.js`):** محاسبه دقیق موجودی لحظه‌ای، خروج خودکار کالا بر اساس اولویت ورود (FIFO)، مدیریت ضایعات، افت بار و کاردکس ریالی و تعدادی کالاها.
* **🚛 باسکول دیجیتال، بارنامه و CRM رانندگان (`03-entry-media.js`, `05-history-crm.js`):** ثبت وزن پر، خالی و خالص، پیوست تصویر باسکول و بارنامه، مدیریت کرایه حمل، پیش‌کرایه و صورت‌وضعیت لحظه‌ای رانندگان و خریداران.
* **👷 مدیریت کارگران، سرویس ایاب‌وذهاب و پیمانکاران (`07-workers-module.js`):** ثبت کارکرد روزانه، محاسبه دستمزد ساعتی و کنتراتی، لیست سرویس کارگران و صدور خودکار صورت‌حساب پیمانکاران.
* **🖨️ خروجی تصویر Ultra-HD با QR کد اختصاصی (`06-reports-canvas.js`, `10-multiselect-pwa.js`):** تولید فاکتورها، حواله‌های حسابداری، گزارش وضعیت رانندگان و لیست‌های انتخاب چندتایی با کیفیت بسیار بالا و فوتر اختصاصی دارای **QR کد برندینگ** جهت ارسال سریع در واتساپ و تلگرام.
* **☁️ معماری آفلاین‌محور با همگام‌سازی ابری (`01-core-db.js`, `08-cloud-auth-pro.js`):** ذخیره‌سازی آنی در دیتابیس داخلی مرورگر (IndexedDB) به همراه پشتیبان‌گیری ابری، سطوح دسترسی و خروجی بکاپ رمزنگاری‌شده.
* **🌍 پشتیبانی بومی از زبان‌های منطقه و تقویم شمسی/میلادی (`09-i18n-smart-tools.js`):** تغییر آنی بین زبان‌های **فارسی، عربی، انگلیسی و ترکی** با پشتیبانی کامل از تقویم هجری شمسی و میلادی و چیدمان راست‌به‌چپ (RTL) و چپ‌به‌راست (LTR).

### 🔥 تحولات و به‌روزرسانی‌های نسخه `v8.10.10`
* **یکپارچه‌سازی کامل هسته و کش آفلاین:** همگام‌سازی کامل `sw.js` (`coopstock-pwa-v8.10.10`) و تمامی ۳۱ فایل پروژه برای اجرای بدون خطا و آنی در حالت آفلاین.
* **افزودن فوتر QR کد به تمامی گزارش‌های تصویری:** استانداردسازی و درج فوتر اختصاصی `drawCoopStockViralQrFooter` در گزارش رانندگان، لیست کارکرد و سرویس کارگران، صورت‌حساب پیمانکار و حواله حسابدار.
* **بهینه‌سازی کامل برای موتورهای جستجو (SEO):** اضافه شدن صفحات اختصاصی `landing.html`، `privacy.html` و فایل‌های `sitemap.xml` و `robots.txt`.

</div>

---

<a name="-التوثيق-العربي"></a>
## 🇸🇦 التوثيق العربي

<div dir="rtl">

### 🚀 ما هو نظام كوب ستوك (CoopStock)؟
**كوب ستوك (الإصدار v8.10.10)** هو تطبيق ويب تقدمي متكامل وفائق السرعة يعمل **بدون الحاجة إلى اتصال بالإنترنت (Offline-First PWA)**، صُمم خصيصاً لإدارة **المستودعات، المخازن المبردة، الجمعيات التعاونية الزراعية، موازين الشاحنات، النقل، وإدارة القوى العاملة والمقاولين**. بفضل بنيته المعيارية المتطورة (31 ملفاً متكاملاً)، يضمن النظام استمرارية العمل في المواقع النائية والمستودعات مع تقديم تقارير مالية ومخزنية فورية عالية الدقة.

### ✨ المميزات الرئيسية للنظام
* **📦 نظام إدارة المستودعات الذكي FIFO (`04-warehouse-fifo.js`):** تتبع دقيق للمخزون الفوري، الصرف التلقائي حسب مبدأ الوارد أولاً يُصرف أولاً (FIFO)، وإدارة الهالك والتالف.
* **🚛 الميزان، بوليصة الشحن وإدارة السائقين (`03-entry-media.js`, `05-history-crm.js`):** حساب الوزن القائم والفارغ والصافي، إرفاق صور الشحنات، وإدارة حسابات السائقين والعملاء والموردين.
* **👷 إدارة العمال، النقل وحسابات المقاولين (`07-workers-module.js`):** تسجيل الحضور اليومي، حساب الأجور باليومية أو الإنتاج، قوائم نقل العمال، وإصدار فواتير المقاولين تلقائياً.
* **🖨️ تقارير مرئية فائقة الدقة Ultra-HD مع رمز QR (`06-reports-canvas.js`, `10-multiselect-pwa.js`):** تصدير فواتير وسندات محاسبية وكشوف حسابات السائقين والعمال كصور عالية الجودة مزودة بتذييل **QR Code** للمشاركة الفورية عبر واتساب وتليجرام.
* **☁️ تخزين محلي فائق السرعة ومزامنة سحابية (`01-core-db.js`, `08-cloud-auth-pro.js`):** حفظ فوري للبيانات عبر IndexedDB مع إمكانية النسخ الاحتياطي السحابي وتصدير البيانات.
* **🌍 دعم أصيل للغات والتقويمين الهجري الشمسي والميلادي (`09-i18n-smart-tools.js`):** واجهة ذكية تدعم **العربية، الفارسية، الإنجليزية، والتركية** مع تبديل تلقائي لاتجاه الصفحة (RTL/LTR).

</div>

---

<a name="-türkçe-dokümantasyon"></a>
## 🇹🇷 Türkçe Dokümantasyon

### 🚀 CoopStock Nedir?
**CoopStock (v8.10.10)**; **Tarım Kooperatifleri, Depolar, Soğuk Hava Depoları, Kantar Operasyonları, Lojistik Merkezleri ve İşgücü/Taşeron Yönetimi** için özel olarak geliştirilmiş, sıfır bağımlılığa sahip, ultra hızlı ve **tamamen çevrimdışı çalışabilen (Offline-First PWA)** yeni nesil bir ERP platformudur. Modüler 31 dosyalı mimarisi sayesinde internet erişiminin kısıtlı olduğu tarla, saha ve depolarda kesintisiz çalışırken kurumsal düzeyde **FIFO stok takibi, otomatik muhasebe fişleri, şoför/nakliye cari hesapları, işçi/taşeron hakedişleri ve Ultra-HD QR kodlu görsel raporlar** sunar.

### ✨ Öne Çıkan Özellikler ve Yetenekler
* **📦 Akıllı FIFO Depo ve Stok Motoru (`04-warehouse-fifo.js`):** Anlık stok değerlemesi, İlk Giren İlk Çıkar (FIFO) prensibine göre otomatik parti düşümü, fire/zayiat takibi ve depolar arası transfer yönetimi.
* **🚛 Dijital Kantar, İrsaliye ve Şoför CRM (`03-entry-media.js`, `05-history-crm.js`):** Brüt, dara ve net ağırlık hesaplama, yük doğrulama için fotoğraf/belge ekleme, şoför avans/navlun cari defterleri ve anlık hesap ekstreleri.
* **👷 İşgücü, Servis ve Taşeron Hakediş Yönetimi (`07-workers-module.js`):** Günlük puantaj takibi, yevmiye veya parça başı ücret hesaplama, personel servis listeleri ve otomatik taşeron faturalandırma.
* **🖨️ QR Doğrulamalı Ultra-HD Görsel Raporlar (`06-reports-canvas.js`, `10-multiselect-pwa.js`):** WhatsApp ve Telegram üzerinden anında paylaşılmaya hazır, altında doğrulanabilir **CoopStock QR Altbilgisi** bulunan yüksek çözünürlüklü PNG fişler, muhasebe makbuzları, şoför ekstreleri ve çoklu seçim özetleri.
* **☁️ Hibrit Yerel-Öncelikli Depolama ve Bulut Senkronizasyonu (`01-core-db.js`, `08-cloud-auth-pro.js`):** IndexedDB tabanlı yıldırım hızında yerel veri kaydı, bulut yedekleme, rol tabanlı erişim kontrolü ve şifreli JSON yedekleme.
* **🌍 Çok Dilli Yapı ve Dinamik RTL/LTR Desteği (`09-i18n-smart-tools.js`):** **Türkçe, İngilizce, Farsça ve Arapça** arasında anında geçiş, Miladi/Şemsi takvim uyumluluğu ve otomatik yön (LTR/RTL) adaptasyonu.

### 🔥 `v8.10.10` Sürümündeki Yenilikler
1. **Birleştirilmiş `v8.10.10` Çekirdek ve Çevrimdışı Önbellek:** Sıfır gecikmeli çevrimdışı açılış için Service Worker (`coopstock-pwa-v8.10.10`), `manifest.json` ve 31 temel dosyanın tamamı senkronize edildi.
2. **Tüm Görsel Raporlarda QR Markalama Altbilgisi:** Şoför Durum Raporları, İşçi Puantaj ve Servis Listeleri, Taşeron Faturaları ve Çoklu Seçim Muhasebe Fişlerine `drawCoopStockViralQrFooter` entegre edildi.
3. **Tam SEO ve Keşfedilebilirlik Uyumluluğu:** Maskelenebilir/monokrom PWA ikonlarının yanı sıra özel `landing.html`, `privacy.html`, `robots.txt` ve `sitemap.xml` dosyaları eklendi.

---

<a name="-modular-architecture-v81010"></a>
## 🏗️ Modular Architecture (`31 Files` | `2.5 MB` Uncompressed)

CoopStock is engineered with strict separation of concerns and zero third-party runtime bloat:

```text
coopstock-v8.10.10/
├── index.html                  # Main SPA Application Shell
├── landing.html                # High-Conversion SEO Product Landing Page
├── privacy.html                # Privacy Policy & Data Sovereignty Disclosure
├── manifest.json               # PWA Web App Manifest (Maskable & Monochrome Icons)
├── sw.js                       # Service Worker (coopstock-pwa-v8.10.10 Offline Cache)
├── robots.txt & sitemap.xml    # Search Engine Indexing & SEO Directives
├── css/
│   ├── base.css                # Core Design Tokens, Typography & Reset
│   ├── layout-responsive.css   # Adaptive Mobile/Tablet/Desktop Grid & RTL/LTR Rules
│   ├── modules.css             # Component Styles (Modals, Ledgers, Cards, Tables)
│   └── themes.css              # Light, Dark & High-Contrast Industrial Themes
├── js/
│   ├── 01-core-db.js           # IndexedDB Engine, State Management & Backup/Restore
│   ├── 02-ui-boot.js           # App Bootstrapper, Navigation & Toast Notifications
│   ├── 03-entry-media.js       # Weighbridge Entry, Camera Capture & Media Compression
│   ├── 04-warehouse-fifo.js    # FIFO Inventory Valuation, Batches & Stock Ledgers
│   ├── 05-history-crm.js       # Transaction History, Driver & Customer CRM
│   ├── 06-reports-canvas.js    # Ultra-HD HTML5 Canvas Receipt & Report Generator
│   ├── 07-workers-module.js    # Workforce Attendance, Transport & Contractor Billing
│   ├── 08-cloud-auth-pro.js    # Cloud Sync, Auth & Pro Subscription Management
│   ├── 09-i18n-smart-tools.js  # Multilingual Dictionaries, Jalali Calendar & Smart Tools
│   └── 10-multiselect-pwa.js   # Batch Selection, Accountant Vouchers & PWA Install Prompts
└── assets/                     # Vector Logos (SVG) & Multi-Resolution PWA Icons (192/512px)
```

---

## ⚡ Quick Deployment (Static Hosting / Edge / CDN)

Because **CoopStock** is 100% client-side with zero backend build steps required:
1. Extract `coopstock-v8.10.10.zip`.
2. Upload all 31 files to any static host (**GitHub Pages, Cloudflare Pages, Vercel, Netlify, or Nginx/Apache**).
3. Ensure **HTTPS** is enabled so the Service Worker (`sw.js`) and PWA installation prompt activate automatically.

---

<div align="center">
  <sub>Built with ❤️ for Cooperatives, Warehouses, and Supply Chain Operators Worldwide. • <strong>CoopStock v8.10.10</strong></sub>
</div>