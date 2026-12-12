<div align="center">

  <a href="https://coopstock.xyz/landing.html">
    <img src="./logo.svg" alt="CoopStock Logo — Smart Egg & Poultry Inventory, FIFO Warehouse & Cooperative ERP PWA" width="128" height="128" />
  </a>

  <h1>CoopStock (کوپ‌استاک) — v8.10.10</h1>

  <p>
    <strong>Offline-First Smart Warehouse (FIFO), Egg & Poultry Inventory, Dispatch, Workforce & Cooperative ERP PWA</strong><br/>
    <em>نرم‌افزار جامع و کاملاً آفلاین مدیریت انبار هوشمند (FIFO)، پخش تخم‌مرغ و طیور، باسکول، بارنامه و پیمانکاری</em><br/>
    <em>Çevrimdışı Öncelikli Akıllı Depo (FIFO), Yumurta ve Kanatlı Envanter, Sevkiyat, İşgücü ve Kooperatif ERP Sistemi</em>
  </p>

  <!-- Primary Action & Conversion Links -->
  <p>
    <a href="https://coopstock.xyz/?demo=1"><strong>🚀 Launch 60-Second Interactive Demo (No Sign-Up)</strong></a> •
    <a href="https://coopstock.xyz/landing.html"><strong>🌐 Product Landing Page</strong></a> •
    <a href="https://coopstock.xyz/"><strong>📲 Open Live App</strong></a> •
    <a href="https://coopstock.xyz/privacy.html"><strong>🔒 Privacy Policy</strong></a>
  </p>

  <!-- Technical & SEO Badges -->
  <p>
    <img src="https://img.shields.io/badge/Release-v8.10.10-2563eb?style=for-the-badge&logo=semanticrelease&logoColor=white" alt="CoopStock Release v8.10.10" />
    <img src="https://img.shields.io/badge/Architecture-Offline--First_PWA-10b981?style=for-the-badge&logo=pwa&logoColor=white" alt="Offline-First PWA" />
    <img src="https://img.shields.io/badge/Languages-English_%7C_فارسی_%7C_Türkçe-f59e0b?style=for-the-badge&logo=googletranslate&logoColor=white" alt="Trilingual Support: English, Persian, Turkish" />
    <img src="https://img.shields.io/badge/Build-Zero--Build_31_Files-8b5cf6?style=for-the-badge&logo=javascript&logoColor=white" alt="Zero-Build 31-File Modular Architecture" />
    <img src="https://img.shields.io/badge/Author-Saeed_Malekzadeh-0f172a?style=for-the-badge&logo=github&logoColor=white" alt="Created by Saeed Malekzadeh" />
  </p>

  <!-- Quick Language Navigation -->
  <p>
    <a href="#-english-overview--features">🇺🇸 English</a> &nbsp;|&nbsp;
    <a href="#-معرفی-و-امکانات-فارسی">🇮🇷 فارسی</a> &nbsp;|&nbsp;
    <a href="#-türkçe-tanıtım-ve-özellikler">🇹🇷 Türkçe</a> &nbsp;|&nbsp;
    <a href="#-architecture--file-structure-v81010">🏗️ Architecture</a> &nbsp;|&nbsp;
    <a href="#-about-the-creator--official-channels">👨‍💻 Creator & Support</a>
  </p>

</div>

---

<a name="-english-overview--features"></a>
## 🇺🇸 English — Overview & Enterprise Capabilities

### Why CoopStock?
**CoopStock (`v8.10.10`)** is a field-tested, **Offline-First Progressive Web App (PWA)** engineered specifically for **egg & poultry farms, cold storages, agricultural cooperatives, wholesale distributors, and multi-warehouse logistics hubs**. Built with a **zero-dependency, 31-file modular architecture**, CoopStock delivers zero-latency performance inside remote farms, basements, and rural warehouses with unstable or zero internet connectivity.

Whether you operate under **US standards (360-egg / 30-dozen cases & USD)**, **Iranian standards (180-egg cartons, Jalali/Shamsi calendar & Toman/Rial)**, or **Turkish standards (Turkish license plates & TRY)**, CoopStock adapts natively to your regional workflow.

### Core Modules & Competitive Advantages
* **📦 Intelligent FIFO Warehouse & Lot Tracking (`04-warehouse-fifo.js`):** Automated First-In-First-Out (FIFO) dispatch queue, real-time lot valuation, carton/tray/weight conversion, spoilage/breakage logging, and multi-warehouse transfers.
* **🔗 Smart Outbound-to-Inbound Lot Linking (`03-entry-media.js`, `04-warehouse-fifo.js`):** Link every outgoing dispatch or inter-warehouse transfer directly to its source inbound cargo lot for complete farm-to-buyer traceability and exact lot profitability.
* **🚛 Weighbridge, Waybill & Driver CRM (`03-entry-media.js`, `05-history-crm.js`):** Instant gross/tare/net weight calculation, camera/photo attachments for cargo verification, driver freight advances, and automated customer/supplier debt-credit ledgers.
* **👷 Workforce, Transport & Commercial Privacy (`07-workers-module.js`):** Daily shift attendance, piece-rate and hourly payroll, worker transport/service rosters, and contractor billing—**with strict commercial privacy that hides purchase/sale prices and profit margins from worker views**.
* **🖨️ Signed 3x Ultra-HD Receipts & Viral QR Footers (`06-reports-canvas.js`, `10-multiselect-pwa.js`):** Generate crisp, 3x Ultra-HD PNG invoices, accountant vouchers, driver ledgers, worker attendance sheets, and multi-select batch cards complete with digital signatures and verifiable **CoopStock QR Footers** ready for one-tap sharing on WhatsApp and Telegram.
* **☁️ Local-First IndexedDB + Optional Cloud Sync & Pro Licensing (`01-core-db.js`, `08-cloud-auth-pro.js`):** Instant offline persistence via IndexedDB, encrypted JSON backup/restore, optional **Supabase cloud synchronization**, and automated Pro/Enterprise licensing via **USDT (Tether) & Voucher Codes**.

### What's New in `v8.10.10`?
1. **Unified `v8.10.10` Offline Core (`coopstock-pwa-v8.10.10`):** Synchronized Service Worker, `manifest.json`, and all 31 modular files for seamless offline execution and instant PWA updates.
2. **Universal QR Branding Footers Across All Canvases:** Standardized `drawCoopStockViralQrFooter` across Driver Status Reports, Worker Attendance & Transport Rosters, Contractor Invoices, and Multi-Select Accountant Vouchers.
3. **Full Search Engine & PWA Optimization:** Shipped with dedicated `landing.html`, `privacy.html`, `robots.txt`, `sitemap.xml` (`hreflang` for `en`, `fa`, `tr`), and maskable/monochrome vector icons.

---

<a name="-معرفی-و-امکانات-فارسی"></a>
## 🇮🇷 فارسی — معرفی سامانه و امکانات کلیدی

<div dir="rtl">

### چرا کوپ‌استاک (CoopStock)؟
**کوپ‌استاک (`v8.10.10`)** یک نرم‌افزار جامع، فوق‌سریع و **کاملاً آفلاین (Offline-First PWA)** است که دقیقاً بر اساس نیازهای واقعی **مرغداری‌ها، انبارهای پخش تخم‌مرغ و طیور، سردخانه‌ها، تعاونی‌های کشاورزی و بنکداران** طراحی شده است. این سامانه با معماری ماژولار ۳۱ فایلی و بدون وابستگی به سرورهای سنگین، در محیط‌های بدون آنتن، سوله‌های صنعتی و جاده‌ها با سرعت آنی کار می‌کند.

کوپ‌استاک به صورت بومی با استانداردهای **ایران (کارتن ۱۸۰ عددی، تقویم هجری شمسی و واحد تومان/ریال)**، **آمریکا (کارتن ۳۶۰ عددی / ۳۰ دوجین و دلار)** و **ترکیه (پلاک ترکیه و لیر)** سازگار است.

### ماژول‌ها و مزیت‌های رقابتی کوپ‌استاک
* **📦 انبارداری هوشمند FIFO و مدیریت پارت‌ها (`04-warehouse-fifo.js`):** صف خروج خودکار بر اساس اولویت ورود (FIFO)، محاسبه لحظه‌ای موجودی و ارزش ریالی انبار، تبدیل خودکار کارتن/شانه/وزن، ثبت شکستگی و ضایعات و انتقال بین انبارها.
* **🔗 اتصال هوشمند بار خروجی و انتقال به بار ورودی مرجع (`03-entry-media.js`, `04-warehouse-fifo.js`):** امکان متصل کردن هر حواله خروج یا انتقال بین انباری به پارت ورودی مشخص، برای ردیابی دقیق مبدا تا مقصد و محاسبه سود خالص هر بار.
* **🚛 باسکول دیجیتال، بارنامه و CRM رانندگان (`03-entry-media.js`, `05-history-crm.js`):** ثبت وزن پر، خالی و خالص، پیوست عکس باسکول و بارنامه، مدیریت کرایه و پیش‌کرایه رانندگان و دفتر معین لحظه‌ای مشتریان و تامین‌کنندگان.
* **👷 مدیریت کارگران و پیمانکاران با حفظ حریم خصوصی تجاری (`07-workers-module.js`):** ثبت کارکرد روزانه، دستمزد ساعتی و کنتراتی، لیست سرویس ایاب‌وذهاب و صورت‌حساب پیمانکار—**همراه با مخفی‌سازی کامل قیمت‌های خرید، فروش و حاشیه سود در بخش کارگران** برای حفظ محرمانگی اطلاعات تجاری.
* **🖨️ فاکتورهای امضادار 3x Ultra-HD با فوتر QR کد اختصاصی (`06-reports-canvas.js`, `10-multiselect-pwa.js`):** صدور تصویر رسید، حواله حسابدار، گزارش وضعیت رانندگان، لیست کارکرد و سرویس کارگران و کارت انتخاب چندتایی با کیفیت بسیار بالا (3x Ultra-HD)، امضای دیجیتال و **QR کد برندینگ** آماده ارسال در واتساپ و تلگرام.
* **☁️ دیتابیس آفلاین IndexedDB + همگام‌سازی ابری و لایسنس حرفه‌ای (`01-core-db.js`, `08-cloud-auth-pro.js`):** ذخیره‌سازی فوق‌سریع روی دستگاه، بکاپ‌گیری رمزنگاری‌شده، همگام‌سازی ابری اختیاری با **Supabase** و فعال‌سازی نسخه‌های Pro/Enterprise از طریق **تتر (USDT) و کد ووچر**.

### تحولات نسخه `v8.10.10`
* **یکپارچه‌سازی کامل هسته آفلاین (`coopstock-pwa-v8.10.10`):** همگام‌سازی کامل Service Worker و تمامی ۳۱ فایل پروژه برای اجرای بدون خطا و نصب سریع روی موبایل و دسکتاپ.
* **درج فوتر QR کد در تمامی خروجی‌های تصویری:** افزودن `drawCoopStockViralQrFooter` به گزارش رانندگان، لیست کارکرد و سرویس کارگران، صورت‌حساب پیمانکار و حواله حسابدار.
* **سئوی کامل سه‌زبانه:** بهینه‌سازی ساختار فایل‌ها با `landing.html`، `privacy.html`، `robots.txt` و `sitemap.xml` برای ایندکس سریع در گوگل.

</div>

---

<a name="-türkçe-tanıtım-ve-özellikler"></a>
## 🇹🇷 Türkçe — Genel Bakış ve Kurumsal Özellikler

### Neden CoopStock?
**CoopStock (`v8.10.10`)**; **yumurta ve kanatlı çiftlikleri, soğuk hava depoları, tarım kooperatifleri, toptan dağıtıcılar ve çok depolu lojistik merkezleri** için sahada test edilmiş, **tamamen çevrimdışı çalışabilen (Offline-First PWA)** yeni nesil bir ERP platformudur. **Sıfır bağımlılığa sahip 31 dosyalı modüler mimarisi** sayesinde internet bağlantısının zayıf olduğu veya hiç olmadığı kırsal depolarda ve çiftliklerde sıfır gecikmeyle çalışır.

CoopStock; **Türkiye standartları (Türk araç plakaları ve TRY para birimi)**, **ABD standartları (360'lı / 30 düzine koli ve USD)** ve **İran standartları (180'li koli ve Şemsi takvim)** ile tam uyumlu çalışır.

### Temel Modüller ve Rekabet Avantajları
* **📦 Akıllı FIFO Depo ve Parti Takibi (`04-warehouse-fifo.js`):** İlk Giren İlk Çıkar (FIFO) prensibine dayalı otomatik sevkiyat kuyruğu, anlık stok değerlemesi, koli/viyol/ağırlık dönüşümü, kırık/fire kaydı ve depolar arası transfer yönetimi.
* **🔗 Akıllı Çıkış-Giriş Parti Bağlantısı (`03-entry-media.js`, `04-warehouse-fifo.js`):** Çiftlikten alıcıya tam izlenebilirlik ve parti bazlı net kârlılık analizi için her sevkiyatı veya depo transferini doğrudan kaynak giriş partisine bağlayın.
* **🚛 Dijital Kantar, İrsaliye ve Şoför CRM (`03-entry-media.js`, `05-history-crm.js`):** Brüt, dara ve net ağırlık hesaplama, yük doğrulaması için kamera/fotoğraf ekleme, şoför navlun avansları ve otomatik müşteri/tedarikçi cari hesap defterleri.
* **👷 Ticari Gizlilik Korumalı İşgücü ve Taşeron Yönetimi (`07-workers-module.js`):** Günlük puantaj takibi, parça başı ve saatlik ücret hesaplama, personel servis listeleri ve taşeron hakediş faturaları—**işçi ekranlarında alış/satış fiyatlarını ve kâr marjlarını gizleyen ticari gizlilik korumasıyla birlikte**.
* **🖨️ İmzalı 3x Ultra-HD Fişler ve QR Markalama Altbilgisi (`06-reports-canvas.js`, `10-multiselect-pwa.js`):** WhatsApp ve Telegram üzerinden tek dokunuşla paylaşılmaya hazır, dijital imzalı ve doğrulanabilir **CoopStock QR Altbilgili** yüksek çözünürlüklü PNG faturalar, muhasebe fişleri, şoför ekstreleri ve çoklu seçim kartları.
* **☁️ Yerel-Öncelikli IndexedDB + İsteğe Bağlı Bulut Senkronizasyonu (`01-core-db.js`, `08-cloud-auth-pro.js`):** IndexedDB ile anlık çevrimdışı kayıt, şifreli JSON yedekleme, isteğe bağlı **Supabase bulut senkronizasyonu** ve **USDT (Tether) & Kupon Kodu** ile Pro/Enterprise lisans aktivasyonu.

### `v8.10.10` Sürümündeki Yenilikler
1. **Birleştirilmiş `v8.10.10` Çevrimdışı Çekirdek (`coopstock-pwa-v8.10.10`):** Kesintisiz çevrimdışı çalışma ve anında PWA güncellemeleri için Service Worker, `manifest.json` ve 31 modüler dosyanın tamamı senkronize edildi.
2. **Tüm Görsel Raporlarda Evrensel QR Altbilgisi:** Şoför Durum Raporları, İşçi Puantaj ve Servis Listeleri, Taşeron Faturaları ve Çoklu Seçim Muhasebe Fişlerine `drawCoopStockViralQrFooter` entegre edildi.
3. **Tam SEO ve PWA Optimizasyonu:** Özel `landing.html`, `privacy.html`, `robots.txt`, `sitemap.xml` (`en`, `fa`, `tr` için `hreflang`) ve maskelenebilir/monokrom vektör ikonlar eklendi.

---

<a name="-architecture--file-structure-v81010"></a>
## 🏗️ Zero-Build Modular Architecture (`31 Files` | `2.5 MB`)

CoopStock requires **no Node.js build step, bundler, or external CDN runtime**, making it effortless to audit, customize, and deploy directly on **GitHub Pages, Cloudflare Pages, Vercel, Netlify, or any static HTTPS server**:

```text
coopstock-v8.10.10/
├── index.html                    # Main Offline-First SPA Application Shell
├── landing.html                  # High-Conversion Multilingual SEO Product Landing Page
├── privacy.html                  # Data Sovereignty & Privacy Policy Page
├── manifest.json                 # PWA Web App Manifest (Maskable & Monochrome Icons)
├── sw.js                         # Service Worker (coopstock-pwa-v8.10.10 Offline Cache)
├── robots.txt & sitemap.xml      # Search Engine Indexing & Trilingual hreflang Sitemap
├── css/
│   ├── base.css                  # Design Tokens, Typography & Core Reset
│   ├── layout-responsive.css     # Mobile-First Grid & Dynamic RTL/LTR Layout Rules
│   ├── modules.css               # Ledgers, Modals, Cards, Tables & Interactive UI
│   └── themes.css                # Light, Dark & High-Contrast Warehouse Themes
├── js/
│   ├── 01-core-db.js             # IndexedDB Engine, State Store & Encrypted Backup/Restore
│   ├── 02-ui-boot.js             # App Bootstrapper, Routing & Demo Mode Initializer
│   ├── 03-entry-media.js         # Weighbridge Entry, Camera Capture & Smart Lot Linking
│   ├── 04-warehouse-fifo.js      # FIFO Dispatch Queue, Valuation & Multi-Warehouse Transfers
│   ├── 05-history-crm.js         # Transaction History, Driver Freight & Customer/Supplier CRM
│   ├── 06-reports-canvas.js      # 3x Ultra-HD Canvas Receipt, Signature & QR Footer Engine
│   ├── 07-workers-module.js      # Workforce Attendance, Service Rosters & Contractor Billing
│   ├── 08-cloud-auth-pro.js      # Optional Supabase Cloud Sync, Auth & USDT/Voucher Licensing
│   ├── 09-i18n-smart-tools.js    # EN/FA/TR Dictionaries, Jalali Calendar & Regional Converters
│   └── 10-multiselect-pwa.js     # Multi-Select Batch Cards, Accountant Vouchers & PWA Prompts
└── icons & logos/                # SVG Vector Logos + 192px/512px Standard, Maskable & Monochrome Icons
```

---

<a name="-about-the-creator--official-channels"></a>
## 👨‍💻 About the Creator & Official Support Channels

**CoopStock** is architected, engineered, and maintained by **Saeed Malekzadeh** — Software Architect, Full-Stack PWA Developer, and AI Solutions Builder focused on digitizing real-world agricultural supply chains, cold storage logistics, and cooperative accounting.

Designed directly from hands-on operational workflows in egg and poultry distribution centers, CoopStock bridges the gap between rugged offline reliability and modern enterprise financial precision.

### 📬 Direct Contact, Community & Official Links
* **Founder & Lead Developer:** Saeed Malekzadeh
* **Live Application:** [https://coopstock.xyz/](https://coopstock.xyz/)
* **60-Second Interactive Demo:** [https://coopstock.xyz/?demo=1](https://coopstock.xyz/?demo=1)
* **Product Overview & Pricing:** [https://coopstock.xyz/landing.html](https://coopstock.xyz/landing.html)
* **Direct Support & Licensing (Telegram):** [@saeedaistudio](https://t.me/saeedaistudio)
* **Instagram:** [@saeedaistudio](https://www.instagram.com/saeedaistudio)
* **YouTube Tutorials & Updates:** [@saeedaialchemist](https://www.youtube.com/@saeedaialchemist)
* **Official Email:** [deeas.hedazkelam@gmail.com](mailto:deeas.hedazkelam@gmail.com)

---

<div align="center">
  <sub>© 2026 <strong>CoopStock</strong> by <strong>Saeed Malekzadeh</strong> • All Rights Reserved • Release <code>v8.10.10</code></sub>
</div>