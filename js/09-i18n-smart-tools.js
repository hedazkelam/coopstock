    /* =========================================================================
       ۲۰. موتور امکانات بروزرسانی‌شده (۵۴ قابلیت) و آموزش تصویری ۶ فصلی مصور (FA/EN/TR) — نسخه ۸.۱۰.۱۰
       ========================================================================= */
    let _activeGuideChapter = 0;

    function renderAppFeatures() {
      const body = document.getElementById('app-features-body');
      const titleEl = document.getElementById('app-feat-title-lbl');
      const pillEl = document.getElementById('app-feat-count-pill');
      if (titleEl) titleEl.textContent = t('امکانات و قابلیت‌های CoopStock', 'CoopStock Features & Capabilities', 'CoopStock Özellikleri ve Yetenekleri');
      if (pillEl) pillEl.textContent = t('۹۸ قابلیت', '98 Features', '98 Özellik');
      if (!body) return;

      const groups = [
        {
          icon: 'ic-building',
          title: t('۱. انبارداری هوشمند، چندانباره و صف خروج FIFO', '1. Smart Multi-Warehouse, Stocktake & FIFO Queue', '1. Akıllı Çoklu Depo, Stok Sayımı ve FIFO Sırası'),
          items: [
            [t('مدیریت چند انبار نامحدود و پروفایل کسب‌وکار:', 'Unlimited Multi-Warehouse & Business Profile:', 'Sınırsız Çoklu Depo ve İşletme Profili:'),
             t('تعریف بی‌نهایت انبار، سوئیچ فوری، داشبورد مقایسه‌ای، نمای کل شرکت و اشتراک‌گذاری کارت آدرس و لوکیشن انبار.', 'Unlimited warehouses, instant switching, comparison dashboard, company-wide view & shareable location cards.', 'Sınırsız depo, hızlı geçiş, karşılaştırma paneli, şirket geneli görünüm ve konum paylaşımı.')],
            [t('حواله انتقالی بین انبارها با انتقال خودکار FIFO:', 'Inter-Warehouse Transfer with Auto-FIFO:', 'Otomatik FIFO Destekli Depolar Arası Transfer:'),
             t('جابه‌جایی بار بین انبارها با کسر خودکار از انبار مبدأ و افزودن به موجودی و صف خروج FIFO انبار مقصد.', 'Moves stock automatically deducting from source and adding to destination stock & FIFO queue.', 'Kaynaktan otomatik düşerek hedef depoya ve FIFO sırasına ekler.')],
            [t('جابجایی داخلی انبار (ثبت کارگری بدون تغییر موجودی):', 'Internal Warehouse Moves (Crew Labor Only):', 'Depo İçi Taşıma (Sadece İşçilik Kaydı):'),
             t('ثبت مجزای زحمت و هزینه کارگران داخل انبار با تفکیک وانت، خاور و کامیون بدون تغییر در موجودی انبار.', 'Logs crew labor cost by Pickup, Box Truck, or Semi Truck without altering inventory count.', 'Stok sayısını değiştirmeden araç tipine göre ekip işçiliğini kaydeder.')],
            [t('انبارگردانی سریع یک‌لمسی و تفکیک نوع تخم‌مرغ:', 'One-Tap Stocktake & Egg Type Breakdown:', 'Tek Dokunuşla Stok Sayımı ve Yumurta Türü Dökümü:'),
             t('تطبیق موجودی کف انبار با یک لمس، نمایش زنده وزن (کیلو و تن) و تفکیک ساده، پرینت، رسمی، دوزرده، زرده طلایی و بسته‌بندی.', 'One-tap physical count reconciliation, live kg/ton weight & breakdown by Standard, Printed, Branded, Double-Yolk, Golden Yolk & Packaged.', 'Tek dokunuşla fiziki sayım eşitleme, canlı kg/ton ağırlık ve yumurta türü dağılımı.')],
            [t('صف خروج رنگی FIFO و پیش‌بینی ۷ روزه موجودی:', 'Color-Coded FIFO Queue & 7-Day Stock Forecast:', 'Renkli FIFO Sırası ve 7 Günlük Stok Tahmini:'),
             t('نمایش عمر قدیمی‌ترین پارت بار برای خروج به‌موقع و محاسبه خودکار روزهای باقی‌مانده موجودی بر اساس سرعت فروش.', 'Color-coded batch aging so oldest eggs ship first, plus automatic 7-day stock runway alerts by egg grade.', 'Eski partilerin önce çıkması için renkli yaş takibi ve satış hızına göre kalan gün tahmini.')],
            [t('ضایعات دقیق و پشتیبانی از واحد ۱۸۰ و ۳۶۰ عددی:', 'Precision Waste & Global 180 / 360-Egg Units:', 'Hassas Fire ve 180 / 360’lık Küresel Koli Birimleri:'),
             t('ثبت شکستگی به کارتن، شانه و عدد با پشتیبانی از استاندارد ۱۸۰ عددی (ایران/ترکیه) و ۳۶۰ عددی (30-Dozen آمریکا).', 'Log cartons/trays/eggs supporting both 180-egg cartons and 360-egg US 30-dozen wholesale cases.', '180’lik (TR/IR) ve 360’lık (ABD) standart koli desteğiyle koli/viyol/adet fire kaydı.')],
            [t('اتصال هوشمند خروج، انتقال و جابجایی به بار ورودی مرجع:', 'Smart Inbound Lot Linking for Outbound, Transfer & Move:', 'Çıkış, Transfer ve Taşımayı Giriş Partisine Bağlama:'),
             t('انتخاب بار ورودی انبار هنگام ثبت خروج، انتقال یا جابجایی و تکمیل خودکار تعداد باقی‌مانده، وزن کارتن، نوع بار و عکس‌های بار و باسکول (بدون تغییر راننده و پلاک جدید).', 'Pick an inbound lot during Outbound, Transfer, or Move to auto-fill remaining cartons, weight, egg type & cargo/weighbridge photos while keeping the new truck & driver independent.', 'Çıkış, Transfer veya Taşımada giriş partisini seçerek kalan koli, ağırlık, yumurta türü ve yük/kantar fotoğraflarını otomatik doldurun.')],
            [t('نوار اقدام سریع پس از ثبت، تسویه یک‌لمسی و پرشدن خودکار نرخ‌ها:', 'Post-Entry Action Bar, 1-Tap Pay Toggle & Smart Auto-Fill:', 'Kayıt Sonrası Hızlı Çubuk, Tek Dokunuş Ödeme ve Otomatik Doldurma:'),
             t('صدور فوری رسید امضادار، کارت بار یا QR بلافاصله بعد از ثبت، تغییر وضعیت تسویه روی کارت‌های تاریخچه و پرشدن خودکار وزن و کرایه از سوابق قبلی.', 'Instant signed receipt, load card, QR & repeat actions right after saving, 1-tap paid/unpaid toggle on history cards & auto-filled weight/freight.', 'Kayıt sonrası anında imzalı makbuz, yük kartı veya QR üretimi; geçmiş kartlarında tek dokunuşla ödeme durumu değiştirme.')]
          ]
        },
        {
          icon: 'ic-users',
          title: t('۲. مدیریت تخصصی کارگران و پیمانکاران (FIFO و محرمانگی)', '2. Specialized Crew & Contractor Module (FIFO & Privacy)', '2. Özel Ekip ve Taşeron Yönetimi (FIFO ve Gizlilik)'),
          items: [
            [t('نمای اختصاصی کارگران با محرمانگی کامل تجاری:', 'Dedicated Crew Views with Commercial Privacy:', 'Ticari Gizlilikli Özel Ekip Görünümü:'),
             t('لیست مجزای سرویس‌های کارگران بدون نمایش نام/کرایه راننده، خریدار، مرغداری و اسناد تجاری (فقط مشخصات ماشین، بار و عکس خود بار).', 'Isolated crew job list & preview hiding driver freight, buyer/farm names & commercial bills (cargo photo only).', 'Şoför navlunu, alıcı/çiftlik ve irsaliyeleri gizleyen özel ekip iş listesi ve paylaşım kartı.')],
            [t('تسویه خودکار علی‌الحساب کارگران (FIFO):', 'Automatic FIFO Partial Payment Allocation:', 'Otomatik FIFO Kısmi Ödeme Dağıtımı:'),
             t('تخصیص خودکار واریزی‌های جزئی به قدیمی‌ترین بدهی‌ها و سرویس‌ها با نمایش ۳ وضعیت تسویه خودکار، علی‌الحساب (نوار پیشرفت) و بدهکار.', 'Auto-applies partial payments to oldest crew jobs first with Auto-Settled, Partial (progress bar), and Unpaid badges.', 'Kısmi ödemeleri en eski işlerden başlayarak otomatik düşer ve kalan bakiyeyi kartta gösterir.')],
            [t('گزارش اختصاصی کارفرمای کارگران (بدون عکس بار):', 'Dedicated Worker Employer Report (No Cargo Photos):', 'İşçi İşveren Raporu (Yük Fotoğrafsız):'),
             t('دکمه سوم در داشبورد با لیست تمیز کارکرد روزانه/هفتگی/ماهانه/دوره‌ای، تفکیک ماشین، دستمزد هر سرویس و طلب کل در PNG، متن و PDF.', 'Third dashboard report button with clean daily/weekly/monthly/custom crew log, vehicle breakdown, wages & receivable in PNG, Text & PDF.', 'Kontrol panelinde 3. rapor butonu; yük fotoğrafsız temiz işçilik listesi, araç dağılımı ve alacak toplamı (PNG, Metin, PDF).')],
            [t('صورت‌حساب دوره‌ای پیمانکار و ترازنامه ۵ خطی:', 'Periodic Contractor Statements & 5-Line Ledger:', 'Dönemsel Taşeron Ekstreleri ve 5 Satırlı Bilanço:'),
             t('گزارش روزانه، هفتگی، ماهانه و سالانه با محاسبه پاداش/کسورات، چند حساب بانکی و امضای لمسی دوطرفه انباردار و سرکارگر.', 'Daily/weekly/monthly/yearly statements with bonuses/deductions, multiple bank accounts & dual touch signatures.', 'Çoklu banka hesabı, prim/kesinti, 5 satırlı bilanço ve çift imzalı günlük/haftalık/aylık/yıllık ekstreler.')],
            [t('ارسال لیست فیلترشده سرویس‌های کارگران:', 'Filtered Crew Jobs List Export:', 'Filtreli İşçi Servis Listesi Paylaşımı:'),
             t('انتخاب هر فیلتر زمانی یا نوع عملیات (مثلاً ورود یا خروج هفتگی) و ارسال دقیق همان ردیف‌ها به‌صورت لیست شماره‌دار و PNG 3x.', 'Pick any date or operation filter and share that exact numbered crew job list as messenger text and 3x PNG.', 'Dilediğiniz tarih veya işlem filtresini seçip numaralı liste ve 3x PNG olarak paylaşın.')]
          ]
        },
        {
          icon: 'ic-truck',
          title: t('۳. رانندگان، خریداران، مرغداری‌ها و حواله حسابدار (CRM)', '3. Drivers, Buyers, Poultry Farms & Accountant Slips (CRM)', '3. Şoförler, Alıcılar, Çiftlikler ve Muhasebe Fişleri (CRM)'),
          items: [
            [t('پرونده رانندگان و انتخابگر پلاک ایران/ترکیه/جهانی:', 'Driver Profiles & IR/TR/Global Plate Picker:', 'Şoför Profilleri ve IR/TR/Küresel Plaka Seçici:'),
             t('تکمیل خودکار موبایل، پلاک و نوع ماشین با تایپ نام راننده، فیلتر تسویه و تفکیک کارتن‌ها بر اساس نوع تخم‌مرغ.', 'Auto-fills phone, plate & vehicle on driver name match, with settlement filters and egg-type carton breakdown.', 'Şoför adı yazıldığında telefon, plaka ve araç otomatik dolar; ödeme filtresi ve yumurta türü dökümü sunar.')],
            [t('حواله پرداخت کرایه راننده برای حسابدار:', 'Driver Freight Payout Slip for Accountant:', 'Muhasebe İçin Şoför Ödeme Emri:'),
             t('ذخیره اطلاعات بانکی هر راننده و ارسال حواله رسمی PNG و متنی با نام، بانک، کارت/حساب/شبا، مبلغ و تعداد کارتن.', 'Save driver bank details and share official PNG & text payout slips with bank, card/IBAN/routing, amount & load details.', 'Şoför banka bilgilerini kaydedin; banka, IBAN, tutar ve koli bilgili resmi PNG/metin ödeme emri gönderin.')],
            [t('حسابداری و گزارش مطالبات خریداران:', 'Buyers Accounts Receivable & Statements:', 'Alıcı Carileri ve Alacak Raporları:'),
             t('پیگیری فاکتورها، ثبت دریافتی خریدار، فیلتر بدهکار/تسویه‌شده و صدور گزارش مطالبات Ultra-HD PNG.', 'Track invoices, log buyer receipts, filter unpaid/settled accounts & export Ultra-HD PNG statements.', 'Faturaları takip edin, tahsilat kaydedin, borçlu/ödendi filtreleyin ve Ultra-HD PNG rapor alın.')],
            [t('گزارش دوره‌ای اختصاصی خریدار و مرغداری:', 'Individual Buyer & Poultry Farm Period Reports:', 'Alıcı ve Çiftlik Özel Dönem Raporları:'),
             t('جدول ریزِ روز، ساعت، ماشین، وزن و تعداد ورود/خروج برای هر خریدار یا مرغداری در بازه دلخواه با خروجی PNG 3x، PDF و CSV.', 'Detailed day, time, vehicle, weight & in/out table per buyer or farm for any date range with 3x PNG, PDF & CSV exports.', 'Her alıcı veya çiftlik için gün, saat, araç, ağırlık ve giriş/çıkış detaylı PNG, PDF ve CSV raporu.')],
            [t('تحلیل کیفیت مرغداری‌ها و گالری عکس:', 'Farm Quality Analytics & Batch Photo Download:', 'Çiftlik Kalite Analizi ve Toplu Fotoğraf İndirme:'),
             t('مقایسه نرخ شکستگی هر مرغداری با بج کیفیت، تماس مستقیم و دانلود یکجای تمام عکس‌های بار با فرمت استاندارد JPG.', 'Compare per-farm breakage rate badges, one-tap phone call & batch JPG download of all load photos.', 'Çiftlik bazlı kırık oranı rozetleri, tek tıkla arama ve tüm fotoğrafları JPG olarak toplu indirme.')]
          ]
        },
        {
          icon: 'ic-wallet',
          title: t('۴. مدیریت مالی، اجاره انبار، چک‌ها و سود و زیان', '4. Finance, Warehouse Lease, Checks & Net P&L', '4. Finans, Depo Kirası, Çekler ve Net Kâr/Zarar'),
          items: [
            [t('تراز مالی واقعی و سود و زیان خالص:', 'Live Financial Balance & Net Profit/Loss:', 'Canlı Bakiye ve Net Kâr/Zarar Analizi:'),
             t('محاسبه خودکار بدهی بارها، مانده قبلی، واریزی‌ها، دستمزد کارگران و سود خالص دوره بر اساس قیمت فی خرید و فروش.', 'Auto-calculates load payables, opening balances, payments, crew wages & net period P&L from unit prices.', 'Yük borçları, devir bakiyesi, ödemeler, ekip ücretleri ve birim fiyatlardan net kâr/zararı hesaplar.')],
            [t('قرارداد اجاره انبار و حواله اجاره به حسابدار:', 'Warehouse Lease Contract & Rent Payout Slip:', 'Depo Kira Sözleşmesi ve Muhasebe Kira Fişi:'),
             t('ثبت رهن، اجاره ماهانه، سررسید، بانک موجر و عکس قرارداد با ارسال یک‌لمسی حواله اجاره (PNG + متن) و کسر خودکار در سود و زیان.', 'Store deposit, monthly rent, due day, landlord bank & contract photo with 1-tap accountant rent slip & auto P&L deduction.', 'Depozito, aylık kira, vade, ev sahibi banka bilgisi ve sözleşme fotoğrafı; tek dokunuşla kira ödeme emri.')],
            [t('ثبت هزینه‌های ثابت، چک‌ها و نرخ ارز زنده:', 'Fixed Expenses, Checks Tracker & Live FX Strip:', 'Sabit Giderler, Çek Takibi ve Canlı Döviz Şeridi:'),
             t('مدیریت قبوض برق، گاز و تعمیرات، چک‌های دریافتی/پرداختی با شناسه صیادی و هشدار سررسید، و نوار نرخ دلار/یورو/لیر.', 'Track utilities/maintenance, incoming/outgoing checks with due alerts & live USD/EUR/TRY exchange rate strip.', 'Elektrik/bakım giderleri, vade uyarılı çek takibi ve canlı Dolar/Euro/TL döviz şeridi.')],
            [t('سطل زباله هوشمند ۷ روزه (Trash & Restore):', '7-Day Smart Trash & Instant Restore:', '7 Günlük Akıllı Çöp Kutusu ve Geri Yükleme:'),
             t('محافظت در برابر حذف اشتباهی ثبت‌ها، واریزی‌ها، بدهی‌ها و چک‌ها با امکان بازیابی فوری تا ۷ روز.', 'Protects records, payments, debts & checks from accidental deletion with 7-day one-tap recovery.', 'Kayıtları ve finansal belgeleri yanlışlıkla silinmeye karşı 7 gün korur ve tek dokunuşla geri yükler.')]
          ]
        },
        {
          icon: 'ic-check-square',
          title: t('۵. انتخاب چندتایی سراسری، گزارش دوحالته و جستجوی شناور', '5. Global Multi-Select, Dual-Mode Reports & Floating Search', '5. Küresel Çoklu Seçim, Çift Modlu Rapor ve Yüzen Arama'),
          items: [
            [t('انتخاب چندتایی هم‌زمان در ۸ بخش اصلی:', 'Global Multi-Select Across 8 Modules:', '8 Ana Bölümde Çoklu Seçim:'),
             t('تیک‌زدن چند مورد در تاریخچه، رانندگان، کارگران، سرویس‌های کارگران، خریداران، مرغداری‌ها، چک‌ها و واریزی‌ها با نوار شناور جمع لحظه‌ای.', 'Select multiple items across History, Drivers, Crew, Crew Jobs, Buyers, Farms, Checks & Payments with live floating totals.', 'Geçmiş, Şoförler, Ekip, Alıcılar, Çiftlikler ve Finans listelerinde çoklu seçim ve anlık toplam çubuğu.')],
            [t('گزارش دوحالته (اطلاع‌رسانی مدیریتی + حواله حسابدار):', 'Dual-Mode Reporting (Executive Info + Accountant Payout):', 'Çift Modlu Raporlama (Yönetici + Muhasebe Ödeme Emri):'),
             t('تبدیل آنی موارد انتخاب‌شده به گزارش مدیریتی یا حواله بانکی حسابدار (با نام بانک، کارت، حساب و شبا) در PNG 3x، متن و PDF.', 'Convert selected items into an Executive Summary or Accountant Payout Order (with bank, card, account & IBAN) in 3x PNG, Text & PDF.', 'Seçilenleri tek dokunuşla Yönetici Raporu veya IBAN/banka bilgili Muhasebe Ödeme Emrine (PNG, Metin, PDF) dönüştürün.')],
            [t('جستجوی سراسری کپسولی بدون تغییر چیدمان:', 'Floating Pill Global Search:', 'Yüzen Kapsül Genel Arama:'),
             t('جستجوی آنی در کل ثبت‌ها، رانندگان، خریداران، مرغداری‌ها و فیش‌های مالی از هدر بدون جابه‌جایی صفحات پایین.', 'Instant cross-app search across loads, drivers, buyers, farms & payments right from the header without shifting page layout.', 'Üst başlıktan tüm kayıtlar, şoförler, alıcılar ve ödemelerde sayfa düzenini bozmadan anında arama.')]
          ]
        },
        {
          icon: 'ic-report-share',
          title: t('۶. گزارش‌های Ultra-HD 3x، رسید رسمی امضادار و گالری هوشمند', '6. Ultra-HD 3x PNG, Signed Handover Receipts & Smart Gallery', '6. Ultra-HD 3x PNG, İmzalı Teslim Makbuzu ve Akıllı Galeri'),
          items: [
            [t('موتور گرافیکی Ultra-HD 3x HiDPI PNG:', 'Ultra-HD 3x HiDPI PNG Graphics Engine:', 'Ultra-HD 3x HiDPI PNG Grafik Motoru:'),
             t('تولید ۷ نوع کارت فوق‌شفاف: پایان روز، رسید امضادار، کارگران، رانندگان، خریداران، تک‌بار و حواله حسابدار با زوم ۴۰۰٪.', 'Generates 7 ultra-crisp cards: EOD, Signed Receipt, Crew, Drivers, Buyers, Single Load & Payout Slip with 400% zoom.', '7 farklı net kart üretir: Gün Sonu, İmzalı Makbuz, Ekip, Şoför, Alıcı, Tek Yük ve Ödeme Emri (%400 zumlu).')],
            [t('رسید رسمی امضادار راننده با متن تعهدنامه خودکار:', 'Formal Signed Handover Receipt with Auto-Declaration:', 'Otomatik Taahhütnameli İmzalı Teslim Makbuzu:'),
             t('تولید خودکار تعهدنامه رسمی راننده (نام، ماشین، پلاک، موبایل، تاریخ، ساعت، کارتن و انبار) با امضای دوطرفه، عکس تحویل و ارسال واتساپ.', 'Auto-generates formal driver declaration (name, vehicle, plate, phone, date, time, cartons & warehouse) with dual signatures, photo & WhatsApp share.', 'Şoför taahhütnamesini otomatik üretir; çift dokunmatik imza, teslim fotoğrafı ve WhatsApp paylaşımı sunar.')],
            [t('ارسال هوشمند گالری عکس‌ها (PDF + دسته‌های ۸تایی):', 'Smart Gallery Share (Unified PDF + 8-Photo Batches):', 'Akıllı Galeri Paylaşımı (Tek PDF + 8’li Paketler):'),
             t('حذف دانلود ناخواسته در ارسال تعداد بالای عکس؛ خروجی یکپارچه PDF یا ارسال دسته‌ای ۸تایی سازگار با اندروید و پیام‌رسان‌ها.', 'Prevents unwanted auto-downloads on large galleries; exports one unified PDF or shares in Android-safe 8-photo batches.', 'Çoklu fotoğraf paylaşımında istenmeyen indirmeyi önler; tek PDF veya 8’li paketlerle paylaşır.')],
            [t('برشگر WebP آفلاین، نمودار روند و چاپ A4 PDF/CSV:', 'Offline WebP Cropper, Trend Charts & A4 PDF/CSV:', 'Çevrimdışı WebP Kırpıcı, Trend Grafiği ve PDF/CSV:'),
             t('برش و چرخش عکس با کاهش ۴۰٪ حجم، نمودار ۷ و ۳۰ روزه، چاپ PDF همراه با گالری عکس و ورود/خروج اکسل CSV.', 'Offline photo crop/rotate with 40% smaller WebP size, 7/30-day charts, printable A4 PDF with photo gallery & Excel CSV.', 'Çevrimdışı fotoğraf kırpma/döndürme, 7/30 günlük grafik, fotoğraflı A4 PDF ve Excel CSV içe/dışa aktarım.')]
          ]
        },
        {
          icon: 'ic-qr',
          title: t('۷. ابزارهای حرفه‌ای میدانی، QR، امانی و سردخانه', '7. Pro Field Tools: Templates, Batch QR, Pallets & Cold-Chain', '7. Saha Araçları: Şablonlar, QR Etiket, Emanet ve Soğuk Zincir'),
          items: [
            [t('الگوهای ثبت سریع ۱ لمسی (Quick Templates):', '1-Tap Quick Entry Templates:', 'Tek Dokunuşlu Hızlı Kayıt Şablonları:'),
             t('ذخیره بارهای پرتکرار (راننده، پلاک، مرغداری، وزن و نرخ) برای ثبت در ۳ ثانیه با یک لمس.', 'Save recurring loads (driver, plate, farm, weight & rates) to record entries in 3 seconds.', 'Sık tekrarlanan yükleri (şoför, plaka, çiftlik, ağırlık) kaydedip 3 saniyede işlem yapın.')],
            [t('تاریخ انقضا + برچسب QR آفلاین + اسکنر دوربین:', 'Batch Expiry + Offline QR Labels & Camera Scanner:', 'SKT + Çevrimdışı QR Etiketi ve Kamera Tarayıcı:'),
             t('صدور برچسب QR واقعی بدون اینترنت برای هر پارت و اسکن مستقیم با دوربین برای مشاهده فوری جزئیات ثبت.', 'Generate real scannable QR batch stickers 100% offline and scan with camera to jump straight to batch records.', 'İnternetsiz gerçek QR parti etiketi üretin ve kamerayla okutup kayda anında ulaşın.')],
            [t('مدیریت امانی‌ها (پالت، سبد و کارتن برگشتی):', 'Returnable Containers & Pallets Tracker:', 'Emanet Palet, Kasa ve Koli Takibi:'),
             t('ثبت تحویل و برگشت پالت/سبد برای هر خریدار و راننده با مانده لحظه‌ای و گزارش ارسال‌شدنی.', 'Track pallets, crates & returnable cartons per buyer/driver with live open balances and shareable statements.', 'Alıcı ve şoförlerdeki emanet palet/kasa bakiyesini canlı takip edin ve raporlayın.')],
            [t('پایش دمای سردخانه و رطوبت (Cold-Chain HACCP):', 'Cold-Chain Temperature & Humidity Log:', 'Soğuk Zincir Sıcaklık ve Nem Takibi:'),
             t('ثبت ۲ ثانیه‌ای دما و رطوبت روزانه با هشدار محدوده ایمن، نمودار روند و گزارش بهداشتی استاندارد.', '2-second daily temp/humidity logging with safe-range badges, trend chart & shareable HACCP report.', '2 saniyelik sıcaklık/nem kaydı, güvenli aralık uyarısı, grafik ve hijyen raporu.')],
            [t('ماشین‌حساب داخل فیلد و تاریخچه تغییرات (Audit Log):', 'Inline Field Calculator & Team Audit Log:', 'Dahili Hesap Makinesi ve Ekip Denetim Kaydı:'),
             t('محاسبه مستقیم عبارات ریاضی (مثل 175*11.5) داخل فیلدها و ثبت دقیق تمام ایجاد، ویرایش و حذف‌های تیم با ساعت.', 'Evaluates math expressions directly inside numeric inputs and logs every team creation, edit & deletion with timestamps.', 'Sayısal alanlarda anında hesaplama yapar ve tüm ekip işlemlerini saatleriyle kaydeder.')]
          ]
        },
        {
          icon: 'ic-palette',
          title: t('۸. طراحی شیشه‌ای Full-Pill، سه‌زبانه جهانی و ابری', '8. Full-Pill Glass UI, Trilingual Localization & Cloud Sync', '8. Tam Kapsül Cam Arayüz, Üç Dilli Sistem ve Bulut Senkron'),
          items: [
            [t('رابط تمام‌کپسولی و ۱۵ تم شیشه‌ای Liquid Glass:', 'Full-Pill UI & 15 Liquid Glass Themes:', 'Tam Kapsül Arayüz ve 15 Liquid Glass Tema:'),
             t('هدر دوکپسولی شناور، نوار پایین کپسولی، ۸ تم دارک و ۶ تم روشن + دارک سافت با لوگوی پویا و هماهنگ هدر.', 'Floating dual-capsule header, pill bottom nav, dark, soft-dark & light glass themes with theme-synced header logo.', 'Çift kapsül üst çubuk, koyu/yumuşak/açık 15 cam tema ve temaya uyumlu üst logo.')],
            [t('تنظیم اندازه قلم، زوم صفحه و زوم ۴۰۰٪ تصاویر:', 'Font Scale (75%–130%), Page Zoom & 400% Image Zoom:', 'Yazı Ölçeği (%75–%130), Sayfa ve %400 Fotoğraf Zumu:'),
             t('تنظیم دقیق فونت و مقیاس دکمه‌ها، زوم کل صفحه (Pinch Zoom) و زوم تعاملی ۴۰۰٪ روی تمام عکس‌ها و کارت‌های PNG.', 'Fine-tune text & button scale, two-finger pinch zoom on pages, and interactive 400% pinch/pan on all photos & PNG cards.', 'Yazı/buton ölçekleme, iki parmakla sayfa yakınlaştırma ve tüm fotoğraf/PNG kartlarda %400 zum.')],
            [t('سه‌زبانه جهانی (FA/EN/TR) برای ایران، آمریکا و ترکیه:', 'Trilingual (FA/EN/TR) for IR, US/Global & TR:', '3 Dilli Sistem (FA/EN/TR) — İran, ABD ve Türkiye Uyumu:'),
             t('پشتیبانی کامل از فارسی، انگلیسی و ترکی با تقویم شمسی و میلادی، پلاک و بانک‌های هر کشور و ارزهای تومان/دلار/لیر/یورو.', 'Persian, English & Turkish with Jalali/Gregorian calendars, regional plates/banks & IRR/USD/TRY/EUR currencies.', 'Farsça, İngilizce ve Türkçe; Miladi/Hicri takvim, bölgesel plaka/banka listesi ve ₺/$/€/IRR.')],
            [t('اجرای ۱۰۰٪ آفلاین (PWA) و همگام‌سازی ابری Supabase:', '100% Offline Standalone PWA & Supabase Cloud Sync:', '%100 Çevrimdışı PWA ve Supabase Bulut Senkronizasyonu:'),
             t('ذخیره‌سازی مطمئن IndexedDB، سلامت حافظه و بایگانی عکس‌ها، همگام‌سازی خودکار ابری و نقش‌های مدیر، انباردار و حسابدار.', 'Reliable IndexedDB storage, storage health & photo archiver, auto cloud sync & Owner/Operator/Accountant roles.', 'Güvenilir IndexedDB, depolama sağlığı, otomatik bulut senkronizasyonu ve sahip/operatör/muhasebe rolleri.')],
            [t('آموزش تصویری مصور ۱۲ فصلی داخل برنامه:', 'Built-in 12-Chapter Illustrated User Guide:', 'Uygulama İçi 12 Bölümlü Görsel Eğitim Rehberi:'),
             t('راهنمای گام‌به‌گام با دیاگرام‌های گرافیکی هم‌تم، نکات طلایی و دکمه‌های اجرای مستقیم برای تسلط سریع کل تیم.', 'Step-by-step visual guide with themed SVG diagrams, pro tips & direct feature launch buttons for fast team onboarding.', 'Temaya uyumlu SVG diyagramlar, püf noktaları ve hızlı erişim butonlarıyla 12 bölümlü görsel rehber.')]
          ]
        }
      ];

      body.innerHTML = groups.map(g => `
        <div class="feat-group">
          <div class="feat-group-title"><svg class="ic ic-sm"><use href="#${g.icon}"/></svg> ${escapeHtml(g.title)}</div>
          <ul class="feat-list">
            ${g.items.map(([strongTxt, descTxt]) => `<li><strong>${escapeHtml(strongTxt)}</strong> ${escapeHtml(descTxt)}</li>`).join('')}
          </ul>
        </div>`).join('');
    }

    function getGuideChapters() {
      return [
        {
          id: 'start',
          pill: t('۱. داشبورد و FIFO', '1. Dashboard & FIFO', '1. Panel & FIFO'),
          title: t('فصل ۱: شروع سریع، داشبورد، تفکیک نوع و صف خروج FIFO', 'Chapter 1: Quick Start, Dashboard, Breakdown & FIFO Queue', 'Bölüm 1: Hızlı Başlangıç, Panel, Tür Dökümü ve FIFO Sırası'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="180" height="62" rx="11" fill="var(--accent-bg)" stroke="var(--accent)" stroke-width="1.2"/>
            <text x="104" y="34" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-weight="700">${t('موجودی کل انبار', 'Total Warehouse Stock', 'Toplam Depo Stoku')}</text>
            <text x="104" y="60" text-anchor="middle" fill="var(--accent)" font-size="22" font-weight="800">${fmtNum(1240)}</text>
            <rect x="204" y="14" width="142" height="28" rx="8" fill="var(--in-bg)" stroke="var(--in)" stroke-width="1"/>
            <text x="275" y="32" text-anchor="middle" fill="var(--in)" font-size="10" font-weight="800">${t('ورودی امروز: +۳۵۰', 'Today In: +350', 'Bugün Giriş: +350')}</text>
            <rect x="204" y="48" width="142" height="28" rx="8" fill="var(--out-bg)" stroke="var(--out)" stroke-width="1"/>
            <text x="275" y="66" text-anchor="middle" fill="var(--out)" font-size="10" font-weight="800">${t('خروجی امروز: -۱۸۰', 'Today Out: -180', 'Bugün Çıkış: -180')}</text>
            <rect x="14" y="84" width="332" height="34" rx="9" fill="var(--input-bg)" stroke="var(--waste)" stroke-width="1.2"/>
            <rect x="22" y="104" width="102" height="6" rx="3" fill="var(--in)"/>
            <rect x="128" y="104" width="102" height="6" rx="3" fill="var(--waste)"/>
            <rect x="234" y="104" width="104" height="6" rx="3" fill="var(--out)"/>
            <text x="180" y="98" text-anchor="middle" fill="var(--text)" font-size="9.2" font-weight="800">${t('صف خروج FIFO: سبز (تازه) • زرد (نوبت خروج) • قرمز (اولویت فوری)', 'FIFO Bar: Green (Fresh) • Amber (Ship Next) • Red (Urgent)', 'FIFO: Yeşil (Taze) • Sarı (Sıradaki) • Kırmızı (Acil)')}</text>
          </svg>`,
          steps: [
            [t('سوئیچ انبار و پروفایل انبار:', 'Warehouse Switcher & Location Card:', 'Depo Seçici ve Konum Kartı:'),
             t('از کپسول دوم هدر روی نام انبار بزنید تا بین انبارها جابه‌جا شوید یا با «پروفایل انبار» آدرس و لوکیشن را برای راننده بفرستید.', 'Tap the warehouse pill in the header to switch warehouses or share your address & map pin with drivers.', 'Üst kapsüldeki depo seçiciden depolar arası geçiş yapın veya şoförlere konum paylaşın.')],
            [t('خواندن موجودی و تفکیک نوع:', 'Live Stock & Egg Type Breakdown:', 'Anlık Stok ve Yumurta Türleri:'),
             t('کارت بالای داشبورد موجودی کل و ورود/خروج امروز را نشان می‌دهد؛ با دکمه «تفکیک نوع» موجودی ساده، پرینت، رسمی، دوزرده، زرده طلایی و بسته‌بندی را ببینید.', 'The hero card shows live stock and today’s in/out; switch to "By Type" to see Standard, Printed, Branded, Double-Yolk, Golden Yolk & Packaged.', 'Üst kart anlık stoku ve günlük giriş/çıkışı gösterir; "Türe Göre" ile çeşitleri ayrı görün.')],
            [t('کنترل ماندگاری با صف FIFO:', 'Freshness Control with FIFO:', 'FIFO ile Tazelik Kontrolü:'),
             t('روی نوار رنگی FIFO بزنید تا قدیمی‌ترین پارت‌ها به ترتیب تاریخ نمایش داده شوند و بارهای قدیمی‌تر اول خارج شوند.', 'Tap the color-coded FIFO bar to inspect the oldest batches first so older eggs always ship before newer ones.', 'Eski partilerin önce sevk edilmesi için renkli FIFO çubuğuna dokunun.')],
            [t('انبارگردانی یک‌لمسی:', 'One-Tap Stocktake:', 'Tek Dokunuşla Stok Sayımı:'),
             t('هر زمان کف انبار را شمردید، دکمه «انبارگردانی» را بزنید و عدد واقعی را وارد کنید تا اختلاف به‌صورت شفاف تراز شود.', 'Tap "Stocktake", enter the physical carton count on the floor, and CoopStock automatically logs any surplus or shortage.', '"Stok Sayımı"na dokunup gerçek koli sayısını girin; fark otomatik dengelenir.')]
          ],
          tip: t('برای تست بدون تغییر داده‌های واقعی، از تنظیمات ← پشتیبان‌گیری دکمه «داده آزمایشی» را بزنید و پس از بررسی با یک لمس پاکش کنید.', 'New to CoopStock? Load "Demo Data" in Backup settings to explore all charts safely, then clear it in one tap.', 'İlk kez kullanıyorsanız Yedekleme bölümünden "Demo Veri" yükleyip tüm ekranları güvenle deneyebilirsiniz.'),
          ctaLabel: t('رفتن به داشبورد', 'Open Dashboard', 'Panele Git'),
          ctaAction: "guideJumpTo('dash')"
        },
        {
          id: 'entry',
          pill: t('۲. ثبت عملیات و اتصال بار', '2. 5 Ops & Lot Link', '2. 5 İşlem & Parti Bağlama'),
          title: t('فصل ۲: ثبت ۵ عملیات، اتصال به بار ورودی (خروج/انتقال/جابجایی) و برشگر عکس', 'Chapter 2: 5 Operations, Inbound Lot Linking (Out/Transfer/Move) & Photo Cropper', 'Bölüm 2: 5 İşlem, Giriş Partisine Bağlama (Çıkış/Transfer/Taşıma) ve Fotoğraf'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="12" width="62" height="22" rx="7" fill="var(--in)"/><text x="45" y="27" text-anchor="middle" fill="#052e16" font-size="9.2" font-weight="800">${t('ورود', 'In', 'Giriş')}</text>
            <rect x="82" y="12" width="62" height="22" rx="7" fill="var(--out)"/><text x="113" y="27" text-anchor="middle" fill="#450a0a" font-size="9.2" font-weight="800">${t('خروج', 'Out', 'Çıkış')}</text>
            <rect x="150" y="12" width="62" height="22" rx="7" fill="var(--accent)"/><text x="181" y="27" text-anchor="middle" fill="var(--accent-text)" font-size="9.2" font-weight="800">${t('انتقال', 'Transfer', 'Transfer')}</text>
            <rect x="218" y="12" width="62" height="22" rx="7" fill="var(--move)"/><text x="249" y="27" text-anchor="middle" fill="#ffffff" font-size="8.8" font-weight="800">${t('جابه‌جایی', 'Move', 'Taşıma')}</text>
            <rect x="286" y="12" width="60" height="22" rx="7" fill="var(--waste)"/><text x="316" y="27" text-anchor="middle" fill="#451a03" font-size="9.2" font-weight="800">${t('ضایعات', 'Waste', 'Fire')}</text>
            <rect x="14" y="40" width="332" height="36" rx="9" fill="var(--in-bg)" stroke="var(--in)" stroke-width="1.2" stroke-dasharray="4 2"/>
            <text x="180" y="55" text-anchor="middle" fill="var(--in)" font-size="9.2" font-weight="800">${t('⚡ اتصال به بار ورودی مرجع (در خروج، انتقال و جابجایی)', '⚡ Link to Inbound Lot (in Outbound, Transfer & Move)', '⚡ Giriş Partisine Bağla (Çıkış, Transfer ve Taşımada)')}</text>
            <text x="180" y="69" text-anchor="middle" fill="var(--text)" font-size="8.3" font-weight="700">${t('کپی خودکار تعداد، وزن، نوع بار + عکس بار و باسکول (راننده و پلاک جدید مستقل)', 'Auto-fills qty, weight, egg grade + cargo & scale photos (new truck/driver independent)', 'Adet, ağırlık, tür + yük ve kantar fotoğrafı otomatik dolar (yeni şoför/plaka bağımsız)')}</text>
            <rect x="14" y="83" width="162" height="35" rx="8" fill="var(--input-bg)" stroke="var(--border-strong)"/>
            <rect x="14" y="83" width="22" height="35" rx="6" fill="var(--accent)"/><text x="25" y="104" text-anchor="middle" fill="var(--accent-text)" font-size="8.5" font-weight="800">IR</text>
            <text x="106" y="104" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="800">26  ع  172  |  41</text>
            <rect x="184" y="83" width="162" height="35" rx="8" fill="var(--accent-bg)" stroke="var(--accent)"/>
            <text x="265" y="104" text-anchor="middle" fill="var(--accent)" font-size="9" font-weight="800">${t('✂️ برش WebP + وزن زنده', '✂️ WebP Crop + Live Kg', '✂️ WebP Kırp + Canlı Kg')}</text>
          </svg>`,
          steps: [
            [t('انتخاب نوع عملیات (۵ حالت):', 'Choose Operation Type (5 Modes):', 'İşlem Türünü Seçin (5 Mod):'),
             t('از نوار رنگی بالای تب «ثبت»، یکی از ۵ حالت ورود، خروج، انتقال بین انبارها، جابجایی داخلی (فقط دستمزد کارگر) یا ضایعات را انتخاب کنید.', 'Pick Stock In, Stock Out, Warehouse Transfer, Internal Move (labor cost only), or Breakage/Waste from the top bar.', 'Üst çubuktan Giriş, Çıkış, Transfer, İç Taşıma (sadece işçilik) veya Fire seçin.')],
            [t('اتصال سریع خروج، انتقال و جابجایی به بار ورودی:', 'Link Outbound, Transfer & Move to Inbound Lot:', 'Çıkış, Transfer ve Taşımayı Giriş Partisine Bağlama:'),
             t('در ثبت خروج، انتقال یا جابجایی از کادر «اتصال به بار ورودی انبار» (یا چیپ‌های سریع ⚡) بار ورودی را انتخاب کنید تا تعداد کارتن باقی‌مانده، وزن، نوع بار و عکس‌های بار و باسکول خودکار پر شوند؛ راننده و پلاک جدید کاملاً مستقل می‌مانند.', 'In Outbound, Transfer, or Move, pick an inbound lot from the "Link to Inbound Lot" box (or ⚡ quick chips) to auto-fill remaining cartons, weight, egg type & cargo/scale photos while keeping the new truck & driver independent.', 'Çıkış, Transfer veya Taşımada "Giriş Partisine Bağla" kutusundan partiyi seçin; kalan koli, ağırlık, tür ve yük/kantar fotoğrafları otomatik dolar, yeni şoför ve plaka bağımsız kalır.')],
            [t('محاسبه خودکار وزن، راننده و پلاک:', 'Auto Weight, Driver & License Plate:', 'Otomatik Ağırlık, Şoför ve Plaka:'),
             t('با انتخاب راننده ثابت یا مرغداری، موبایل، پلاک، وزن قبلی و کرایه به‌طور هوشمند تکمیل می‌شوند و وزن کل (کیلو و تن) زنده محاسبه می‌شود.', 'Typing a saved driver or farm intelligently fills phone, plate, standard carton weight & freight while calculating live kg/ton totals.', 'Kayıtlı şoför veya çiftlik seçildiğinde telefon, plaka, koli ağırlığı ve navlun otomatik tamamlanır.')],
            [t('ثبت و برش عکس مستندات + نوار اقدام سریع:', 'Capture/Crop Photos & Post-Entry Bar:', 'Fotoğraf Kırpma ve Kayıt Sonrası Hızlı Çubuk:'),
             t('عکس‌ها با برشگر آفلاین WebP سبک و شفاف ذخیره می‌شوند و بلافاصله پس از ثبت، نوار اقدام سریع در داشبورد برای صدور رسید امضادار، کارت بار یا لیبل QR ظاهر می‌شود.', 'Photos trim & compress offline via WebP cropper; right after saving, a quick bar appears on Dashboard for 1-tap Signed Receipt, Load Card, QR or Repeat.', 'Fotoğraflar çevrimdışı WebP kırpıcıyla optimize edilir; kayıt sonrası panelde imzalı makbuz, yük kartı veya QR için hızlı çubuk açılır.')]
          ],
          tip: t('در ثبت انتقال بین انبارها، با تغییر «انبار مبدأ»، لیست بارهای ورودی قابل اتصال بلافاصله با موجودی همان انبار مبدأ هماهنگ می‌شود.', 'During Warehouse Transfer, changing the Source Warehouse automatically updates the quick-link inbound lots to match that warehouse.', 'Depolar arası transferde Kaynak Depoyu değiştirdiğinizde bağlanabilir giriş partileri otomatik güncellenir.'),
          ctaLabel: t('رفتن به صفحه ثبت', 'Open Record Form', 'Kayıt Ekranına Git'),
          ctaAction: "guideJumpTo('entry')"
        },
        {
          id: 'history',
          pill: t('۳. تاریخچه و گالری هوشمند', '3. History & Smart Gallery', '3. Geçmiş & Akıllı Galeri'),
          title: t('فصل ۳: تاریخچه هوشمند، ارسال تک‌بار، گالری PDF/۸تایی و سطل زباله', 'Chapter 3: Smart History, Single-Load Share, Smart Gallery & Trash', 'Bölüm 3: Akıllı Geçmiş, Tek Yük, Akıllı Galeri ve Çöp Kutusu'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="290" height="24" rx="8" fill="var(--input-bg)" stroke="var(--accent)" stroke-width="1"/>
            <text x="159" y="30" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-weight="700">${t('🔍 فیلتر سریع راننده، پلاک، خریدار، حواله...', '🔍 Quick filter: driver, plate, buyer, slip...', '🔍 Hızlı filtre: şoför, plaka, alıcı, fiş...')}</text>
            <rect x="310" y="14" width="36" height="24" rx="8" fill="var(--out-bg)" stroke="var(--out)"/><text x="328" y="30" text-anchor="middle" fill="var(--out)" font-size="10" font-weight="800">🗑 7d</text>
            <rect x="14" y="46" width="332" height="72" rx="11" fill="var(--surface)" stroke="var(--border-strong)"/>
            <rect x="342" y="46" width="4" height="72" rx="2" fill="var(--in)"/>
            <text x="180" y="65" text-anchor="middle" fill="var(--text)" font-size="10.2" font-weight="800">${t('ورود ۱۷۵ کارتن • پرینت • ۱۴۰۵/۰۹/۱۲', 'In 175 Cartons • Printed • 2026/12/03', 'Giriş 175 Koli • Baskılı • 2026/12/03')}</text>
            <rect x="26" y="78" width="72" height="26" rx="7" fill="var(--in-bg)" stroke="var(--in)"/><text x="62" y="95" text-anchor="middle" fill="var(--in)" font-size="9" font-weight="800">${t('ارسال بار', 'Share', 'Paylaş')}</text>
            <rect x="104" y="78" width="72" height="26" rx="7" fill="var(--surface-2)" stroke="var(--border)"/><text x="140" y="95" text-anchor="middle" fill="var(--text)" font-size="9" font-weight="800">${t('رسید امضادار', 'Receipt', 'Makbuz')}</text>
            <rect x="182" y="78" width="72" height="26" rx="7" fill="var(--accent)"/><text x="218" y="95" text-anchor="middle" fill="var(--accent-text)" font-size="9" font-weight="800">${t('ویرایش', 'Edit', 'Düzenle')}</text>
            <rect x="260" y="78" width="72" height="26" rx="7" fill="var(--waste-bg)" stroke="var(--waste)"/><text x="296" y="95" text-anchor="middle" fill="var(--waste)" font-size="8.5" font-weight="800">${t('PDF / ۸تایی', 'PDF / 8-Pack', 'PDF / 8’li')}</text>
          </svg>`,
          steps: [
            [t('فیلترهای چسبان و نوار جمع لحظه‌ای:', 'Sticky Filters & Live Totals:', 'Sabit Filtreler ve Canlı Toplam:'),
             t('در تب «تاریخچه» با فیلترهای ورود/خروج/ضایعات و بدهکار/تسویه‌شده، جمع کل کارتن و وزنِ دقیق همان فیلتر فوراً نمایش داده می‌شود.', 'Filter by operation or payment status; the smart summary bar instantly totals cartons, weight, and unpaid amounts for your filter.', 'İşlem veya ödeme durumuna göre filtreleyin; akıllı özet çubuğu anında koli ve ağırlık toplamını gösterir.')],
            [t('ارسال گزارش تک‌بار (مدیر یا مشتری):', 'Share Load Report (Owner vs Buyer):', 'Tek Yük Raporu (Yönetici / Alıcı):'),
             t('دکمه «ارسال» روی هر بار، کارت PNG و متن آماده می‌سازد؛ با برداشتن تیک «جزئیات مالی» نسخه بدون هزینه برای خریدار یا راننده ارسال می‌شود.', 'Tap "Share" on any entry to generate a crisp PNG + text; uncheck financial details to send a clean customer/driver version.', 'Herhangi bir kayıtta "Paylaş"a dokunun; finans detayları tikini kaldırarak alıcıya maliyetsiz kart gönderin.')],
            [t('ارسال هوشمند گالری عکس‌ها (PDF یا دسته‌های ۸تایی):', 'Smart Gallery Share (Unified PDF or 8-Photo Batches):', 'Akıllı Galeri Paylaşımı (Tek PDF veya 8’li Paket):'),
             t('برای ارسال بیش از ۸ عکس، پنجره ارسال هوشمند باز می‌شود تا کل عکس‌ها را در یک فایل PDF یکپارچه یا در دسته‌های ۸تایی بدون دانلود ناخواسته بفرستید.', 'For galleries over 8 photos, the Smart Share modal exports one unified PDF or shares in Android-safe 8-photo batches.', '8’den fazla fotoğraf için tek bir PDF veya 8’li paketler halinde paylaşım penceresi açılır.')],
            [t('سطل زباله هوشمند ۷ روزه:', '7-Day Smart Trash:', '7 Günlük Akıllı Çöp Kutusu:'),
             t('هر ثبت یا فیش مالی که اشتباهی حذف شود، تا ۷ روز در آیکون سطل زباله کنار جستجو می‌ماند و با یک لمس بازیابی می‌شود.', 'Deleted records, payments, or checks stay in the Trash icon beside the search bar for 7 days for one-tap restore.', 'Yanlışlıkla silinen kayıtlar 7 gün boyunca arama yanındaki çöp kutusunda kalır ve tek dokunuşla geri yüklenir.')]
          ],
          tip: t('ذره‌بین کپسول اول هدر (جستجوی سراسری) به‌صورت شناور باز می‌شود و هم‌زمان در کل ثبت‌ها، رانندگان، خریداران، مرغداری‌ها و واریزی‌ها می‌گردد.', 'Use the floating Global Search pill in the top header to search loads, drivers, buyers, farms & payments simultaneously.', 'Üst başlıktaki yüzen büyüteç tüm kayıtlar, şoförler, alıcılar ve ödemelerde aynı anda arama yapar.'),
          ctaLabel: t('رفتن به تاریخچه', 'Open History', 'Geçmişe Git'),
          ctaAction: "guideJumpTo('history')"
        },
        {
          id: 'crew_fifo',
          pill: t('۴. کارگران FIFO و کارفرما', '4. Crew FIFO & Employer', '4. Ekip FIFO & İşveren'),
          title: t('فصل ۴: مدیریت تخصصی کارگران، تسویه خودکار FIFO و گزارش کارفرما', 'Chapter 4: Crew Privacy, Automatic FIFO Settlement & Employer Report', 'Bölüm 4: Ekip Gizliliği, Otomatik FIFO ve İşveren Raporu'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="162" height="104" rx="11" fill="var(--surface)" stroke="var(--in)" stroke-width="1.3"/>
            <text x="95" y="33" text-anchor="middle" fill="var(--in)" font-size="9.8" font-weight="800">${t('تسویه خودکار کارگران (FIFO)', 'Crew Auto-FIFO Settlement', 'Otomatik Ekip FIFO')}</text>
            <rect x="24" y="42" width="142" height="20" rx="6" fill="var(--in-bg)"/><text x="95" y="55" text-anchor="middle" fill="var(--in)" font-size="8.4" font-weight="700">${t('🟢 قدیمی‌تر: تسویه خودکار', '🟢 Oldest: Auto-Settled', '🟢 En Eski: Otomatik Kapandı')}</text>
            <rect x="24" y="66" width="142" height="20" rx="6" fill="var(--waste-bg)"/><text x="95" y="79" text-anchor="middle" fill="var(--waste)" font-size="8.4" font-weight="700">${t('🟡 میانی: علی‌الحساب + نوار', '🟡 Mid: Partial + Bar', '🟡 Orta: Kısmi Ödeme')}</text>
            <rect x="24" y="90" width="142" height="20" rx="6" fill="var(--out-bg)"/><text x="95" y="103" text-anchor="middle" fill="var(--out)" font-size="8.4" font-weight="700">${t('🔴 جدیدتر: بدهکار', '🔴 Newest: Unpaid', '🔴 En Yeni: Ödenmedi')}</text>
            <rect x="184" y="14" width="162" height="104" rx="11" fill="var(--surface)" stroke="var(--waste)" stroke-width="1.3"/>
            <text x="265" y="33" text-anchor="middle" fill="var(--waste)" font-size="9.8" font-weight="800">${t('گزارش کارفرمای کارگران', 'Crew Employer Report', 'İşçi İşveren Raporu')}</text>
            <text x="265" y="55" text-anchor="middle" fill="var(--text)" font-size="8.6" font-weight="700">${t('فقط سرویس، ماشین و دستمزد', 'Jobs, Vehicles & Wages Only', 'Sadece İş, Araç ve Ücret')}</text>
            <text x="265" y="74" text-anchor="middle" fill="var(--text-muted)" font-size="8.2" font-weight="700">${t('بدون عکس بار و اطلاعات تجاری', 'No Cargo Photos or Buyer Info', 'Yük Fotoğrafsız ve Gizli')}</text>
            <rect x="196" y="86" width="138" height="24" rx="7" fill="var(--waste)"/><text x="265" y="102" text-anchor="middle" fill="#451a03" font-size="9" font-weight="800">PNG + متن + PDF</text>
          </svg>`,
          steps: [
            [t('تسویه خودکار علی‌الحساب کارگران (FIFO):', 'Automatic Crew FIFO Payments:', 'Otomatik Ekip FIFO Ödemesi:'),
             t('با ثبت هر مبلغ علی‌الحساب برای پیمانکار، سیستم خودکار از قدیمی‌ترین بدهی و سرویس شروع به تسویه می‌کند و روی کارت‌ها وضعیت تسویه، علی‌الحساب یا بدهکار را نشان می‌دهد.', 'When you log a partial payment for a crew contractor, CoopStock automatically settles the oldest jobs first and labels each card Auto-Settled, Partial, or Unpaid.', 'Taşerona kısmi ödeme girdiğinizde en eski işlerden başlayarak otomatik kapatır ve kartlarda durumu gösterir.')],
            [t('محرمانگی کامل تجاری در بخش کارگران:', 'Commercial Privacy in Crew Views:', 'Ekip Görünümünde Ticari Gizlilik:'),
             t('در کارت‌ها، مشاهده و گالری کارگران هیچ نام یا کرایه‌ای از راننده، خریدار، مرغداری یا بارنامه نمایش داده نمی‌شود (فقط ماشین، کارتن، دستمزد و عکس خود بار).', 'Crew cards, previews, single-job shares, and galleries hide driver freight, buyer/farm names, and commercial bills—showing only vehicle, load, wage, and cargo photo.', 'Ekip kartları ve raporlarında şoför navlunu, alıcı/çiftlik ve irsaliyeler gizlenir; yalnızca araç, yük, ücret ve yük fotoğrafı görünür.')],
            [t('گزارش اختصاصی کارفرمای کارگران:', 'Dedicated Crew Employer Report:', 'Özel İşçi İşveren Raporu:'),
             t('از دکمه سوم داشبورد «کارفرمای کارگران»، لیست تمیز کارکرد روزانه/هفتگی/ماهانه/دوره‌ای و طلب کل را بدون عکس بار در قالب PNG، متن و PDF ارسال کنید.', 'Tap the 3rd Dashboard button "Crew Employer" to export a clean daily/weekly/monthly crew-only log without cargo photos in PNG, Text & PDF.', 'Paneldeki 3. buton olan "İşçi İşveren" ile yük fotoğrafsız temiz işçilik raporunu PNG, Metin ve PDF paylaşın.')],
            [t('ارسال لیست فیلترشده سرویس‌های کارگران:', 'Filtered Worker Jobs List:', 'Filtreli İşçi Servis Listesi:'),
             t('در گزارش ← کارگران ← سرویس‌ها هر فیلتری (مثلاً هفتگی + ورود) انتخاب کنید و با «ارسال لیست»، همان ردیف‌ها را شماره‌دار و تصویری بفرستید.', 'In Reports → Workers → Worker Jobs, pick any filter and tap Send List to share that exact numbered list as text and 3x PNG.', 'Raporlar → İşçiler bölümünde filtre seçip Listeyi Gönder ile numaralı liste ve PNG paylaşın.')]
          ],
          tip: t('در صورت‌حساب دوره‌ای پیمانکار می‌توانید چند حساب بانکی تعریف کنید و امضای لمسی دوطرفه انباردار و سرکارگر را ثبت کنید.', 'Save multiple bank accounts per crew contractor and capture dual touch signatures right on their periodic statement.', 'Taşeron profiline birden fazla banka hesabı kaydedip dönem ekstresinde çift dokunmatik imza alabilirsiniz.'),
          ctaLabel: t('باز کردن گزارش کارفرمای کارگران', 'Open Crew Employer Report', 'İşçi İşveren Raporunu Aç'),
          ctaAction: "openWorkerEmployerModal()"
        },
        {
          id: 'drivers_buyers',
          pill: t('۵. رانندگان، خریداران و حواله', '5. Drivers, Buyers & Payouts', '5. Şoförler, Alıcılar & Fişler'),
          title: t('فصل ۵: پرونده رانندگان (حواله حسابدار)، خریداران و گزارش دوره‌ای', 'Chapter 5: Driver Payout Slips, Buyer AR & Party Period Reports', 'Bölüm 5: Şoför Muhasebe Fişi, Alıcı Carileri ve Dönem Raporları'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="162" height="54" rx="10" fill="var(--accent-bg)" stroke="var(--accent)"/>
            <text x="95" y="34" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="800">${t('🚛 حواله حسابدار راننده', '🚛 Driver Payout Slip', '🚛 Şoför Ödeme Emri')}</text>
            <text x="95" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.4" font-weight="700">${t('بانک + کارت/حساب/شبا + PNG', 'Bank + Card/IBAN + PNG', 'Banka + IBAN + PNG')}</text>
            <rect x="184" y="14" width="162" height="54" rx="10" fill="var(--waste-bg)" stroke="var(--waste)"/>
            <text x="265" y="34" text-anchor="middle" fill="var(--waste)" font-size="9.8" font-weight="800">${t('🤝 مطالبات خریداران', '🤝 Buyer Receivables', '🤝 Alıcı Alacakları')}</text>
            <text x="265" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.4" font-weight="700">${t('فاکتور، دریافتی و مانده', 'Invoices, Receipts & Balance', 'Fatura, Tahsilat ve Bakiye')}</text>
            <rect x="14" y="76" width="332" height="42" rx="10" fill="var(--surface)" stroke="var(--in)"/>
            <text x="180" y="94" text-anchor="middle" fill="var(--in)" font-size="9.5" font-weight="800">${t('📊 گزارش دوره‌ای اختصاصی خریدار و مرغداری (هفتگی / ماهانه / بازه دستی)', '📊 Individual Buyer & Farm Period Report (Weekly / Monthly / Custom)', '📊 Alıcı ve Çiftlik Özel Dönem Raporu (Haftalık / Aylık / Özel)')}</text>
            <text x="180" y="110" text-anchor="middle" fill="var(--text-muted)" font-size="8.5" font-weight="700">${t('روز • ساعت • ماشین • وزن • کارتن با خروجی PNG 3x، PDF و اکسل CSV', 'Day • Time • Vehicle • Weight • Cartons in 3x PNG, PDF & CSV', 'Gün • Saat • Araç • Ağırlık • Koli — 3x PNG, PDF ve CSV')}</text>
          </svg>`,
          steps: [
            [t('حواله پرداخت کرایه برای حسابدار:', 'Driver Payout Slip for Accountant:', 'Muhasebe İçin Şoför Ödeme Emri:'),
             t('در پروفایل هر راننده، بانک، شماره کارت، حساب و شبا را ذخیره کنید؛ سپس با دکمه «حواله حسابدار» سند رسمی PNG + متن را مستقیم ارسال کنید.', 'Save each driver’s bank, card/account & IBAN once, then tap "Send to Accountant" to share an official PNG + text payout slip.', 'Her şoförün banka ve IBAN bilgisini bir kez kaydedin; "Muhasebeye Gönder" ile resmi PNG/metin ödeme emri yollayın.')],
            [t('مطالبات خریداران و ثبت دریافتی:', 'Buyer Receivables & Receipts:', 'Alıcı Alacakları ve Tahsilat:'),
             t('در تب گزارش ← خریداران، با ثبت قیمت فی روی خروج‌ها و ثبت «دریافتی خریدار»، لیست بدهکاران و گزارش مطالبات Ultra-HD آماده می‌شود.', 'In Reports → Buyers, log unit prices on dispatches and record buyer receipts to track open receivables and export PNG reports.', 'Raporlar → Alıcılar bölümünde birim fiyat ve tahsilatları girerek alacak listesini ve PNG raporunu oluşturun.')],
            [t('گزارش دوره‌ای اختصاصی خریدار و مرغداری:', 'Individual Buyer & Farm Period Reports:', 'Alıcı ve Çiftlik Dönem Raporları:'),
             t('روی دکمه «گزارش دوره‌ای» هر خریدار یا مرغداری بزنید تا جدول ریزِ روز، ساعت، ماشین، وزن و تعداد را در قالب PNG، PDF یا CSV بگیرید.', 'Tap "Period Report" on any buyer or farm to export a detailed day, time, vehicle, weight & qty table in PNG, PDF, or CSV.', 'Herhangi bir alıcı veya çiftlikte "Dönem Raporu"na dokunarak PNG, PDF veya CSV alın.')],
            [t('تحلیل کیفیت مرغداری‌ها:', 'Poultry Farm Quality Badges:', 'Çiftlik Kalite Rozetleri:'),
             t('در تب «مرغداری‌ها» درصد شکستگی و ضایعات هر مرغداری به‌صورت خودکار مقایسه می‌شود تا بهترین تأمین‌کننده‌ها مشخص باشند.', 'The Farms tab automatically compares breakage percentages per farm so you can spot your highest-quality suppliers.', 'Çiftlikler sekmesinde her çiftliğin kırık oranı otomatik karşılaştırılır.')]
          ],
          tip: t('در گزارش دوره‌ای خریدار، اگر تیک «نمایش مبالغ و مانده حساب» را بردارید، یک صورت‌حساب تعدادی و وزنی خالص برای تطبیق انبار خریدار ارسال می‌شود.', 'Uncheck "Show amounts & balance" in the Buyer Period Report to share a pure quantity & weight reconciliation sheet.', 'Yalnızca adet/ağırlık mutabakatı için Dönem Raporunda tutar kutucuğunu kapatın.'),
          ctaLabel: t('رفتن به رانندگان و خریداران', 'Open Drivers & Buyers', 'Şoför ve Alıcılara Git'),
          ctaAction: "guideJumpTo('reports')"
        },
        {
          id: 'receipt_eod',
          pill: t('۶. رسید امضادار و پایان روز', '6. Signed Receipt & EOD', '6. İmzalı Makbuz & Gün Sonu'),
          title: t('فصل ۶: رسید رسمی امضادار راننده با متن خودکار و گزارش پایان روز', 'Chapter 6: Formal Signed Handover Receipt & End-of-Day Report', 'Bölüm 6: Otomatik Metinli İmzalı Teslim Makbuzu ve Gün Sonu Raporu'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="174" height="104" rx="10" fill="var(--surface)" stroke="var(--in)" stroke-width="1.3"/>
            <text x="101" y="32" text-anchor="middle" fill="var(--in)" font-size="9.8" font-weight="800">${t('✍️ رسید رسمی امضادار راننده', '✍️ Formal Signed Receipt', '✍️ İmzalı Teslim Makbuzu')}</text>
            <text x="101" y="49" text-anchor="middle" fill="var(--text-muted)" font-size="8.2" font-weight="700">${t('تعهدنامه خودکار + عکس تحویل', 'Auto-Declaration + Photo', 'Otomatik Metin + Fotoğraf')}</text>
            <rect x="24" y="58" width="72" height="28" rx="6" fill="var(--input-bg)" stroke="var(--accent)" stroke-dasharray="3 2"/>
            <path d="M32 76 Q46 64 58 75 T86 70" fill="none" stroke="var(--in)" stroke-width="2" stroke-linecap="round"/>
            <rect x="104" y="58" width="72" height="28" rx="6" fill="var(--input-bg)" stroke="var(--accent)" stroke-dasharray="3 2"/>
            <path d="M112 75 Q126 65 138 76 T166 71" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
            <rect x="24" y="92" width="152" height="20" rx="6" fill="var(--in)"/><text x="100" y="105" text-anchor="middle" fill="#052e16" font-size="8.5" font-weight="800">${t('ارسال مستقیم واتساپ + PNG', 'Direct WhatsApp + PNG', 'Direkt WhatsApp + PNG')}</text>
            <rect x="196" y="14" width="150" height="104" rx="10" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.3"/>
            <text x="271" y="32" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="800">${t('📄 گزارش پایان روز', '📄 End-of-Day Report', '📄 Gün Sonu Raporu')}</text>
            <text x="271" y="52" text-anchor="middle" fill="var(--text)" font-size="8.4" font-weight="700">${t('ورود/خروج + موجودی تفکیکی', 'In/Out + Stock Breakdown', 'Giriş/Çıkış + Stok Dökümü')}</text>
            <text x="271" y="70" text-anchor="middle" fill="var(--text-muted)" font-size="8.2" font-weight="700">${t('عکس‌های امروز + تراز مالی', 'Today’s Photos + Balances', 'Günün Fotoğrafları + Bakiye')}</text>
            <rect x="208" y="86" width="126" height="24" rx="7" fill="var(--accent)"/><text x="271" y="102" text-anchor="middle" fill="var(--accent-text)" font-size="8.8" font-weight="800">Ultra-HD 3x PNG</text>
          </svg>`,
          steps: [
            [t('ثبت فوری + رسید رسمی امضادار:', 'Instant Save + Formal Signed Receipt:', 'Hızlı Kayıt + İmzalı Makbuz:'),
             t('در پایین صفحه «ثبت»، دکمه سبز «ثبت و گرفتن رسید امضادار راننده» را بزنید تا بلافاصله پس از ثبت، فرم رسید رسمی روی گوشی باز شود.', 'At the bottom of the Entry tab, tap "Save & Get Driver Signed Receipt" to immediately open the formal receipt right after saving.', 'Kayıt sekmesinin altında "Kaydet ve Şoför İmzalı Makbuz Al" butonuna dokunun.')],
            [t('تعهدنامه خودکار، امضای دوطرفه و واتساپ:', 'Auto-Declaration, Dual Signatures & WhatsApp:', 'Otomatik Taahhütname, Çift İmza ve WhatsApp:'),
             t('متن رسمی با مشخصات راننده، پلاک، ساعت، کارتن و انبار خودکار ساخته می‌شود؛ امضای انباردار و راننده را بگیرید، در صورت نیاز عکس تحویل بزنید و مستقیم در واتساپ بفرستید.', 'Formal declaration auto-fills driver, plate, time, cartons & warehouse; capture dual touch signatures, add an optional handover photo & send directly via WhatsApp.', 'Resmi metin kayıttan otomatik oluşur; iki imzayı alın, isteğe bağlı teslim fotoğrafı ekleyin ve WhatsApp ile doğrudan gönderin.')],
            [t('گزارش پایان روز کارفرما (Ultra-HD 3x):', 'End-of-Day Owner Report (Ultra-HD 3x):', 'Yönetici Gün Sonu Raporu (Ultra-HD 3x):'),
             t('از داشبورد روی «گزارش پایان روز» بزنید تا خلاصه کل ورود، خروج، موجودی تفکیکی، عکس‌های امروز و تراز مالی در یک کارت PNG فوق‌شفاف آماده شود.', 'Tap "End-of-Day Report" on Dashboard to bundle stock, in/out, photos & balances into a crisp 3x shareable PNG + text.', 'Panelden "Gün Sonu Raporu"na dokunarak günün tüm giriş/çıkış, stok ve fotoğraflarını tek PNG kartta paylaşın.')],
            [t('زوم ۴۰۰٪ روی پیش‌نمایش‌ها:', '400% Zoom on All Previews:', 'Tüm Önizlemelerde %400 Yakınlaştırma:'),
             t('روی پیش‌نمایش هر کارت PNG بزنید تا در نمایشگر بزرگ باز شود و با دو انگشت تمام اعداد و امضاها را پیش از ارسال بررسی کنید.', 'Tap any generated PNG preview to open it in the interactive 400% pinch-zoom viewer before sharing.', 'Göndermeden önce herhangi bir PNG önizlemesine dokunup %400 yakınlaştırarak kontrol edin.')]
          ],
          tip: t('امضای انباردار را یک‌بار با تیک «ذخیره به‌عنوان پیش‌فرض» ثبت کنید تا در تمام رسیدهای بعدی خودکار درج شود و فقط امضای راننده را بگیرید.', 'Save the keeper signature once as default so future receipts only need the driver’s signature.', 'Depocu imzasını bir kez varsayılan olarak kaydedin; sonraki makbuzlarda sadece şoför imzası yeterli olur.'),
          ctaLabel: t('باز کردن گزارش پایان روز', 'Open End-of-Day Report', 'Gün Sonu Raporunu Aç'),
          ctaAction: "openEodModal()"
        },
        {
          id: 'multiselect',
          pill: t('۷. انتخاب چندتایی و حواله', '7. Multi-Select & Payout', '7. Çoklu Seçim & Ödeme'),
          title: t('فصل ۷: انتخاب چندتایی سراسری و گزارش دوحالته (اطلاع‌رسانی / حسابدار)', 'Chapter 7: Global Multi-Select & Dual-Mode Reporting', 'Bölüm 7: Çoklu Seçim ve Çift Modlu Raporlama'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="12" width="332" height="24" rx="8" fill="var(--surface)" stroke="var(--border)"/>
            <rect x="242" y="15" width="96" height="18" rx="6" fill="var(--accent)"/><text x="290" y="27" text-anchor="middle" fill="var(--accent-text)" font-size="8.5" font-weight="800">${t('☑ انتخاب چندتایی', '☑ Multi-Select', '☑ Çoklu Seçim')}</text>
            <text x="125" y="27" text-anchor="middle" fill="var(--text-muted)" font-size="8.5" font-weight="700">${t('فعال در ۸ بخش اصلی اپلیکیشن', 'Active Across 8 Core Modules', '8 Ana Bölümde Aktif')}</text>
            <rect x="14" y="43" width="162" height="48" rx="9" fill="var(--surface)" stroke="var(--accent)"/>
            <text x="95" y="61" text-anchor="middle" fill="var(--accent)" font-size="9.2" font-weight="800">${t('📋 حالت ۱: اطلاع‌رسانی', '📋 Mode 1: Info Report', '📋 Mod 1: Bilgi Raporu')}</text>
            <text x="95" y="79" text-anchor="middle" fill="var(--text-muted)" font-size="8" font-weight="700">${t('خلاصه مدیریتی + جمع کل', 'Executive Summary + Totals', 'Yönetici Özeti + Toplam')}</text>
            <rect x="184" y="43" width="162" height="48" rx="9" fill="var(--surface)" stroke="var(--in)"/>
            <text x="265" y="61" text-anchor="middle" fill="var(--in)" font-size="9.2" font-weight="800">${t('💳 حالت ۲: حواله حسابدار', '💳 Mode 2: Payout Slip', '💳 Mod 2: Ödeme Emri')}</text>
            <text x="265" y="79" text-anchor="middle" fill="var(--text-muted)" font-size="8" font-weight="700">${t('مبلغ + بانک، کارت و شبا', 'Payable + Bank, Card & IBAN', 'Tutar + Banka ve IBAN')}</text>
            <rect x="14" y="98" width="332" height="24" rx="8" fill="var(--accent-bg)" stroke="var(--accent)"/>
            <text x="180" y="113" text-anchor="middle" fill="var(--accent)" font-size="8.8" font-weight="800">${t('نوار شناور پایین: جمع لحظه‌ای • PNG 3x + متن + چاپ A4 PDF', 'Floating Bottom Bar: Live Totals • 3x PNG + Text + A4 PDF', 'Yüzen Alt Çubuk: Anlık Toplam • 3x PNG + Metin + A4 PDF')}</text>
          </svg>`,
          steps: [
            [t('فعال‌سازی حالت انتخاب:', 'Enable Multi-Select:', 'Çoklu Seçimi Açın:'),
             t('در بالای تاریخچه، رانندگان، کارگران، سرویس‌ها، خریداران، مرغداری‌ها، چک‌ها یا واریزی‌ها دکمه «☑ انتخاب» را بزنید تا کنار کارت‌ها کادر تیک ظاهر شود.', 'Tap "☑ Select" at the top of History, Drivers, Crew, Crew Jobs, Buyers, Farms, Checks, or Payments to show checkboxes.', 'Geçmiş, Şoförler, Ekip, Alıcılar veya Finans bölümünde "☑ Seç" butonuna dokunarak onay kutularını açın.')],
            [t('انتخاب موارد و نوار جمع لحظه‌ای:', 'Pick Items & Live Floating Bar:', 'Öğeleri Seçin ve Alt Çubuk:'),
             t('موارد دلخواه را تیک بزنید (یا «انتخاب همه» را بزنید). نوار شناور پایین تعداد و جمع مبالغ/کارتن انتخابی را زنده محاسبه می‌کند.', 'Check any items (or tap Select All). The floating bottom bar calculates live item counts and total amounts/cartons.', 'İstediğiniz kayıtları seçin; alttaki yüzen çubuk toplam adet ve tutarı canlı hesaplar.')],
            [t('انتخاب نوع گزارش (اطلاع‌رسانی یا حسابدار):', 'Choose Report Mode (Info or Accountant):', 'Rapor Modunu Seçin (Bilgi veya Muhasebe):'),
             t('حالت «اطلاع‌رسانی» گزارش مدیریتی می‌سازد و حالت «حواله حسابدار» اطلاعات بانکی (نام بانک، شماره کارت، حساب و شبا) را کنار مبلغ هر شخص درج می‌کند.', 'Info Mode builds an executive summary, while Accountant Mode attaches bank name, card, account & IBAN beside each payable amount.', 'Bilgi Modu yönetici özeti üretir; Muhasebe Modu her kişinin banka ve IBAN bilgisini otomatik ekler.')],
            [t('ارسال سه‌گانه هم‌زمان:', 'Share in 3 Formats:', '3 Formatta Paylaşım:'),
             t('خروجی آماده را با یک لمس به صورت کارت تصویری Ultra-HD 3x PNG، متن آماده پیام‌رسان یا فایل چاپ A4 PDF ارسال کنید.', 'Share the generated output in one tap as an Ultra-HD 3x PNG card, messenger-ready text, or A4 PDF.', 'Raporu tek dokunuşla Ultra-HD 3x PNG, mesaj metni veya A4 PDF olarak paylaşın.')]
          ],
          tip: t('برای تسویه گروهی چند راننده یا چند سرویس کارگر در پایان هفته، همان موارد را تیک بزنید و با یک لمس «حواله حسابدار» را برای واحد مالی بفرستید.', 'To settle multiple drivers or crew jobs at week-end, just check them and send one combined Accountant Payout Order to finance.', 'Hafta sonu toplu şoför veya ekip ödemesi için ilgili kayıtları seçip tek bir Muhasebe Ödeme Emri gönderin.'),
          ctaLabel: t('رفتن به تاریخچه و تست انتخاب چندتایی', 'Try Multi-Select in History', 'Geçmişte Çoklu Seçimi Dene'),
          ctaAction: "guideJumpTo('history')"
        },
        {
          id: 'rent_finance',
          pill: t('۸. اجاره، چک‌ها و سود/زیان', '8. Lease, Checks & P&L', '8. Kira, Çekler & Kâr/Zarar'),
          title: t('فصل ۸: قرارداد اجاره انبار، هزینه‌های ثابت، چک‌ها و سود و زیان خالص', 'Chapter 8: Warehouse Lease, Fixed Costs, Checks & Net P&L', 'Bölüm 8: Depo Kirası, Sabit Giderler, Çekler ve Net Kâr/Zarar'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="162" height="104" rx="11" fill="var(--input-bg)" stroke="var(--accent)" stroke-width="1.2"/>
            <text x="95" y="34" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="800">${t('🏢 اجاره و هزینه‌های ثابت', '🏢 Lease & Fixed Costs', '🏢 Kira ve Sabit Gider')}</text>
            <text x="95" y="55" text-anchor="middle" fill="var(--out)" font-size="10.2" font-weight="800">${t('اجاره + رهن + برق/گاز', 'Rent + Deposit + Utils', 'Kira + Depozito + Fatura')}</text>
            <rect x="26" y="68" width="138" height="20" rx="7" fill="var(--accent-bg)"/><text x="95" y="81" text-anchor="middle" fill="var(--accent)" font-size="8.5" font-weight="800">${t('حواله اجاره به حسابدار', 'Rent Payout Slip', 'Muhasebe Kira Fişi')}</text>
            <rect x="26" y="93" width="138" height="18" rx="6" fill="var(--in-bg)"/><text x="95" y="105" text-anchor="middle" fill="var(--in)" font-size="8" font-weight="700">${t('کسر خودکار در سود و زیان', 'Auto-deducted in P&L', 'Kâr/Zarardan Düşer')}</text>
            <rect x="184" y="14" width="162" height="50" rx="11" fill="var(--in-bg)" stroke="var(--in)" stroke-width="1.2"/>
            <text x="265" y="34" text-anchor="middle" fill="var(--in)" font-size="9.8" font-weight="800">${t('📈 سود و زیان خالص', '📈 Net Profit & Loss', '📈 Net Kâr ve Zarar')}</text>
            <text x="265" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.3" font-weight="700">${t('فروش − خرید − دستمزد − اجاره', 'Sales − Cost − Wages − Rent', 'Satış − Maliyet − İşçilik − Kira')}</text>
            <rect x="184" y="72" width="162" height="46" rx="11" fill="var(--waste-bg)" stroke="var(--waste)" stroke-width="1.2"/>
            <text x="265" y="92" text-anchor="middle" fill="var(--waste)" font-size="9.5" font-weight="800">${t('🧾 چک‌ها و نرخ ارز زنده', '🧾 Checks & Live FX', '🧾 Çekler ve Döviz')}</text>
            <text x="265" y="109" text-anchor="middle" fill="var(--text-muted)" font-size="8.2" font-weight="700">${t('صیادی + سررسید + دلار/یورو/لیر', 'Due Alerts + USD/EUR/TRY', 'Vade Uyarısı + Döviz Kuru')}</text>
          </svg>`,
          steps: [
            [t('قرارداد اجاره و رهن انبار:', 'Warehouse Lease & Deposit:', 'Depo Kira Sözleşmesi:'),
             t('در تنظیمات ← مدیریت انبارها وضعیت انبار را روی «استیجاری» بگذارید تا اجاره ماهانه، رهن/پول پیش، روز سررسید، بانک موجر و عکس قرارداد ثبت شود.', 'In Settings → Warehouses, switch ownership to Leased to store monthly rent, deposit, due day, landlord bank details & contract photo.', 'Ayarlar → Depolar bölümünde Kiralık seçerek kira, depozito ve sözleşmeyi kaydedin.')],
            [t('حواله اجاره و هزینه‌های ثابت:', 'Rent Slip & Fixed Costs:', 'Kira Fişi ve Sabit Giderler:'),
             t('در گزارش ← مالی ← «اجاره و هزینه‌های ثابت» با یک لمس حواله پرداخت اجاره (PNG + متن) برای حسابدار بفرستید و قبوض برق، گاز و تعمیرات را ثبت کنید.', 'In Reports → Finance → Rent & Fixed Costs, send a 1-tap accountant rent slip (PNG + text) and log utilities & maintenance.', 'Raporlar → Finans bölümünden muhasebeye kira ödeme emri gönderin ve faturaları kaydedin.')],
            [t('سود و زیان خالص دوره:', 'Net Period Profit & Loss:', 'Dönem Net Kâr ve Zararı:'),
             t('با ثبت قیمت فی روی ورود و خروج‌ها، سود ناخالص پس از کسر دستمزد کارگران، اجاره و هزینه‌های ثابت به‌صورت خودکار محاسبه می‌شود.', 'Entering unit prices on Stock In & Out unlocks automatic Net Profit & Loss after deducting crew wages, rent & fixed expenses.', 'Mal giriş ve çıkışlarında birim fiyat girildiğinde işçilik ve kira düşülerek net kâr otomatik hesaplanır.')],
            [t('مدیریت چک‌ها و نوار نرخ ارز:', 'Checks Tracker & Live FX Strip:', 'Çek Takibi ve Canlı Döviz:'),
             t('چک‌های دریافتی و پرداختی را با شناسه صیادی و هشدار سررسید در تب مالی ثبت کنید و نرخ روز دلار، یورو و لیر را روی داشبورد ببینید.', 'Track incoming/outgoing checks with due-date alerts in Finance and monitor USD, EUR & TRY exchange rates on Dashboard.', 'Finans sekmesinde vade uyarılı çekleri yönetin ve panelde Dolar, Euro, TL kurlarını takip edin.')]
          ],
          tip: t('حواله پرداخت اجاره انبار دقیقاً با اطلاعات بانکی موجر که در پروفایل انبار ذخیره کرده‌اید ساخته می‌شود و نیازی به تایپ مجدد شماره شبا ندارد.', 'The Rent Payout Slip pulls the landlord’s saved bank & IBAN straight from the warehouse profile—zero re-typing needed.', 'Depo kira ödeme emri, depo profiline kaydettiğiniz ev sahibi IBAN bilgisini otomatik çeker.'),
          ctaLabel: t('رفتن به گزارش مالی و اجاره', 'Open Finance & Lease', 'Finans ve Kirayı Aç'),
          ctaAction: "switchTab('reports'); setReportSubTab('finance');"
        },
        {
          id: 'protools',
          pill: t('۹. QR، امانی و سردخانه', '9. QR, Pallets & Cold-Chain', '9. QR, Emanet & Soğuk Zincir'),
          title: t('فصل ۹: ابزارهای میدانی: الگوهای ۱ لمسی، برچسب QR، امانی و سردخانه', 'Chapter 9: Quick Templates, Offline Batch QR, Pallets & Cold-Chain', 'Bölüm 9: Hızlı Şablonlar, QR Etiket, Emanet ve Soğuk Zincir'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="78" height="52" rx="10" fill="var(--waste-bg)" stroke="var(--waste)"/>
            <text x="53" y="36" text-anchor="middle" fill="var(--waste)" font-size="10" font-weight="800">${t('📦 امانی‌ها', '📦 Pallets', '📦 Emanet')}</text>
            <text x="53" y="53" text-anchor="middle" fill="var(--text-muted)" font-size="8" font-weight="700">${t('پالت و سبد', 'Crates/Cartons', 'Palet/Kasa')}</text>
            <rect x="98" y="14" width="78" height="52" rx="10" fill="var(--in-bg)" stroke="var(--in)"/>
            <text x="137" y="36" text-anchor="middle" fill="var(--in)" font-size="10" font-weight="800">${t('🌡 سردخانه', '🌡 Cold-Chain', '🌡 Sıcaklık')}</text>
            <text x="137" y="53" text-anchor="middle" fill="var(--text-muted)" font-size="8" font-weight="700">8.5°C • 70%</text>
            <rect x="182" y="14" width="78" height="52" rx="10" fill="var(--accent-bg)" stroke="var(--accent)"/>
            <text x="221" y="36" text-anchor="middle" fill="var(--accent)" font-size="10" font-weight="800">${t('🏁 برچسب QR', '🏁 Batch QR', '🏁 QR Etiket')}</text>
            <text x="221" y="53" text-anchor="middle" fill="var(--text-muted)" font-size="8" font-weight="700">${t('چاپ + اسکن', 'Print + Scan', 'Yazdır + Tara')}</text>
            <rect x="266" y="14" width="80" height="52" rx="10" fill="var(--move-bg)" stroke="var(--move)"/>
            <text x="306" y="36" text-anchor="middle" fill="var(--move)" font-size="10" font-weight="800">${t('🧮 محاسبه', '🧮 Calc', '🧮 Hesap')}</text>
            <text x="306" y="53" text-anchor="middle" fill="var(--text-muted)" font-size="8" font-weight="700">175*11.5</text>
            <rect x="14" y="74" width="332" height="44" rx="10" fill="var(--input-bg)" stroke="var(--border-strong)"/>
            <text x="180" y="93" text-anchor="middle" fill="var(--text)" font-size="9.2" font-weight="800">${t('⚡ الگوهای ۱ لمسی (ثبت در ۳ ثانیه)  •  🛡 تاریخچه تغییرات تیم (Audit Log)', '⚡ 1-Tap Templates (3-Sec Entry) • 🛡 Team Change Audit Log', '⚡ Hızlı Şablonlar (3 Sn Kayıt) • 🛡 Ekip Denetim Kaydı')}</text>
            <text x="180" y="109" text-anchor="middle" fill="var(--accent)" font-size="8.6" font-weight="700">${t('تمام ابزارهای میدانی ۱۰۰٪ آفلاین و بدون نیاز به اینترنت کار می‌کنند', 'All field tools work 100% offline with zero internet required', 'Tüm saha araçları internetsiz %100 çevrimdışı çalışır')}</text>
          </svg>`,
          steps: [
            [t('الگوهای ثبت سریع ۱ لمسی:', '1-Tap Quick Entry Templates:', 'Tek Dokunuşlu Hızlı Kayıt Şablonları:'),
             t('در بالای تب «ثبت»، فرم یک بار پرتکرار را پر کنید و روی «+ ذخیره الگو» بزنید؛ دفعه بعد با یک لمس کل فرم پر می‌شود.', 'Fill any recurring load in the Record tab and tap "+ Save Template" — next time the entire form fills in 1 tap.', 'Kayıt sekmesinde tekrarlanan yükü doldurup "+ Şablon Kaydet"e dokunun; sonraki sefer tek dokunuşla doldurun.')],
            [t('برچسب QR آفلاین و اسکنر دوربین:', 'Batch QR Labels & Camera Scanner:', 'Parti QR Etiketi ve Kamera Tarayıcı:'),
             t('در جزئیات هر ثبت روی «برچسب QR» بزنید تا استیکر QR آفلاین با تاریخ انقضا بسازد؛ با دکمه «اسکن QR» در داشبورد همان لحظه به مشخصات پارت می‌رسید.', 'Tap "Batch QR Label" inside any record to generate an offline printable sticker, and scan it anytime from Dashboard.', 'Herhangi bir kayıtta "QR Etiketi" ile çevrimdışı etiket üretin ve Panelden taratarak anında açın.')],
            [t('امانی‌ها (پالت، سبد و کارتن برگشتی):', 'Returnable Containers & Pallets:', 'Emanet Palet, Kasa ve Koliler:'),
             t('از ۴ دکمه هوشمند داشبورد، پالت‌ها و سبدهای تحویلی به خریداران و رانندگان را ثبت کنید و مانده برگشتی هر طرف‌حساب را لحظه‌ای ببینید.', 'Use the Dashboard quick tiles to track returnable pallets/crates per buyer & driver with instant return logging.', 'Paneldeki hızlı araçlarla alıcı ve şoförlerdeki emanet palet/kasaları anlık takip edin.')],
            [t('پایش دمای سردخانه و ماشین‌حساب داخل فیلد:', 'Cold-Chain Temp Log & Inline Calculator:', 'Soğuk Zincir ve Dahili Hesap Makinesi:'),
             t('دمای سردخانه را در ۲ ثانیه لاگ بگیرید و در هر فیلد عددی مستقیم عبارت ریاضی (مثل 175*11.5) بنویسید تا خودکار محاسبه شود.', 'Log daily warehouse temp & humidity in 2 seconds, and type math expressions like 175*11.5 directly inside numeric fields.', 'Günlük depo sıcaklığını 2 saniyede kaydedin ve sayısal alanlara 175*11.5 yazarak anında hesaplayın.')]
          ],
          tip: t('در نوار بالای تاریخچه، آیکون «تاریخچه تغییرات (Audit Log)» تمام ایجادها، ویرایش‌ها و حذف‌های تیم را با ساعت دقیق ثبت می‌کند.', 'Tap the Audit Log icon in the History bar to review every team creation, edit, and deletion with exact timestamps.', 'Geçmiş çubuğundaki Denetim (Audit Log) simgesi tüm ekip işlemlerini saatleriyle kaydeder.'),
          ctaLabel: t('باز کردن مدیریت امانی‌ها و پالت', 'Open Pallets & Containers', 'Emanetleri Aç'),
          ctaAction: "openContainersModal()"
        },
        {
          id: 'customize',
          pill: t('۱۰. تم‌ها، قلم و زوم', '10. Themes, Font & Zoom', '10. Temalar, Yazı & Zum'),
          title: t('فصل ۱۰: شخصی‌سازی ۱۵ تم شیشه‌ای، اندازه قلم، زوم صفحه و زوم ۴۰۰٪ عکس', 'Chapter 10: 15 Liquid Glass Themes, Font Scale, Page & 400% Photo Zoom', 'Bölüm 10: 15 Cam Tema, Yazı Boyutu, Sayfa ve %400 Fotoğraf Zumu'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="162" height="52" rx="10" fill="var(--accent-bg)" stroke="var(--accent)"/>
            <text x="95" y="34" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="800">${t('🎨 ۱۵ تم شیشه‌ای', '🎨 15 Glass Themes', '🎨 15 Cam Tema')}</text>
            <text x="95" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.3" font-weight="700">${t('دارک • دارک سافت • روشن', 'Dark • Soft Dark • Light', 'Koyu • Yumuşak • Açık')}</text>
            <rect x="184" y="14" width="162" height="52" rx="10" fill="var(--in-bg)" stroke="var(--in)"/>
            <text x="265" y="34" text-anchor="middle" fill="var(--in)" font-size="9.8" font-weight="800">${t('Aa اندازه قلم ۷۵٪–۱۳۰٪', 'Aa Font Scale 75%–130%', 'Aa Yazı Ölçeği %75–%130')}</text>
            <text x="265" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.3" font-weight="700">${t('۵ حالت آماده + اسلایدر زنده', '5 Presets + Live Slider', '5 Hazır Ayar + Kaydırıcı')}</text>
            <rect x="14" y="74" width="332" height="44" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>
            <text x="180" y="93" text-anchor="middle" fill="var(--text)" font-size="9.3" font-weight="800">${t('🔍 زوم کل صفحه (۷۰٪–۱۳۰٪) + زوم دو انگشتی (Pinch Zoom) + زوم ۴۰۰٪ تصاویر', '🔍 Full Page Zoom (70%–130%) + Pinch Zoom + 400% Interactive Image Zoom', '🔍 Sayfa Yakınlaştırma (%70–%130) + İki Parmak Zum + %400 Görsel Zumu')}</text>
            <text x="180" y="109" text-anchor="middle" fill="var(--accent)" font-size="8.5" font-weight="700">${t('هماهنگی خودکار رنگ لوگوی هدر با تم انتخابی شما', 'Header logo auto-tints to match your active Liquid Glass theme', 'Üst logo seçtiğiniz temaya göre otomatik renklenir')}</text>
          </svg>`,
          steps: [
            [t('انتخاب از بین ۱۵ تم Liquid Glass:', 'Choose from 15 Liquid Glass Themes:', '15 Liquid Glass Temadan Seçin:'),
             t('از آیکون پالت رنگ در کپسول اول هدر، بین تم‌های دارک، دارک سافت (ملایم برای چشم) و روشن جابه‌جا شوید؛ رنگ لوگوی هدر نیز خودکار هماهنگ می‌شود.', 'Tap the palette icon in the top header pill to switch between Dark, Soft Dark, and Light glass themes with theme-synced logo colors.', 'Üst kapsüldeki palet simgesinden Koyu, Yumuşak Koyu ve Açık temalar arasında geçiş yapın.')],
            [t('تنظیم اندازه قلم و مقیاس نمایش (۷۵٪ تا ۱۳۰٪):', 'Font Size & UI Scale (75%–130%):', 'Yazı Boyutu ve Arayüz Ölçeği (%75–%130):'),
             t('در پنجره تم یا تنظیمات ← تم و ظاهر، اندازه فونت و دکمه‌ها را با ۵ حالت آماده یا اسلایدر زنده دقیقاً مطابق رزولوشن گوشی خود تنظیم کنید.', 'In the Theme modal or Settings → Theme & Look, fine-tune text and button proportions with 5 presets or the live slider.', 'Tema penceresinde veya Ayarlar → Tema bölümünde yazı ve buton boyutunu 5 hazır ayarla ölçekleyin.')],
            [t('زوم کل صفحه و زوم لمسی دو انگشتی:', 'Page Zoom & Two-Finger Pinch Zoom:', 'Sayfa Yakınlaştırma ve İki Parmak Zum:'),
             t('می‌توانید کل قالب برنامه را از ۷۰٪ تا ۱۳۰٪ کوچک یا بزرگ کنید یا با دو انگشت روی صفحه زوم بزنید.', 'Scale the entire app layout from 70% to 130% or pinch-to-zoom directly on any screen.', 'Tüm uygulama arayüzünü %70 ile %130 arasında ölçekleyin veya iki parmakla yakınlaştırın.')],
            [t('زوم ۴۰۰٪ روی تمام عکس‌ها و کارت‌های گزارش:', '400% Zoom on All Photos & Report Cards:', 'Tüm Fotoğraf ve Raporlarda %400 Zum:'),
             t('روی هر عکس بار، باسکول یا کارت PNG گزارش بزنید تا نمایشگر بزرگ باز شود و تا ۴۰۰٪ بزرگ‌نمایی کنید.', 'Tap any cargo photo, weighbridge slip, or PNG report preview to inspect details up to 400% zoom.', 'Herhangi bir yük fotoğrafına veya PNG rapor önizlemesine dokunup %400 yakınlaştırın.')]
          ],
          tip: t('تم‌های «دارک سافت» برای کار طولانی در نور کم انبار بدون خستگی چشم طراحی شده‌اند.', 'Try the "Dark Soft" themes for comfortable, low-glare reading during early-morning warehouse shifts.', 'Sabah erken depo vardiyalarında göz yorgunluğunu önlemek için "Dark Soft" temalarını deneyin.'),
          ctaLabel: t('باز کردن انتخاب تم و زوم', 'Open Themes & Zoom', 'Tema ve Zumu Aç'),
          ctaAction: "openThemeModal()"
        },
        {
          id: 'global_cloud',
          pill: t('۱۱. سه‌زبانه و همگام‌سازی ابری', '11. Trilingual & Cloud Sync', '11. 3 Dil & Bulut Senkron'),
          title: t('فصل ۱۱: سه‌زبانه جهانی (FA/EN/TR)، تقویم شمسی/میلادی و فضای ابری Supabase', 'Chapter 11: Trilingual Localization (FA/EN/TR), Calendars & Supabase Cloud', 'Bölüm 11: 3 Dilli Sistem (FA/EN/TR), Takvimler ve Supabase Bulut'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="162" height="52" rx="10" fill="var(--accent-bg)" stroke="var(--accent)"/>
            <text x="95" y="34" text-anchor="middle" fill="var(--accent)" font-size="9.8" font-weight="800">${t('🌐 فارسی • English • Türkçe', '🌐 Persian • English • Turkish', '🌐 Farsça • İngilizce • Türkçe')}</text>
            <text x="95" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.3" font-weight="700">${t('شمسی/میلادی • تومان/دلار/لیر/یورو', 'Jalali/Gregorian • IRR/USD/TRY/EUR', 'Miladi/Hicri • ₺/$/€/IRR')}</text>
            <rect x="184" y="14" width="162" height="52" rx="10" fill="var(--in-bg)" stroke="var(--in)"/>
            <text x="265" y="34" text-anchor="middle" fill="var(--in)" font-size="9.8" font-weight="800">${t('☁️ همگام‌سازی ابری خودکار', '☁️ Auto Cloud Sync', '☁️ Otomatik Bulut Senkron')}</text>
            <text x="265" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.3" font-weight="700">${t('Supabase Push/Pull + نقش‌ها', 'Supabase Push/Pull + Roles', 'Supabase + Ekip Rolleri')}</text>
            <rect x="14" y="74" width="332" height="44" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>
            <text x="180" y="93" text-anchor="middle" fill="var(--text)" font-size="9.2" font-weight="800">${t('بومی‌سازی هوشمند برای ایران، آمریکا/جهانی و ترکیه (پلاک، بانک و واحد کارتن)', 'Smart Regional Presets for Iran, US/Global & Turkey (Plates, Banks & Case Units)', 'İran, ABD ve Türkiye İçin Akıllı Bölge Uyumu (Plaka, Banka ve Koli Birimi)')}</text>
            <text x="180" y="109" text-anchor="middle" fill="var(--accent)" font-size="8.5" font-weight="700">${t('کارکرد ۱۰۰٪ آفلاین حتی هنگام قطع کامل اینترنت + همگام‌سازی پس از اتصال', 'Works 100% offline during network drops + syncs automatically when back online', 'İnternet kesilse bile %100 çevrimdışı çalışır, bağlanınca otomatik eşitler')}</text>
          </svg>`,
          steps: [
            [t('تغییر آنی زبان (فارسی / English / Türkçe):', 'Instant Language Switch (FA / EN / TR):', 'Anlık Dil Değişimi (FA / EN / TR):'),
             t('از دکمه زبان در کپسول اول هدر، بین فارسی، انگلیسی و ترکی جابه‌جا شوید؛ جهت چیدمان، فونت، تقویم و تمام گزارش‌های PNG هماهنگ می‌شوند.', 'Switch between Persian, English & Turkish from the top header pill; layout direction, typography, calendar & PNG reports adapt instantly.', 'Üst kapsüldeki dil butonundan Farsça, İngilizce ve Türkçe arasında anında geçiş yapın.')],
            [t('تنظیم کشور، واحد کارتن و ارز:', 'Country, Carton Unit & Currency:', 'Ülke, Koli Birimi ve Para Birimi:'),
             t('در تنظیمات ← پروفایل کسب‌وکار می‌توانید کشور (ایران، آمریکا/جهانی یا ترکیه)، واحد کارتن (۱۸۰ یا ۳۶۰ عددی) و ارز (تومان، دلار، لیر یا یورو) را انتخاب کنید.', 'In Settings → Business Profile, configure country (IR, US/Global, or TR), carton size (180 or 360 eggs) & currency (IRR/USD/TRY/EUR).', 'Ayarlar → İşletme Profili bölümünden ülke, koli birimi (180 veya 360) ve para birimini seçin.')],
            [t('همگام‌سازی ابری Supabase (Push / Pull):', 'Supabase Cloud Sync (Push / Pull):', 'Supabase Bulut Senkronizasyonu:'),
             t('در تنظیمات ← همگام‌سازی ابری، با یک لمس داده‌ها را ارسال یا دریافت کنید یا گزینه «همگام‌سازی خودکار» را برای کار تیمی هم‌زمان روشن بگذارید.', 'In Settings → Cloud Sync, push/pull data in one tap or enable Background Auto-Sync for seamless multi-device teamwork.', 'Ayarlar → Bulut Senkronizasyonu bölümünden tek dokunuşla veri gönderin/alın veya otomatik eşitlemeyi açın.')],
            [t('نقش‌های تیمی و پنل تأیید کاربران:', 'Team Roles & Admin Approval Panel:', 'Ekip Rolleri ve Yönetici Onay Paneli:'),
             t('مدیر کل می‌تواند سطح دسترسی انباردار و حسابدار را تعیین کرده و کاربران جدید را از پنل مدیریت تأیید کند.', 'Owners can assign Operator or Accountant permissions and approve new team members right from the Admin panel.', 'Yönetici, operatör ve muhasebe rollerini atayabilir ve yeni kullanıcıları onaylayabilir.')]
          ],
          tip: t('تغییر زبان بین فارسی، انگلیسی و ترکی هیچ تغییری در تاریخ‌های ذخیره‌شده نمی‌دهد و تمام مرتب‌سازی‌ها و فیلترها بدون خطا کار می‌کنند.', 'Switching between Persian, English & Turkish preserves normalized timestamps so sorting, filters & FIFO never break.', 'Dil değiştirmek kayıtlı tarihleri bozmaz; tüm sıralama, filtre ve FIFO hesaplamaları hatasız çalışır.'),
          ctaLabel: t('تنظیمات زبان و فضای ابری', 'Open Cloud & Auth Settings', 'Bulut ve Hesap Ayarlarını Aç'),
          ctaAction: "switchTab('settings'); toggleSettingsAcc('set-acc-auth');"
        },
        {
          id: 'backup_team',
          pill: t('۱۲. بکاپ و سلامت حافظه', '12. Backup & Storage Health', '12. Yedek & Depolama Sağlığı'),
          title: t('فصل ۱۲: پشتیبان‌گیری JSON، سلامت حافظه، بایگانی عکس‌ها و نصب PWA', 'Chapter 12: JSON Backup, Storage Health, Photo Archiver & PWA Install', 'Bölüm 12: JSON Yedekleme, Depolama Sağlığı, Fotoğraf Arşivi ve PWA'),
          svg: `<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="352" height="124" rx="14" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.2"/>
            <rect x="14" y="14" width="162" height="52" rx="10" fill="var(--in-bg)" stroke="var(--in)"/>
            <text x="95" y="34" text-anchor="middle" fill="var(--in)" font-size="9.8" font-weight="800">${t('💾 بکاپ کامل JSON', '💾 Full JSON Backup', '💾 Tam JSON Yedek')}</text>
            <text x="95" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.3" font-weight="700">${t('دانلود + ارسال مستقیم فایل', 'Download + Direct File Share', 'İndir + Direkt Paylaş')}</text>
            <rect x="184" y="14" width="162" height="52" rx="10" fill="var(--waste-bg)" stroke="var(--waste)"/>
            <text x="265" y="34" text-anchor="middle" fill="var(--waste)" font-size="9.8" font-weight="800">${t('🧹 سلامت حافظه و بایگانی', '🧹 Storage & Photo Archive', '🧹 Depolama ve Arşiv')}</text>
            <text x="265" y="52" text-anchor="middle" fill="var(--text-muted)" font-size="8.3" font-weight="700">${t('حذف عکس قدیمی با حفظ آمار', 'Clean Old Photos, Keep Stats', 'Eski Fotoğrafı Sil, Veriyi Koru')}</text>
            <rect x="14" y="74" width="332" height="44" rx="10" fill="var(--surface)" stroke="var(--accent)"/>
            <text x="180" y="93" text-anchor="middle" fill="var(--accent)" font-size="9.3" font-weight="800">${t('📲 نصب روی صفحه اصلی گوشی (PWA Standalone) + قفل فوری برنامه', '📲 Install on Home Screen (Standalone PWA) + Instant App Lock', '📲 Ana Ekrana Ekle (Bağımsız PWA) + Anında Uygulama Kilidi')}</text>
            <text x="180" y="109" text-anchor="middle" fill="var(--text-muted)" font-size="8.5" font-weight="700">${t('بدون نیاز به فروشگاه اپ • اجرای تمام‌صفحه و فوق‌سریع روی اندروید، iOS و دسکتاپ', 'No app store needed • Full-screen native speed on Android, iOS & Desktop', 'Mağaza gerekmez • Android, iOS ve masaüstünde tam ekran ve süper hızlı')}</text>
          </svg>`,
          steps: [
            [t('پشتیبان‌گیری و ارسال فایل بکاپ JSON:', 'Export & Share JSON Backup:', 'JSON Yedek Alma ve Paylaşma:'),
             t('در تنظیمات ← پشتیبان‌گیری، روی «دانلود بکاپ» یا «ارسال فایل بکاپ» بزنید تا کل اطلاعات، انبارها، طرف‌حساب‌ها و عکس‌ها در یک فایل امن ذخیره شود.', 'In Settings → Backup, tap "Download Backup" or "Share Backup File" to save all records, warehouses, contacts & photos in one safe file.', 'Ayarlar → Yedekleme bölümünden "Yedek İndir" veya "Dosya Paylaş" ile tüm verilerinizi güvenle saklayın.')],
            [t('نمایشگر سلامت حافظه و بایگانی عکس‌های قدیمی:', 'Storage Health & Old Photo Archiver:', 'Depolama Sağlığı ve Eski Fotoğraf Arşivi:'),
             t('حجم مصرفی حافظه گوشی را ببینید و با یک لمس عکس‌های قدیمی‌تر از ۳ ماه را پاک‌سازی کنید؛ تمام اعداد، وزن‌ها و حساب‌های مالی ۱۰۰٪ دست‌نخورده می‌مانند.', 'Monitor device storage MB and safely purge photos older than 3 months in one tap—keeping 100% of your numbers, weights & balances intact.', 'Cihaz depolama alanını görün ve 3 aydan eski fotoğrafları silin; tüm rakamlar ve bakiyeler %100 korunur.')],
            [t('نصب اپلیکیشن روی صفحه اصلی گوشی (PWA):', 'Install App on Home Screen (PWA):', 'Uygulamayı Ana Ekrana Kurun (PWA):'),
             t('در مرورگر کروم یا سافاری گزینه «Add to Home Screen / نصب اپلیکیشن» را بزنید تا CoopStock مانند یک اپ بومی مستقل روی گوشی اجرا شود.', 'Tap "Add to Home Screen / Install App" in Chrome or Safari to run CoopStock as a standalone native app.', 'Chrome veya Safari’de "Ana Ekrana Ekle / Uygulamayı Yükle"ye dokunarak CoopStock’u bağımsız uygulama gibi kullanın.')],
            [t('قفل فوری برنامه و رمز عبور:', 'Instant App Lock & Passcode:', 'Anında Uygulama Kilidi ve Şifre:'),
             t('از آیکون قفل در کپسول اول هدر هر زمان خواستید برنامه را فوراً قفل کنید تا اطلاعات مالی و انبار از دید افراد متفرقه محافظت شود.', 'Tap the lock icon in the top header pill anytime to lock the app immediately and protect your financial & warehouse records.', 'Üst kapsüldeki kilit simgesine dokunarak uygulamayı anında kilitleyin ve finansal verilerinizi koruyun.')]
          ],
          tip: t('هر هفته یک فایل بکاپ JSON در تلگرام (Saved Messages) یا واتساپ برای خودتان ارسال کنید تا حتی در صورت تعویض گوشی، کل سوابق انبار در ۱۰ ثانیه بازیابی شود.', 'Send a JSON backup file to your own Saved Messages once a week so you can restore your entire warehouse on a new phone in 10 seconds.', 'Haftada bir kez kendinize JSON yedek dosyası gönderin; yeni telefona geçseniz bile tüm veriler 10 saniyede geri yüklenir.'),
          ctaLabel: t('رفتن به پشتیبان‌گیری و سلامت حافظه', 'Open Backup & Storage Health', 'Yedekleme ve Depolamayı Aç'),
          ctaAction: "switchTab('settings'); toggleSettingsAcc('set-acc-backup');"
        }
      ];
    }

    function selectGuideChapter(idx) {
      const chapters = getGuideChapters();
      _activeGuideChapter = Math.max(0, Math.min(chapters.length - 1, Number(idx) || 0));
      renderUserGuide();
    }

    function guideJumpTo(tab) {
      switchTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderUserGuide() {
      const root = document.getElementById('user-guide-root');
      const pillEl = document.getElementById('set-pill-guide');
      if (pillEl) pillEl.textContent = t('۱۲ فصل مصور', '12 Visual Chapters', '12 Görsel Bölüm');
      if (!root) return;
      const chapters = getGuideChapters();
      if (_activeGuideChapter >= chapters.length) _activeGuideChapter = 0;
      const ch = chapters[_activeGuideChapter];
      const hasPrev = _activeGuideChapter > 0;
      const hasNext = _activeGuideChapter < chapters.length - 1;

      root.innerHTML = `
        <div class="guide-nav-pills">
          ${chapters.map((c, i) => `
            <button type="button" class="guide-pill ${i === _activeGuideChapter ? 'active' : ''}" onclick="selectGuideChapter(${i})">
              <span>${escapeHtml(c.pill)}</span>
            </button>`).join('')}
        </div>
        <div class="guide-chapter-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:0.8125rem;color:var(--text);">${escapeHtml(ch.title)}</strong>
            <span class="ver-pill mono">${fmtNum(_activeGuideChapter + 1)} / ${fmtNum(chapters.length)}</span>
          </div>
          <div class="guide-svg-box">${ch.svg}</div>
          <ol class="guide-steps">
            ${ch.steps.map((st, idx) => `
              <li class="guide-step-item">
                <span class="guide-step-num mono">${fmtNum(idx + 1)}</span>
                <div><strong>${escapeHtml(st[0])}</strong> ${escapeHtml(st[1])}</div>
              </li>`).join('')}
          </ol>
          <div class="guide-tip-box">
            <span class="guide-tip-badge">${t('نکته طلایی', 'Pro Tip', 'İpucu')}</span>
            <span>${escapeHtml(ch.tip)}</span>
          </div>
          <button type="button" class="btn btn-sm btn-primary btn-full" onclick="${ch.ctaAction}">${escapeHtml(ch.ctaLabel)}</button>
          <div class="guide-footer-nav">
            <button type="button" class="btn btn-xs btn-secondary" ${hasPrev ? '' : 'disabled style="opacity:0.45;"'} onclick="selectGuideChapter(${_activeGuideChapter - 1})">${t('فصل قبلی', 'Prev Chapter', 'Önceki')}</button>
            <span class="mono" style="display:flex;align-items:center;justify-content:center;font-size:0.7rem;color:var(--text-muted);font-weight:800;">${fmtNum(_activeGuideChapter + 1)} / ${fmtNum(chapters.length)}</span>
            <button type="button" class="btn btn-xs btn-secondary" ${hasNext ? '' : 'disabled style="opacity:0.45;"'} onclick="selectGuideChapter(${_activeGuideChapter + 1})">${t('فصل بعدی', 'Next Chapter', 'Sonraki')}</button>
          </div>
        </div>`;
    }

    function toggleSettingsAcc(id) {
      const el = document.getElementById(id);
      if (!el) return;
      const wasOpen = el.classList.contains('open');
      document.querySelectorAll('#tab-settings .set-acc.open').forEach(x => x.classList.remove('open'));
      if (!wasOpen) el.classList.add('open');
    }
    function updateSettingsAccPills() {
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const pBiz = document.getElementById('set-pill-biz');
      if (pBiz) pBiz.textContent = bp.name ? bp.name : 'تکمیل نشده';
      const pWh = document.getElementById('set-pill-wh');
      if (pWh) pWh.textContent = fmtNum((state.warehouses || []).length) + ' انبار';
      const allThemes = [...THEMES_DARK, ...THEMES_LIGHT];
      const th = allThemes.find(t => t.id === state.settings.theme) || THEMES_DARK[0];
      const pTh = document.getElementById('set-pill-theme');
      if (pTh) pTh.innerHTML = `<span class="theme-dot" style="width:10px;height:10px;background:${th.color};"></span><span>${th.name}</span>`;
      const pAuth = document.getElementById('set-pill-auth');
      const cfg = getCloudCfg();
      if (pAuth) pAuth.textContent = cfg.enabled ? (isCloudAdmin() ? 'ابری (مدیر)' : 'ابری فعال') : (state.settings.authEnabled ? 'قفل محلی' : 'غیرفعال');
    }



    /* =========================================================================
       ۱۸. موتور جامع دوزبانه (فارسی / انگلیسی آمریکایی — فاز ۱، نسخه ۸.۱۰.۱۰)
       ========================================================================= */
    const CoopI18n = (() => {
      const EXACT = {
        '🌐 صفحه معرفی و خرید اشتراک': '🌐 Product Overview & Pricing',
        '🚀 اجرای دمو': '🚀 Launch Live Demo',
        'سرور ابری و همگام‌سازی (Supabase)': 'Cloud Server & Sync (Supabase)',
        'مرکز فرماندهی': 'Command Center',
        'مرکز فرماندهی سوپرادمین': 'SuperAdmin Command Center',
        'مرکز فرماندهی و داشبورد آماری مدیریت کل': 'SuperAdmin Command Center & Analytics',
        'مدیریت کل': 'SuperAdmin',
        'نمای جامع کاربران، بازدیدها، درآمد تتر و کنترل کامل سیستم': 'Comprehensive overview of users, visits, USDT revenue & system control',
        'بروزرسانی لحظه‌ای': 'Live Refresh',
        'کد SQL دیتابیس': 'Database SQL Code',
        'بازگشت به انبار': 'Back to Warehouse',
        'کل بازدیدها': 'Total Visits',
        'کاربران ثبت‌نامی': 'Registered Users',
        'درآمد تتر (USDT)': 'USDT Revenue',
        'دستگاه‌های متصل': 'Connected Devices',
        'سرور ابری و همگام‌سازی (Supabase)': 'Cloud Server & Sync (Supabase)',
        'راهنما و کد SQL': 'Guide & SQL Code',
        'سرور ابری (Supabase)': 'Cloud Server (Supabase)',
        'آدرس پروژه (Project URL)': 'Project URL',
        'کلید عمومی (Anon Public Key)': 'Anon Public Key',
        'ذخیره و اتصال سرور': 'Save & Connect Server',
        'بروزرسانی لیست کاربران': 'Refresh Users List',
        'همگام‌سازی ابری': 'Cloud Sync',
        'انجام نشده': 'Not synced yet',
        'ارسال به ابر (Push)': 'Push to Cloud',
        'دریافت از ابر (Pull)': 'Pull from Cloud',
        'همگام‌سازی خودکار': 'Auto Cloud Sync',
        'آماده': 'Ready',
        'تاریخچه تغییرات': 'Audit Log',
        'کاربران و دستگاه‌ها': 'Users & Devices',
        'کیف پول و تعرفه': 'Wallet & Pricing',
        'کیف پول و تعرفه‌ها': 'Wallet & Pricing',
        'کل ثبت‌نامی‌ها': 'Total Registered',
        'فعال (تأییدشده)': 'Active (Approved)',
        'غیرفعال / منتظر': 'Inactive / Pending',
        'همه': 'All',
        'منتظر / غیرفعال': 'Pending / Inactive',
        'فعال‌ها': 'Active',
        'جستجوی کاربر...': 'Search user...',
        'دستگاه‌های متصل و قفل سخت‌افزاری': 'Connected Devices & Hardware Lock',
        'دستگاه‌های متصل و مجوزهای سخت‌افزاری': 'Connected Devices & Hardware Licenses',
        'آدرس فعال فعلی (TRC20)': 'Current Active Address (TRC20)',
        'آماده بررسی': 'Ready to Verify',
        'آدرس کیف پول دریافت تتر (USDT - TRC20)': 'USDT Receiver Wallet Address (TRC20)',
        'کپی': 'Copy',
        'آدرس TRC20 معتبر معمولاً با حرف T شروع شده و ۳۴ کاراکتر است.': 'A valid TRC20 address starts with T and is 34 characters long.',
        'تعرفه ماهانه (USDT)': 'Monthly Price (USDT)',
        'تعرفه سالانه (USDT)': 'Yearly Price (USDT)',
        'ذخیره کیف پول و تعرفه‌ها در سرور': 'Save Wallet & Pricing to Server',
        'تاریخچه تغییر آدرس کیف پول': 'Wallet Address Change History',
        'روند ۷ روزه بازدیدها و ثبت‌نام کاربران': '7-Day Visits & User Sign-ups Trend',
        'نمودار روندی': 'Trend Chart',
        'نسبت کاربران Pro به رایگان و در انتظار': 'Pro vs. Free & Pending Users Ratio',
        'تفکیک پلن‌ها': 'Plan Breakdown',
        'تحلیل درآمد اشتراک‌های تتر (TRC20)': 'USDT (TRC20) Subscription Revenue',
        'مالی و اشتراک': 'Finance & Plans',
        'پلتفرم‌ها و دستگاه‌های بازدیدکنندگان': 'Visitor Platforms & Devices',
        'گزارش تحلیلی و مدیریتی هوشمند': 'Smart Executive Analytics Report',
        'منتظر تأیید': 'Pending Approval',
        'جستجوی نام، ایمیل یا شماره موبایل کاربر...': 'Search user name, email, or phone...',
        'ایمیل یا نام کاربری': 'Email or Username',
        'رمز عبور': 'Password',
        'مرا به خاطر بسپار': 'Remember me',
        'ورود': 'Sign In',
        'ثبت‌نام': 'Sign Up',
        'نام و نام خانوادگی': 'Full Name',
        'شماره موبایل': 'Mobile Number',
        'ایمیل': 'Email',
        'رمز عبور (حداقل ۶ رقم)': 'Password (min 6 chars)',
        'اجاره و هزینه‌های ثابت': 'Rent & Fixed Costs',
        'ثبت هزینه': 'Add Expense',
        'ثبت اجاره / هزینه ثابت': 'Record Rent / Fixed Cost',
        'حواله اجاره انبار': 'Warehouse Rent Payout',
        'سرویس‌ها و بارهای کارگران': 'Crew Trips & Loads',
        'گزارش لیست سرویس‌های کارگران': 'Crew Trips List Report',
        'CoopStock — نسخه ۸.۱۰.۱۰': 'CoopStock — v8.10.10',
        'CoopStock — مدیریت هوشمند انبار تخم‌مرغ (نسخه ۸.۱۰.۱۰)': 'CoopStock — Smart Egg Warehouse & Finance (v8.10.10)',
        'نسخه ۸.۱۰.۱۰': 'v8.10.10',
        '۸.۱۰.۱۰': '8.10.10',
        'تشخیص خودکار (IP / موقعیت)': 'Auto-Detect (IP / Location)',
        '🌐 تشخیص خودکار (IP / موقعیت)': 'Auto-Detect (IP / Location)',
        'تشخیص خودکار کشور، زبان و تم روز/شب': 'Auto-Detect Country, Language & Day/Night Theme',
        'خودکار (IP + موقعیت)': 'Auto (IP + Location)',
        'در حال تشخیص موقعیت و ساعت محلی...': 'Detecting local location & time...',
        'تنظیم خودکار زبان، واحدها و تم روز/شب': 'Auto-set language, units & day/night theme',
        'تشخیص مجدد خودکار': 'Re-detect Location & Time',
        'تفاوت: ۰ کارتن': 'Difference: 0 cartons',
        'معادل کل: ۰ کارتن': 'Total Equivalent: 0 cartons',
        'نرخ: ۰٪': 'Rate: 0%',
        'ویرایش راننده': 'Edit Driver',
        '۱ انبار': '1 warehouse',
        '۰ امانی': '0 pallets',
        '۰ سرویس': '0 trips',
        '۰ انتخاب': '0 selected',
        '۰ پارت انتخاب شده': '0 batches selected',
        'حجم عکس‌ها: ۰ MB': 'Photos Size: 0 MB',
        'اتصال به بار': 'Link to Batch',
        'انتخاب پارت': 'Select Batch',
        'تأیید و اعمال پارت‌ها': 'Confirm & Apply Batches',
        'حذف همه پارت‌ها': 'Clear All Batches',
        'تک یا چند پارت ورودی': 'Single or Multiple Inbound Batches',
        'راهنمای اتصال به بار': 'Batch Linking Guide',
        'راهنمای اتصال به بار ورودی': 'Inbound Batch Linking Guide',
        'بستن راهنما': 'Close Guide',
        'مبلغ ودیعه / Deposit': 'Deposit Amount',
        'نرخ ارز (تومان) • کریپتو ($)': 'FX Rates • Crypto ($)',
        'وضعیت اتصال شبکه': 'Network Connection Status',
        'پترن پس‌زمینه برنامه': 'App Background Pattern',
        'لیست کارکرد کارگران (۰ سرویس)': 'Crew Work Log (0 loads)',
        'سطل زباله (': 'Trash (',
        'ایران': 'Iran',
        'مقادیر': 'Values',
        'گزینه': 'option',
        '۹۸ قابلیت': '98 Features',
        '۱۴۰۵': '2026',
        '۱۲': '12',
        '۶۶': '66',
        '۳۴۵': '345',
        '۱۰۰٪': '100%',
        '۲۲:۰۰': '22:00',
        '۲۴:۰۰': '24:00',
        '۱.': '1.',
        '۲.': '2.',
        '۳.': '3.',
        '۴.': '4.',
        '۰': '0',
        '۱': '1',
        '• امکان انتخاب': '• Ability to select',
        '• جمع کارتن، میانگین وزن و عکس‌های بار/باسکول به‌صورت خودکار پر می‌شوند و موجودی هر پارت دقیق کسر می‌گردد.': '• Total cartons, average weight, and cargo/scale photos auto-fill, and each batch stock is deducted accurately.',
        '(مثلاً تجمیع چند نیسان در یک خاور) وجود دارد.': '(e.g., consolidating multiple pickups into one truck) is supported.',
        'مثلاً: رانندگان مرغک — کرایه ۷ میلیون...': 'e.g., Drivers Payout — Freight Summary...',
        'پیش‌نمایش گزارش انتخابی': 'Selected Report Preview',
        'نسخه جدید CoopStock دریافت شد؛ صفحه را رفرش کنید': 'New CoopStock update available; please refresh',
        'حالت آفلاین (ذخیره روی گوشی فعال است)': 'Offline Mode (Local device storage active)',
        'آنلاین • اتصال اینترنت برقرار است': 'Online • Internet connection active',
        'حالت آفلاین فعال شد — تمام ثبت‌ها روی گوشی ذخیره می‌شوند': 'Offline mode active — all entries saved locally',
        'اتصال اینترنت برقرار شد': 'Internet connection restored',
        'وضعیت: آفلاین — تمام داده‌ها روی گوشی ذخیره می‌شوند': 'Status: Offline — all data is saved locally on device',
        'وضعیت: آنلاین — ارتباط با سرور و نرخ ارز آماده است': 'Status: Online — server & FX rates ready',
        'حالت انتخاب چندتایی فعال شد؛ موارد دلخواه را تیک بزنید': 'Multi-select mode active; check items to report',
        'ابتدا حداقل یک مورد را تیک بزنید': 'Please select at least one item first',
        'تصویر گزارش انتخابی ذخیره شد': 'Selected report image saved',
        'متن گزارش انتخابی کپی شد': 'Selected report text copied',
        // Brand & Header
        'CoopStock — نسخه ۸.۱۰.۱۰': 'CoopStock — v8.10.10',
        'نمای گرافیکی ظرفیت و سلامت بار': 'Capacity & Freshness Visual Gauges',
        'سطح انیمیشن و جلوه‌های بصری': 'Animation & Visual Motion Level',
        'استاندارد': 'Standard',
        'ملایم': 'Gentle',
        'خاموش': 'Off',
        'کامل و روان': 'Full & Fluid',
        'سبک و سریع': 'Light & Fast',
        'بدون انیمیشن': 'No Motion',
        'زنده': 'Live',
        'اشغال ظرفیت انبار': 'Warehouse Capacity',
        'تراز حجم انبار': 'Stock Volume Index',
        'شاخص تازگی (FIFO)': 'FIFO Freshness',
        'بدون بار مانده': 'No aged stock',
        'CoopStock — مدیریت هوشمند انبار تخم‌مرغ (نسخه ۸.۱۰.۱۰)': 'CoopStock — Smart Egg Warehouse & Finance (v8.10.10)',
        'مدیریت هوشمند انبار تخم‌مرغ، مالی و رانندگان': 'Smart Egg Warehouse, Finance & Driver Management',
        'ساخته‌شده توسط': 'Created by',
        'نسخه ۸.۱۰.۱۰': 'v8.10.10',
        '۸.۱۰.۱۰': '8.10.10',
        'آفلاین': 'Offline',
        'امروز: --': 'Today: --',
        'انبار فعال': 'Active Warehouse',
        'انبار مرکزی': 'Main Warehouse',
        'پروفایل انبار': 'Warehouse Profile',
        'کارتن': 'Cartons',
        'منوی اصلی': 'Main Menu',
        'تغییر انبار فعال': 'Switch Active Warehouse',
        'موجودی فعلی انبار': 'Current Warehouse Stock',
        'جستجوی سراسری در کل اپلیکیشن': 'Global Search Across App',
        'جستجوی سراسری': 'Global Search',
        'تغییر تم رنگی': 'Change Theme',
        'انتخاب تم رنگی': 'Choose Theme',
        'قفل فوری برنامه': 'Lock App Now',
        'بستن جستجو': 'Close Search',
        'ارسال آدرس و لوکیشن انبار برای راننده': 'Share Warehouse Address & Location',
        'پروفایل و لوکیشن انبار': 'Warehouse Profile & Location',

        // Navigation
        'داشبورد': 'Dashboard',
        'ثبت': 'Record',
        'ثبت عملیات': 'New Entry',
        'تاریخچه': 'History',
        'گزارش': 'Reports',
        'گزارش‌ها و CRM': 'Reports & CRM',
        'تنظیمات': 'Settings',

        // Auth Gate
        'ورود یا ثبت‌نام برای دسترسی به پنل انبارداری': 'Sign in or sign up to access your warehouse panel',
        'ورود به حساب': 'Sign In',
        'ثبت‌نام کاربر جدید': 'Create Account',
        'ایمیل یا نام کاربری': 'Email or Username',
        'رمز عبور': 'Password',
        'ماندن در حساب (فعال در حالت آفلاین)': 'Stay signed in (works offline)',
        'ورود به اپلیکیشن': 'Sign In to App',
        'نام و نام خانوادگی': 'Full Name',
        'شماره موبایل': 'Phone Number',
        'ایمیل (نام کاربری ورود)': 'Email (Login Username)',
        'رمز عبور (حداقل ۶ کاراکتر)': 'Password (min 6 chars)',
        'ثبت‌نام و ارسال درخواست تأیید': 'Sign Up & Request Approval',

        // Dashboard
        'مدتی است فایل پشتیبان نگرفته‌اید.': "It's been a while since your last backup.",
        'ارسال بکاپ': 'Share Backup',
        'دانلود': 'Download',
        'بعداً': 'Later',
        'نرخ ارز (تومان)': 'FX Rates (USD / EUR / TRY)',
        'در حال دریافت...': 'Updating...',
        'بروزرسانی نرخ ارز': 'Refresh Rates',
        'ثبت دستی نرخ ارز': 'Set Rates Manually',
        'دلار': 'USD',
        'یورو': 'EUR',
        'لیر ترکیه': 'TRY',
        'وضعیت لحظه‌ای انبار': 'Live Warehouse Stock',
        'انبارگردانی': 'Stocktake',
        'تطبیق موجودی واقعی انبار': 'Reconcile Physical Stock',
        'کلی': 'Summary',
        'تفکیک نوع': 'By Type',
        'ورود بار': 'Stock In',
        'خروج بار': 'Stock Out',
        'ضایعات': 'Breakage',
        'جابه‌جایی داخلی انبار (هزینه کارگر)': 'Internal Move (Labor Cost)',
        'جابه‌جایی داخلی': 'Internal Move',
        'انتقال بار بین انبارها (حواله انتقالی)': 'Warehouse Transfer',
        'گزارش پایان روز': 'End-of-Day Report',
        'گزارش پایان روز (کارفرما)': 'End-of-Day Report (Owner)',
        'ارسال برای کارفرما': 'Share with Owner',
        'گزارش کارگران': 'Crew Report',
        'گزارش و صورت‌حساب کارگران': 'Crew Statement & Report',
        'کارکرد، مبالغ و مانده': 'Loads, Wages & Balance',
        'مقایسه لحظه‌ای انبارها': 'Live Warehouse Comparison',
        'نمای کل شرکت': 'All Warehouses',
        'همه انبارها (نمای کل شرکت)': 'All Warehouses (Company-Wide)',
        'تراز مالی واقعی (کارگر و رانندگان)': 'Live Financial Balance (Crew & Drivers)',
        'تراز مالی (کارگر / راننده)': 'Financial Balance (Crew / Drivers)',
        'تراز لحظه‌ای کل موجودی': 'Live Total Stock Balance',
        'پرونده رانندگان': 'Drivers CRM',
        'مانده کارگران': 'Crew Balance',
        'مانده رانندگان': 'Drivers Balance',
        'جمع بدهی کل': 'Total Payable',
        'ثبت واریزی / علی‌الحساب': 'Record Payment / Advance',
        'ثبت بدهی دستی / مانده قبلی': 'Add Manual Debt / Opening Balance',
        'آمار شکستگی و ضایعات': 'Breakage & Waste Stats',
        'ضایعات امروز': 'Waste Today',
        'ضایعات کل': 'Total Waste',
        'خسارت مالی': 'Financial Loss',
        'آخرین ثبت‌ها': 'Recent Entries',
        'مشاهده همه': 'View All',
        'ورودی امروز': 'In Today',
        'خروجی امروز': 'Out Today',
        'موجودی فعلی کل': 'Total Current Stock',
        'مقدار و نوع بار': 'Quantity & Type',
        'زمان ثبت': 'Entry Time',
        'وزن بار': 'Cargo Weight',
        'خودرو': 'Vehicle',
        'مقیاس جابه‌جایی': 'Move Scale',
        'شماره پلاک': 'License Plate',
        'مرغداری / مبدأ': 'Farm / Origin',
        'مسیر انتقال': 'Transfer Route',
        'علت و مسئولیت': 'Cause & Responsibility',
        'بار مرجع': 'Linked Load',
        'بارنامه': 'Bill of Lading',
        'مستندات ضایعات': 'Waste Photo',
        'حواله انتقالی': 'Transfer Slip',
        'ورود بار به انبار': 'Stock In',
        'خروج بار از انبار': 'Stock Out',
        'امضای تحویل‌دهنده (انبار)': 'Keeper Signature',
        'امضای تحویل‌گیرنده / راننده': 'Receiver / Driver Signature',
        'بنکداری / عمده‌فروشی': 'Wholesaler / Distributor',
        'مرغداری (تولیدکننده)': 'Poultry Farm (Producer)',
        'تراز مالی کارگران': 'Crew Financial Balance',
        'تراز کرایه ماشین‌ها': 'Drivers Freight Balance',
        'ت': '$',
        'مثلاً ۸ صبح تا ۲۴': 'e.g. 8 AM - 12 AM',
        'مثلاً ۵ صبح تا ۱۴': 'e.g. 5 AM - 2 PM',
        '۰۹۱۲...': '+1 (555)...',
        '۰۲۱...': '+1 (555)...',
        '۰۹۱۲۳۴۵۶۷۸۹': '+1 (555) 123-4567',
        'مثلاً ۱۵,۰۰۰,۰۰۰': 'e.g. 1,500',
        'مثلاً ۴۰,۰۰۰,۰۰۰': 'e.g. 4,000',
        'مثلاً ۵۰,۰۰۰,۰۰۰': 'e.g. 5,000',
        'مثلاً ۵۰,۰۰۰': 'e.g. 50,000',
        'مثلاً ۱۸۰': 'e.g. 180',
        'مثلاً ۴': 'e.g. 4',
        'مثلاً ۱۰۵,۰۰۰': 'e.g. 105,000',
        'مثلاً ۱۱۲,۰۰۰': 'e.g. 112,000',
        'مثلاً ۲,۹۵۰': 'e.g. 2,950',
        'مثلاً آقای صادقی': 'e.g. John Smith',
        'مثلاً ابوالفضل سیستانی': 'e.g. Mike Davis',
        'مثلاً شرکت پخش تخم‌مرغ اکسون': 'e.g. Golden Egg Co.',
        '۱۶ رقمی': 'Check / Ref #',
        'مثلاً 1234567890': 'e.g. 1234567890',
        'تطبیق انبارگردانی (اضافه)': 'Stocktake Adjustment (Surplus)',
        'تطبیق انبارگردانی (کسری)': 'Stocktake Adjustment (Shortage)',

        // Entry Form
        'ورود': 'In',
        'خروج': 'Out',
        'انتقال': 'Transfer',
        'جابه‌جایی': 'Move',
        'جابه‌جایی داخلی در انبار: بدون تغییر در موجودی انبار، فقط زحمت و هزینه کارگران (بر اساس تفکیک وانت، خاور یا کامیون) در حساب مالی و گزارش‌ها ثبت می‌شود.': 'Internal warehouse move: logs crew labor cost (by Pickup, Box Truck, or Semi Truck) into financial reports without changing inventory count.',
        'برای انتقال بار بین انبارها، حداقل ۲ انبار تعریف کنید.': 'Define at least 2 warehouses to transfer stock.',
        '+ افزودن انبار دوم': '+ Add 2nd Warehouse',
        'انبار مبدأ (ارسال‌کننده)': 'Source Warehouse',
        'انبار مقصد (دریافت‌کننده)': 'Destination Warehouse',
        'انبار ثبت عملیات': 'Target Warehouse',
        'تاریخ شمسی': 'Date',
        'ساعت': 'Time',
        'تعداد کارتن': 'Cartons Qty',
        'تعداد کارتن جابجاشده (اختیاری)': 'Moved Cartons (Optional)',
        'وزن هر کارتن (کیلوگرم)': 'Weight / Carton (kg)',
        'وزن هر کارتن (کیلو)': 'Weight / Carton (kg)',
        'مرتبط با یک بار': 'Linked to a Load',
        'ضایعات عمومی انبار': 'General Warehouse Waste',
        'انتخاب بار ورودی / خروجی مرتبط': 'Select Linked In/Out Load',
        'شانه (۳۰ تایی)': 'Trays (30 eggs)',
        'عدد تخم‌مرغ': 'Single Eggs',
        'خسارت مالی (تومان)': 'Financial Loss ($)',
        'علت ضایعات': 'Waste Cause',
        'مسئولیت خسارت': 'Responsibility',
        'حمل‌ونقل': 'Transport',
        'تخلیه/بارگیری': 'Loading/Unloading',
        'انبارداری': 'Storage',
        'کیفیت کارتن': 'Carton Quality',
        'سایر': 'Other',
        'راننده': 'Driver',
        'کارگر': 'Crew',
        'مرغداری': 'Farm',
        'انبار': 'Warehouse',
        'نامشخص': 'Unspecified',
        'کسر خودکار از موجودی انبار': 'Auto-deduct from warehouse stock',
        'قیمت فی هر کارتن (تومان — اختیاری جهت محاسبه سود و فاکتور)': 'Unit Price / Carton ($ — optional for P&L)',
        'قیمت فی هر کارتن (تومان — اختیاری)': 'Unit Price / Carton ($ — optional)',
        'مشخصات ماشین و نوع بار': 'Vehicle & Cargo Details',
        'نوع ماشین (محاسبه خودکار کارگر)': 'Vehicle Type (Auto Labor Rate)',
        'نوع ماشین': 'Vehicle Type',
        'انتخاب مدل:': 'Select Model:',
        'نوع بار': 'Egg Type',
        'نوع بار (نوع تخم‌مرغ)': 'Egg Type',
        'ساده': 'Standard',
        'پرینت': 'Printed',
        'رسمی': 'Branded',
        'دوزرده': 'Double-Yolk',
        'زرده طلایی': 'Golden Yolk',
        'بسته‌بندی': 'Packaged',
        'وانت': 'Pickup',
        'خاور': 'Box Truck',
        'کامیون': 'Semi Truck',
        'اطلاعات تکمیلی و مالی': 'Party & Financial Details',
        'نام راننده': 'Driver Name',
        '+ ثابت': '+ Save',
        'ثابت': 'Saved',
        'شماره تماس راننده': 'Driver Phone',
        'شماره پلاک (استاندارد ۴ بخشی ایران)': 'License Plate',
        'پلاک استاندارد ۴ بخشی ایران': 'License Plate',
        'پلاک ۴ بخشی ایران': 'License Plate',
        'پاک کردن پلاک': 'Clear Plate',
        'نام مرغداری': 'Poultry Farm',
        'فروشنده / واسطه': 'Seller / Broker',
        'نام خریدار': 'Buyer Name',
        '+ خریدار جدید': '+ New Buyer',
        'شماره حواله / برگه خروج (اختیاری)': 'Dispatch / Slip # (Optional)',
        'شماره حواله / برگه خروج': 'Dispatch / Slip #',
        'هزینه کارگر (تومان)': 'Labor Cost ($)',
        'هزینه کارگر': 'Labor Cost',
        'کرایه بار (تومان)': 'Freight Cost ($)',
        'کرایه بار': 'Freight Cost',
        'وضعیت: بدهکار': 'Status: Unpaid',
        'وضعیت: تسویه شده': 'Status: Paid',
        'پیمانکار / کارگر مسئول این بار': 'Assigned Crew / Contractor',
        'توضیحات': 'Notes',
        'تصاویر و مستندات': 'Photos & Documents',
        'عکس خود بار': 'Cargo Photo',
        'عکس بارنامه': 'Bill of Lading',
        'عکس مستندات ضایعات': 'Waste Evidence Photo',
        'عکس حواله انتقالی / بارنامه': 'Transfer Slip / BOL',
        'عکس باسکول': 'Weighbridge Ticket',
        'عکس برگه خروج': 'Dispatch Slip Photo',
        'خود بار': 'Cargo',
        'باسکول': 'Weighbridge',
        'برگه خروج': 'Dispatch Slip',
        'اختیاری': 'Optional',
        'دوربین': 'Camera',
        'گالری': 'Gallery',
        'ثبت ورود بار به انبار': 'Save Stock In',
        'ثبت خروج بار از انبار': 'Save Stock Out',
        'ثبت انتقال بار بین انبارها': 'Save Transfer',
        'ثبت جابه‌جایی داخلی و هزینه کارگر': 'Save Internal Move & Labor',
        'ثبت شکستگی و ضایعات': 'Save Breakage & Waste',
        'ثبت و مورد بعدی': 'Save & Add Another',

        // History, Finance, Workers, Drivers, Buyers, Farms (Dynamic JS labels & empty states)
        'همه': 'All',
        'همه وضعیت‌ها': 'All Statuses',
        'بدهکار': 'Unpaid',
        'تسویه شده': 'Paid',
        'تسویه': 'Paid',
        'نتیجه:': 'Results:',
        'جمع:': 'Total:',
        'جمع کل': 'Grand Total',
        'جمع کل:': 'Grand Total:',
        'بدهی:': 'Unpaid:',
        'بدون بدهی باز': 'No open balance',
        'تراز کارگران': 'Crew Balance',
        'تراز رانندگان': 'Drivers Balance',
        'بدهی ثبت‌های بار:': 'From Load Entries:',
        'کرایه ثبت‌های بار:': 'From Load Freights:',
        'بدهی دستی / قبلی:': 'Manual / Opening Debt:',
        'مجموع واریزی‌ها:': 'Total Payments:',
        'مانده خالص:': 'Net Balance:',
        'مانده طلب فعلی:': 'Current Payable Balance:',
        'مانده طلب واقعی': 'Net Payable Balance',
        'مانده طلب نهایی تا پایان دوره': 'Final Balance (End of Period)',
        'مانده از قبل': 'Prior Balance',
        'مانده نهایی': 'Final Balance',
        'دستمزد دوره': 'Period Wages',
        'پرداختی دوره': 'Period Payments',
        'جمع خرید (ورودی‌ها):': 'Total Purchases (In):',
        'جمع فروش (خروجی‌ها):': 'Total Sales (Out):',
        'هزینه‌ها (کارگر، کرایه، خسارت):': 'Expenses (Labor, Freight, Waste):',
        'سود / زیان خالص:': 'Net Profit / Loss:',
        'برای مشاهده سود و زیان، هنگام ثبت ورود یا خروج فیلد اختیاری «قیمت فی هر کارتن» را پر کنید.': 'To view Profit & Loss, fill in the optional "Unit Price per Carton" field when recording Stock In or Out.',
        'چک یا سررسیدی در این بخش ثبت نشده است.': 'No checks or due dates recorded in this section.',
        'بدهی دستی ثبت نشده است.': 'No manual debts recorded.',
        'واریزی ثبت نشده است.': 'No payments recorded yet.',
        'ثبتی در این بازه وجود ندارد.': 'No records in this date range.',
        'هنوز رکوردی ثبت نشده است.': 'No records yet.',
        'بار فعالی در صف نیست.': 'No active batches in queue.',
        'موجودی فعالی ثبت نشده است.': 'No active stock recorded.',
        'ضایعاتی ثبت نشده است.': 'No waste recorded.',
        'باری ثبت نشده است.': 'No loads recorded.',
        'موردی ثبت نشده است': 'No items recorded',
        'موردی ثبت نشده است.': 'No items recorded.',
        'موردی در این بازه ثبت نشده است.': 'No items recorded in this period.',
        'موردی یافت نشد.': 'No results found.',
        'مورد': 'Records',
        'گزارش و ارسال': 'Report & Share',
        'گزارش تسویه رانندگان': 'Drivers Settlement Report',
        'تسویه‌نشده': 'Unpaid',
        'تسویه‌شده': 'Settled',
        'تسویه‌نشده‌ها': 'Unpaid Drivers',
        'تسویه‌شده‌ها': 'Settled Drivers',
        'هر دو (تفکیک‌شده)': 'Both (Split)',
        'عکس گزارش رانندگان ذخیره شد': 'Drivers report PNG saved',
        'بار حمل‌شده:': 'Cargo Delivered:',
        'تفکیک نوع تخم‌مرغ:': 'Egg Type Breakdown:',
        'تفکیک بار:': 'Cargo Breakdown:',
        'نوع تخم‌مرغ': 'Egg Type',
        '۴۶ قابلیت': '46 Features',
        'حواله حسابدار': 'Send to Accountant',
        'لیست بانک‌ها': 'Bank List',
        'ارسال اطلاعات پرداخت کرایه (حسابدار)': 'Send Freight Payout (Accounting)',
        'مبلغ کرایه جهت پرداخت': 'Freight Amount Due',
        'توضیح برای حسابدار (اختیاری)': 'Note for Accountant (Optional)',
        'پیش‌نمایش حواله تصویری پرداخت کرایه (PNG)': 'Payout Order Preview (PNG)',
        'متن رسمی ارسال به حسابدار (قابل ویرایش)': 'Official Text for Accountant (Editable)',
        'ارسال مستقیم برای حسابدار': 'Share with Accountant',
        'کپی متن حواله': 'Copy Payout Text',
        'ثبت حساب راننده': 'Add Bank Info',
        'اطلاعات حساب بانکی این راننده هنوز ثبت نشده است.': 'Bank details are not saved for this driver yet.',
        'داده‌ای ثبت نشده است': 'No data recorded',
        'بار ورودی یا خروجی یافت نشد.': 'No inbound or outbound loads found.',
        'بانکی با این نام یافت نشد': 'No matching bank found',
        'کاربری در این بخش یافت نشد.': 'No users found in this section.',
        'تصویری برای این ثبت بارگذاری نشده است.': 'No photos attached to this record.',
        'هنوز حساب بانکی ثبت نشده است. دکمه «+ افزودن حساب» را بزنید.': 'No bank accounts added yet. Tap "+ Add Account".',
        'هنوز خریداری ثبت نشده است. از دکمه «افزودن خریدار ثابت» استفاده کنید.': 'No buyers yet. Tap "Add Saved Buyer".',
        'هنوز راننده‌ای ثبت نشده است. از دکمه «افزودن راننده ثابت» استفاده کنید.': 'No drivers yet. Tap "Add Saved Driver".',
        'هنوز مرغداری در ثبت‌ها وارد نشده است.': 'No farms recorded in entries yet.',
        'شماره تماس ثبت نشده است.': 'No phone number saved.',
        'از سوابق': 'From History',
        'پیمانکار پیش‌فرض': 'Default Contractor',
        'کارگر ارشد / تیم انبار': 'Crew Lead / Warehouse Team',
        'پرونده کامل': 'Full Profile',
        'ثبت ثابت': 'Save Contact',
        'ثبت واریزی': 'Add Payment',
        'ثبت واریزی به راننده': 'Pay Driver',
        'ثبت بدهی دستی': 'Manual Debt',
        'ثبت مشخصات کارگر ارشد': 'Edit Crew Details',
        'ارسال پروفایل': 'Share Profile',
        'حذف از دیتابیس': 'Remove from DB',
        'حذف اتصال': 'Unlink',
        'تماس مستقیم': 'Call Now',
        'صدور صورت‌حساب راننده (PNG)': 'Driver Statement (PNG)',
        'صدور فاکتور / صورت‌حساب خریدار (PNG)': 'Buyer Invoice / Statement (PNG)',
        'صورت‌حساب رسمی کارکرد و تسویه کارگران': 'Official Crew Work & Settlement Statement',
        'گزارش عملکرد و مستندات انبار CoopStock': 'CoopStock Warehouse Performance & Docs Report',
        'شماره کارت': 'Card Number',
        'شماره شبا': 'IBAN / Routing',
        'شماره حساب': 'Account Number',
        'کپی': 'Copy',
        'کارت شرکت': 'Business Card',
        'فیش': 'Receipt',
        'فیش واریزی': 'Payment Receipt',
        'تأیید و فعال‌سازی حساب': 'Approve & Activate Account',
        'غیرفعال کردن دسترسی': 'Deactivate Access',
        'مدیر کل': 'Super Admin',
        'تاریخ ثبت‌نام:': 'Registered:',
        'تاریخ چاپ:': 'Printed:',
        'ایمیل:': 'Email:',
        'موبایل:': 'Phone:',
        'شماره تماس:': 'Phone:',
        'شماره راننده:': 'Driver Phone:',
        'شماره حواله:': 'Slip #:',
        'بار مرجع:': 'Linked Load:',
        'باقی‌مانده:': 'Remaining:',
        'برآورد خسارت': 'Est. Loss',
        'برآورد خسارت:': 'Est. Loss:',
        'تأثیر روی موجودی انبار:': 'Stock Impact:',
        'بدون تغییر (جابه‌جایی داخلی)': 'No Change (Internal Move)',
        'تفکیک ضایعات:': 'Waste Breakdown:',
        'تفکیک ماشین‌ها و عملیات دوره': 'Vehicle & Operations Breakdown',
        'تعداد خروج:': 'Dispatches:',
        'تعداد خرید': 'Orders',
        'جمع کارتن': 'Total Cartons',
        'کل سرویس‌ها': 'Total Trips',
        'سرویس خروج': 'Dispatch Trips',
        'مجموع بار': 'Total Cargo',
        'مقیاس کارگری:': 'Labor Tier:',
        'نوع و مدل ماشین:': 'Vehicle & Model:',
        'نوع ماشین / عملیات': 'Vehicle / Operation',
        'نوع سند': 'Document Type',
        'مشخصات حمل‌ونقل و مبدأ': 'Transport & Origin',
        'مقدار (نوع)': 'Qty (Type)',
        'کرایه ماشین': 'Vehicle Freight',
        'کرایه بدهکار:': 'Unpaid Freight:',
        'کارگر / کرایه': 'Labor / Freight',
        'دستمزد (تومان)': 'Wage ($)',
        'جمع دستمزد (تومان)': 'Total Wages ($)',
        'مبلغ (تومان)': 'Amount ($)',
        'ریز واریزی‌های دوره': 'Period Payments List',
        'گردش مالی بازه (واریزی‌ها و بدهی‌های دستی)': 'Period Financial Activity (Payments & Manual Debts)',
        'ضایعات ثبت‌شده روی بارها:': 'Waste Logged on Loads:',
        '۱. مانده طلب از قبل': '1. Opening Balance',
        '۳. مانده دستی / پاداش / کسورات': '3. Manual Debt / Bonus / Deductions',
        'اسناد مالی': 'Financial Records',
        'ثبت‌های انبار': 'Warehouse Records',

        // Reports & CRM Tabs
        'مالی': 'Finance',
        'کارگران': 'Crew',
        'رانندگان': 'Drivers',
        'خریداران': 'Buyers',
        'مرغداری‌ها': 'Farms',
        'از تاریخ': 'From Date',
        'تا تاریخ': 'To Date',
        'امروز': 'Today',
        'هفتگی (۷ روز)': 'Weekly (7d)',
        'ماهانه (۳۰ روز)': 'Monthly (30d)',
        'هفتگی': 'Weekly',
        'ماهانه': 'Monthly',
        'سالانه': 'Yearly',
        'کل دوره': 'All Time',
        'شامل عکس‌های مستندات در PDF': 'Include document photos in PDF',
        'چاپ / PDF': 'Print / PDF',
        'چاپ PDF': 'Print PDF',
        'خروجی اکسل CSV': 'Export Excel CSV',
        'جدول مقایسه‌ای کل انبارها': 'All Warehouses Comparison',
        'نام انبار': 'Warehouse',
        'موجودی (کارتن)': 'Stock (Cartons)',
        'وزن (کیلو)': 'Weight (kg)',
        'ورود/خروج امروز': 'Today In/Out',
        'نمودار روند ورود و خروج': 'In / Out Trend Chart',
        '۷ روزه': '7 Days',
        '۳۰ روزه': '30 Days',
        'تفکیک موجودی و گردش دوره': 'Stock & Period Breakdown',
        'نوع بار (وزن)': 'Type (Weight)',
        'خالص': 'Net',
        'وزن کل (کیلو)': 'Total Weight (kg)',
        'وزن کل': 'Total Weight',
        'صف خروج بارهای موجود (FIFO)': 'Active Stock Queue (FIFO)',
        'تراز مالی کل (با احتساب بدهی دستی و واریزی)': 'Total Financial Balance (Incl. Debts & Payments)',
        'تحلیل سود و زیان (ثبت‌های قیمت‌دار)': 'Profit & Loss Analysis (Priced Entries)',
        'چک‌ها و سررسیدها': 'Checks & Due Dates',
        'ثبت چک / سررسید': 'Add Check / Due Date',
        'در جریان': 'Pending',
        'پاس شده': 'Cleared',
        'لیست بدهی‌های دستی و مانده‌های قبلی': 'Manual Debts & Opening Balances',
        'دفترچه واریزی‌ها و علی‌الحساب‌ها': 'Payments & Advances Ledger',
        'کارگر ارشد / پیمانکاران انبار': 'Warehouse Crew / Contractors',
        'گزارش و تسویه': 'Statement & Settle',
        'گزارش و صورت‌حساب': 'Report & Statement',
        'افزودن / ویرایش پیمانکار': 'Add / Edit Contractor',
        'دیتابیس و پرونده رانندگان': 'Drivers Database & CRM',
        'افزودن راننده ثابت': 'Add Saved Driver',
        'دیتابیس و پرونده خریداران': 'Buyers Database & CRM',
        'افزودن خریدار ثابت': 'Add Saved Buyer',
        'پرونده مرغداری‌ها و کیفیت بار': 'Farms & Quality Analysis',
        'تحلیل ضایعات به تفکیک علت': 'Waste Breakdown by Cause',
        'تحلیل ضایعات به تفکیک مسئولیت': 'Waste Breakdown by Responsibility',

        // Settings
        'پروفایل کسب‌وکار اصلی': 'Main Business Profile',
        'تکمیل نشده': 'Not Set',
        'شرکت پخش / بازرگانی': 'Distribution Company',
        'شرکت پخش': 'Distributor',
        'بنکداری': 'Wholesaler',
        'ویرایش پروفایل': 'Edit Profile',
        'اشتراک‌گذاری کارت': 'Share Card',
        'مدیریت انبارها': 'Manage Warehouses',
        'افزودن انبار جدید': 'Add New Warehouse',
        'انتخاب تم رنگی (۱۲ تم)': 'Color Theme (12 Themes)',
        'تم‌های دارک': 'Dark Themes',
        'تم‌های اصلی': 'Light Themes',
        '۸ تم دارک': '6 Dark Themes',
        '۷ تم اصلی': '6 Light Themes',
        'حالت رنگ لوگوی بالای صفحه': 'Header Logo Color Style',
        'تک‌رنگ هم‌تم': 'Theme Mono',
        'گرادینت هم‌تم': 'Theme Gradient',
        'چندرنگ رسمی': 'Official Color',
        'اندازه قلم و مقیاس نمایش (مناسب رزولوشن صفحه)': 'Font Size & Display Scale',
        "آموزش تصویری و راهنمای جامع": "Visual Guide & Tutorial",
        "امانی و پالت": "Pallets & Crates",
        "دمای انبار": "Cold-Chain",
        "اسکن QR": "Scan QR",
        "رهگیری پارت": "Batch Track",
        "ماشین‌حساب": "Calculator",
        "محاسبه سریع": "Quick Math",
        "تاریخ انقضای پارت (اختیاری — جهت QR و کنترل ماندگاری)": "Batch Expiry Date (Optional — for QR & freshness)",
        "تاریخ انقضای پارت (اختیاری)": "Batch Expiry Date (Optional)",
        "اختیاری (لمس برای انتخاب)": "Optional (Tap to select)",
        "+۲۱ روز": "+21d",
        "+۳۰ روز": "+30d",
        "برچسب QR پارت": "Batch QR Label",
        "تاریخچه تغییرات (Audit Log)": "Audit Log",
        "سلامت حافظه دستگاه (Storage Health)": "Device Storage Health",
        "در حال محاسبه...": "Calculating...",
        "بایگانی و سبک‌سازی عکس‌های قدیمی": "Archive & Clean Old Photos",
        "همگام‌سازی خودکار پس‌زمینه (Auto-Sync)": "Background Auto-Sync",
        "آماده": "Ready",
        "مشاهده تاریخچه تغییرات تیم (Audit Log)": "View Team Audit Log",
        "مدیریت امانی‌ها (پالت، سبد و کارتن)": "Returnable Pallets, Crates & Cartons",
        "تحویل امانی (خروجی)": "Given Out (Deposit)",
        "برگشت امانی (ورودی)": "Returned (Received)",
        "پالت": "Pallet",
        "سبد": "Crate",
        "کارتن برگشتی": "Return Carton",
        "طرف حساب (خریدار / راننده)": "Party (Buyer / Driver)",
        "نام خریدار یا راننده...": "Buyer or driver name...",
        "مثلاً ۱۰": "e.g. 10",
        "توضیح (اختیاری)": "Note (Optional)",
        "پالت چوبی / سبد سبز...": "Wood pallet / green crate...",
        "ثبت امانی": "Log Container",
        "مانده امانی نزد افراد (تسویه‌نشده)": "Open Balances With Parties",
        "ارسال گزارش امانی": "Share Report",
        "آخرین گردش‌های امانی": "Recent Container Movements",
        "پایش دمای سردخانه و انبار (Cold-Chain)": "Cold-Chain Temperature & Humidity",
        "محدوده ایمن تخم‌مرغ: ۲°C تا ۱۴°C • رطوبت ۶۵٪ تا ۸۰٪": "Optimal Egg Range: 2°C–14°C • Humidity 65%–80%",
        "دما (°C سانتی‌گراد)": "Temperature (°C)",
        "رطوبت (% اختیاری)": "Humidity (% Optional)",
        "مثلاً 8.5": "e.g. 8.5",
        "مثلاً 70": "e.g. 70",
        "توضیح / وضعیت سالن (اختیاری)": "Note / Unit Status (Optional)",
        "مثلاً چیلر نرمال، تهویه روشن...": "e.g. Chiller normal, airflow OK...",
        "ثبت ۲ ثانیه‌ای دما": "Log Temperature",
        "سوابق ثبت دما": "Temperature History",
        "ارسال گزارش بهداشتی": "Share HACCP Log",
        "برچسب QR رهگیری پارت بار": "Batch QR Tracking Label",
        "ارسال برچسب": "Share Label",
        "دانلود PNG": "Download PNG",
        "اسکن QR و رهگیری پارت": "Scan Batch QR Code",
        "دوربین را روی برچسب QR پارت بگیرید یا تصویر آن را انتخاب کنید.": "Point camera at a batch QR label or pick an image.",
        "اسکن از عکس": "Scan Image",
        "راه‌اندازی دوربین": "Start Camera",
        "یا کد پارت (مثلاً rec_... یا شماره حواله)...": "Or enter Batch ID / Slip #...",
        "جستجو": "Lookup",
        "ماشین‌حساب سریع انبار": "Warehouse Quick Calculator",
        "کپی عدد": "Copy Value",
        "درج در فیلد": "Insert to Field",
        "این ابزار فقط فایل عکسِ ثبت‌های قدیمی‌تر از بازه انتخابی را حذف می‌کند؛": "This tool removes only photo files older than your selected period;",
        "۱۰۰٪ آمارها، مبالغ، تاریخچه و حساب‌ها دست‌نخورده باقی می‌مانند.": "100% of records, financials, and balances stay untouched.",
        "قدیمی‌تر از ۳۰ روز": "Older than 30d",
        "قدیمی‌تر از ۹۰ روز": "Older than 90d",
        "قدیمی‌تر از ۱۸۰ روز": "Older than 180d",
        "۱. ابتدا دانلود بایگانی عکس‌های قدیمی (JSON)": "1. Download Old Photos Archive (JSON)",
        "۲. پاک‌سازی عکس‌های قدیمی و آزادسازی فضا": "2. Clean Old Photos & Free Storage",
        "تاریخچه تغییرات و حسابرسی (Audit Log)": "Team Audit & Change Log",
        "ثبت‌ها": "Records",
        "سیستم": "System",
        "۹۶ قابلیت": "73 Features",
        "۱۲ فصل مصور": "12 Visual Chapters",
        "۶ فصل مصور": "6 Visual Chapters",
        "۵۴ قابلیت": "54 Features",
        "۴۶ قابلیت": "46 Features",
        "شروع سریع با CoopStock": "Quick Start with CoopStock",
        "برای آشنایی فوری با نمودارها، صف FIFO، گزارش تسویه رانندگان و مطالبات خریداران می‌توانید داده‌های آزمایشی را با یک لمس بارگذاری کنید (هر زمان قابل پاک کردن است).": "Load sample demo data in one tap to explore charts, FIFO queue, driver settlements & buyer receivables (removable anytime).",
        "بارگذاری داده آزمایشی": "Load Demo Data",
        "داده آزمایشی": "Demo Data",
        "حذف دمو": "Clear Demo",
        "زبان (FA/EN/TR)": "Language (FA/EN/TR)",
        "نسخه Pro": "Pro Plan",
        "نسخه رایگان (Free)": "Free Plan",
        "نسخه حرفه‌ای (Pro)": "Pro Plan",
        "وضعیت فعلی: نسخه حرفه‌ای Pro فعال است": "Current Status: Pro Plan is Active",
        "تغییر حالت نمایشی (Free / Pro)": "Toggle Preview (Free / Pro)",
        "مدیریت پلن Pro": "Manage Pro Plan",
        "جهت دریافت لایسنس تجاری یا فعال‌سازی سازمانی:": "For commercial licensing or team activation:",
        "• ۱ انبار آفلاین": "• 1 Offline Warehouse",
        "• ثبت ورود/خروج/ضایعات": "• Inbound / Outbound / Waste",
        "• صف FIFO و تاریخچه": "• FIFO Queue & History",
        "• بکاپ محلی JSON": "• Local JSON Backup",
        "• چندانباره نامحدود": "• Unlimited Warehouses",
        "• همگام‌سازی ابری Supabase": "• Supabase Cloud Sync",
        "• نقش‌های کاربری تیمی": "• Team Role Permissions",
        "• گزارش‌های PNG 3x و مطالبات": "• 3x PNG Reports & Receivables",
        "تنظیمات بین‌المللی و منطقه‌ای (FA / EN / TR)": "Regional & International Settings (FA / EN / TR)",
        "واحد پول": "Currency",
        "تعداد در کارتن": "Eggs / Carton",
        "فرمت پلاک": "Plate Format",
        "خودکار (بر اساس زبان)": "Auto (By Language)",
        "تومان (IRR)": "Toman (IRR)",
        "دلار ($ USD)": "US Dollar ($ USD)",
        "لیر ترکیه (₺ TRY)": "Turkish Lira (₺ TRY)",
        "یورو (€ EUR)": "Euro (€ EUR)",
        "۱۸۰ عددی (۶ شانه)": "180 Eggs (6 Trays)",
        "۳۶۰ عددی (30-Dozen US)": "360 Eggs (30-Dozen US)",
        "ایران (۴ بخشی)": "Iran (4-Part)",
        "ترکیه (TR)": "Turkey (TR)",
        "بین‌المللی (Global)": "Global / US",
        "همگام‌سازی ابری داده‌ها (Cloud Sync)": "Cloud Data Sync (Supabase)",
        "انجام نشده": "Never",
        "ارسال به ابر (Push)": "Push to Cloud",
        "دریافت از ابر (Pull)": "Pull from Cloud",
        "سطح دسترسی (نقش کاربری) و پلن": "Access Role & Subscription Plan",
        "انباردار": "Operator",
        "حسابدار": "Accountant",
        "مدیر داخلی": "Internal Manager",
        "ناظر": "Viewer",
        "انتخاب واحد پول": "Select Currency",
        "تعداد تخم‌مرغ در کارتن": "Eggs per Carton",
        "انتخاب فرمت پلاک": "Select Plate Format",
        "انتخاب نقش همکار تیمی": "Select Team Role",
        "دسترسی کامل به انبار، قیمت‌ها، سود و زیان و تنظیمات.": "Full access to warehouse, pricing, P&L, and settings.",
        "سطل زباله": "Trash",
        "سطل زباله و بازیابی (۷ روزه)": "Trash & Recovery (7 Days)",
        "تخلیه کامل": "Empty Trash",
        "دیتابیس و مطالبات خریداران": "Buyers Database & Receivables",
        "گزارش مطالبات": "Receivables Report",
        "گزارش مطالبات خریداران": "Buyers Receivables Report",
        "بدهکاران": "Unpaid / Owing",
        "ثبت دریافتی از خریدار": "Record Buyer Receipt",
        "ثبت دریافتی": "Log Receipt",
        "مبلغ دریافتی": "Amount Received",
        "پر کردن کل مانده طلب": "Fill Full Balance",
        "روش دریافت": "Receipt Method",
        "ذخیره دریافتی خریدار": "Save Buyer Receipt",
        "اطلاعات حساب بانکی راننده (جهت پرداخت کرایه)": "Driver Bank Details (For Freight Payout)",
        "نام بانک": "Bank Name",
        "انتخاب یا تایپ نام بانک...": "Select or type bank name...",
        "نام صاحب حساب (اختیاری — پیش‌فرض نام راننده)": "Account Holder (Optional — defaults to driver)",
        "در صورت تفاوت با نام راننده وارد کنید": "Enter if different from driver name",
        "شماره شبا (IR)": "IBAN / Routing #",
        "بانک ملت": "Bank Mellat",
        "ارسال مستقیم": "Share Directly",
        "دانلود عکس (JPG)": "Download Photo (JPG)",
        "دانلود یکجای فایل اصلی عکس‌ها (JPG)": "Download All Original Photos (JPG)",
        "دانلود همه (JPG)": "Download All (JPG)",
        "دانلود فیش": "Download Receipt",
        "بازنشانی زوم ۱۰۰٪": "Reset Zoom 100%",
        "کوچک‌نمایی (Zoom Out)": "Zoom Out",
        "بزرگ‌نمایی (Zoom In)": "Zoom In",
        "پرونده مرغداری": "Poultry Farm Profile",
        "انتخاب زبان / Language / Dil": "Language / زبان / Dil",
        "تغییر زبان (فارسی / English)": "Switch Language (FA / EN / TR)",
        "فارسی (ایران)": "Persian (Iran)",
        "شمسی • تومان": "Jalali • IRR",
        "دلار آمریکا به تومان": "US Dollar Rate",
        "یورو به تومان": "Euro Rate",
        "لیر ترکیه به تومان": "Turkish Lira Rate",
        "ثبت همین مورد و آماده ماندن برای ثبت بعدی": "Save this entry and stay ready for the next",
        "قرمز دارک": "Dark Crimson",
        "خطای جزئی رخ داد.": "A minor error occurred.",
        "کاربر": "User",
        "ماه قبل": "Prev Month",
        "ماه بعد": "Next Month",
        "سال قبل": "Prev Year",
        "سال بعد": "Next Year",
        "فروردین": "January",
        "خریدار": "Buyer",
        "خریدار:": "Buyer:",
        "حواله": "Slip",
        "حواله:": "Slip:",
        "راننده:": "Driver:",
        "مرغداری:": "Farm:",
        "پلاک:": "Plate:",
        "ماشین:": "Vehicle:",
        "ساعت:": "Time:",
        "علت:": "Cause:",
        "خسارت:": "Loss:",
        "بدهی دستی:": "Manual Debt:",
        "واریزی‌ها:": "Payments:",
        "تسویه‌شده:": "Settled:",
        "تسویه‌نشده:": "Unpaid:",
        "جمع تسویه‌شده:": "Total Settled:",
        "جمع کل مانده:": "Total Balance:",
        "رانندگان تسویه‌شده:": "Settled Drivers:",
        "رانندگان تسویه‌نشده:": "Unpaid Drivers:",
        "جمع ورود بازه": "Period Total In",
        "جمع خروج / ضایعات بازه": "Period Total Out / Waste",
        "ورود امروز": "Today In",
        "خروج امروز": "Today Out",
        "ورودی کل": "Total In",
        "نرخ ضایعات": "Waste Rate",
        "ارسال گزارش": "Share Report",
        "ارسال عکس‌ها": "Share Photos",
        "ارسال همه": "Share All",
        "ارسال گزارش عملکرد مرغداری": "Share Farm Performance Report",
        "انبار فعال:": "Active Warehouse:",
        "امروز:": "Today:",
        "نفر": "people",
        "برش و چرخش — عکس فیش واریزی": "Crop & Rotate — Payment Receipt",
        "برش عکس پروفایل انبار": "Crop Warehouse Photo",
        "برش لوگوی کسب‌وکار": "Crop Business Logo",
        "(برای مشاهده جزئیات و عکس‌ها لمس کنید)": "(Tap to view details & photos)",
        "شماره پیگیری یا چک...": "Reference # or check...",
        "توضیحات مسیر، شماره دوم یا یادداشت...": "Route notes, second phone, or remarks...",
        "مثلاً فوری تسویه شود...": "e.g. Urgent settlement...",
        "مثلاً ۲۵,۰۰۰,۰۰۰": "e.g. 2,500",
        "رکورد با موفقیت ثبت شد": "Record saved successfully",
        "رکورد به سطل زباله منتقل شد (قابل بازیابی تا ۷ روز)": "Moved to Trash (recoverable for 7 days)",
        "تمام تغییرات رکورد ذخیره شد": "All record changes saved",
        "ثبت مورد نظر یافت نشد": "Record not found",
        "واریزی ذخیره شد": "Payment saved",
        "واریزی به سطل زباله منتقل شد": "Payment moved to Trash",
        "واریزی یافت نشد": "Payment not found",
        "بدهی دستی به سطل زباله منتقل شد": "Manual debt moved to Trash",
        "بدهی دستی یافت نشد": "Manual debt not found",
        "چک / سررسید ذخیره شد": "Check / due date saved",
        "چک به سطل زباله منتقل شد": "Check moved to Trash",
        "چک یافت نشد": "Check not found",
        "اطلاعات راننده ذخیره شد": "Driver details saved",
        "راننده از دیتابیس حذف شد": "Driver removed from database",
        "اطلاعات خریدار ذخیره شد": "Buyer details saved",
        "خریدار از دیتابیس حذف شد": "Buyer removed from database",
        "مشخصات کارگر ارشد و حساب‌ها ذخیره شد": "Contractor & bank accounts saved",
        "پیمانکار حذف شد": "Contractor deleted",
        "حساب بانکی حذف شد": "Bank account deleted",
        "حساب بانکی به لیست اضافه شد (برای نهایی شدن، ذخیره پیمانکار را بزنید)": "Bank account added (save contractor to apply)",
        "حداقل یکی از شماره حساب، کارت یا شبا را وارد کنید": "Enter at least an account, card, or IBAN number",
        "پروفایل انبار ذخیره شد": "Warehouse profile saved",
        "پروفایل کسب‌وکار ذخیره شد": "Business profile saved",
        "انبار حذف شد": "Warehouse deleted",
        "حداقل یک انبار باید وجود داشته باشد": "At least one warehouse is required",
        "ابتدا حداقل ۲ انبار تعریف کنید": "Create at least 2 warehouses first",
        "انبار مبدأ و مقصد باید متفاوت باشند": "Source and destination warehouses must differ",
        "تعداد کارتن را معتبر وارد کنید": "Enter a valid carton quantity",
        "تعداد کارتن انتقالی را معتبر وارد کنید": "Enter a valid transfer quantity",
        "تعداد ضایعات را وارد کنید": "Enter waste quantity",
        "تعداد ضایعات را معتبر وارد کنید": "Enter a valid waste quantity",
        "هزینه کارگر یا تعداد کارتن را وارد کنید": "Enter labor cost or carton count",
        "مبلغ معتبر وارد کنید": "Enter a valid amount",
        "مبلغ بدهی را معتبر وارد کنید": "Enter a valid debt amount",
        "مبلغ چک را معتبر وارد کنید": "Enter a valid check amount",
        "نام انبار الزامی است": "Warehouse name is required",
        "نام خریدار الزامی است": "Buyer name is required",
        "نام راننده الزامی است": "Driver name is required",
        "نام راننده را وارد کنید": "Please enter driver name",
        "نام کارگر ارشد را وارد کنید": "Please enter contractor name",
        "نام کاربری و رمز عبور نمی‌تواند خالی باشد": "Username and password cannot be empty",
        "اطلاعات ورود ذخیره شد": "Login credentials saved",
        "از حساب خارج شدید و برنامه قفل شد": "Signed out and app locked",
        "تمام اطلاعات انبار پاک‌سازی شد": "All warehouse data cleared",
        "موجودی سیستم با شمارش واقعی کاملاً برابر است": "System stock matches physical count exactly",
        "پلاک و مشخصات ماشین راننده خودکار تکمیل شد": "Driver plate & vehicle auto-filled",
        "بار مرتبط با ضایعات انتخاب شد": "Linked load selected for waste",
        "لطفاً بار ورودی یا خروجی مرتبط را انتخاب کنید": "Please select a linked inbound/outbound load",
        "ابتدا با انگشت داخل کادر امضا بزنید": "Please sign inside the box first",
        "امضا حذف شد": "Signature removed",
        "امضای لمسی روی رسید ثبت شد": "Touch signature added to receipt",
        "امضای لمسی روی صورت‌حساب ثبت شد": "Touch signature added to statement",
        "تصویر با فرمت JPG دانلود شد": "Photo downloaded as JPG",
        "تصویر با موفقیت برش و ذخیره شد": "Photo cropped and saved",
        "ویرایش تصویر ذخیره شد": "Photo edit saved",
        "فیش واریزی برش و بارگذاری شد": "Payment receipt cropped & uploaded",
        "فیش واریزی ویرایش شد": "Payment receipt updated",
        "تصویر یافت نشد": "Image not found",
        "تصویری انتخاب نشده است": "No image selected",
        "تصویری برای ارسال وجود ندارد": "No photos available to share",
        "تصویری برای این ثبت وجود ندارد": "No photos attached to this record",
        "تصویری برای دانلود وجود ندارد": "No photos available to download",
        "تصویر گزارش آماده نیست": "Report image is not ready",
        "تصویر گزارش بار ذخیره شد": "Load report PNG saved",
        "کارت تصویری ذخیره شد": "PNG card saved",
        "کارت تصویری گزارش ذخیره شد": "Report PNG saved",
        "رسید تصویری ذخیره شد": "Receipt PNG saved",
        "صورت‌حساب تصویری ذخیره شد": "Statement PNG saved",
        "متن رسید کپی شد": "Receipt text copied",
        "متن صورت‌حساب کپی شد": "Statement text copied",
        "متن پروفایل کپی شد": "Profile text copied",
        "متن گزارش پایان روز کپی شد": "End-of-Day text copied",
        "متن گزارش کپی شد": "Report text copied",
        "کپی انجام نشد": "Copy failed",
        "خطا در کپی متن": "Failed to copy text",
        "رسید ذخیره و متن کپی شد؛ در پیام‌رسان ارسال کنید": "Receipt saved & text copied — paste in your messenger",
        "عکس ذخیره و متن کپی شد؛ در پیام‌رسان ارسال کنید": "Image saved & text copied — paste in your messenger",
        "عکس ذخیره و متن گزارش کپی شد؛ در پیام‌رسان ارسال کنید": "Image saved & report copied — paste in your messenger",
        "متن کپی و تصویر صورت‌حساب ذخیره شد": "Text copied & statement PNG saved",
        "متن کپی و تصویر گزارش ذخیره شد؛ در پیام‌رسان ارسال کنید": "Text copied & report PNG saved — share in your messenger",
        "فایل اکسل دانلود شد": "Excel CSV downloaded",
        "فایل بکاپ نامعتبر است": "Invalid backup file",
        "بکاپ دانلود شد (مرورگر از ارسال مستقیم فایل پشتیبانی نکرد)": "Backup downloaded (browser does not support direct file share)",
        "یادآور بکاپ برای ۲۴ ساعت به تعویق افتاد": "Backup reminder snoozed for 24h",
        "نرخ لحظه‌ای ارز بروزرسانی شد": "Live FX rates updated",
        "نرخ‌های ارز ذخیره شد": "FX rates saved",
        "اینترنت قطع است — می‌توانید نرخ ارز را دستی وارد کنید": "Offline — you can enter FX rates manually",
        "دریافت آنلاین مسدود بود (فیلترشکن را خاموش کنید یا دستی وارد کنید)": "Online fetch blocked — enter rates manually",
        "دریافت نرخ ناموفق بود؛ امکان ثبت دستی فعال است": "Failed to fetch rates — manual entry available",
        "تنظیمات سرور ابری ذخیره شد": "Cloud server settings saved",
        "اتصال سرور ابری پاک شد": "Cloud server connection cleared",
        "ابتدا آدرس و کلید Supabase را وارد کنید": "Enter Supabase URL and Anon Key first",
        "برای دریافت لیست کاربران، با حساب مدیر وارد شوید": "Sign in with admin account to fetch users",
        "لیست کاربران بروزرسانی شد": "Users list refreshed",
        "کد SQL کپی شد؛ در Supabase Run کنید": "SQL copied — run it in Supabase SQL Editor",
        "اطلاعات حساب یافت نشد": "Account info not found",
        "مورد مالی ذخیره شد": "Financial entry saved",
        "خطا در آماده‌سازی تصویر": "Error preparing image",
        "خطا در بارگذاری تصویر": "Error loading image",
        "خطا در بارگذاری عکس": "Error loading photo",
        "خطا در بارگذاری فیش": "Error loading receipt",
        "خطا در بارگذاری لوگو": "Error loading logo",
        "خطا در برش تصویر": "Error cropping image",
        "خطا در خواندن CSV": "Error reading CSV",
        "خطا در خواندن تصویر": "Error reading image",
        "خوش آمدید به CoopStock نسخه ۸.۱۰.۱۰": "Welcome to CoopStock v8.10.10",
        "بکاپ کامل CoopStock": "CoopStock Full Backup",
        "صورت‌حساب کارگران CoopStock": "CoopStock Crew Statement",
        "مستندات بار CoopStock": "CoopStock Load Photos",
        "پروفایل CoopStock": "CoopStock Profile",
        "گزارش بار CoopStock": "CoopStock Load Report",
        "گزارش پایان روز انبار CoopStock": "CoopStock End-of-Day Report",
        "رسید تحویل بار": "Delivery Receipt",
        'بزرگ‌نمایی و کوچک‌نمایی صفحه (Zoom In / Out)': 'Page Zoom In / Out',
        'زوم دو انگشتی یا دوبار لمس': 'Pinch to zoom or double-tap',
        'خیلی کوچک': 'XS',
        'کوچک': 'Small',
        'استاندارد': 'Normal',
        'بزرگ': 'Large',
        'خیلی بزرگ': 'XL',
        'بلک دارک': 'Pure Black',
        'مشکی مطلق': 'Pure Black',
        'قرمز دارک یواش': 'Soft Dark Rose',
        'رز دارک': 'Dark Rose',
        'بلک لایت': 'Pure Light',
        'سرمه‌ای سافت': 'Soft Slate',
        'ذغالی سافت': 'Soft Charcoal',
        'رز سافت': 'Soft Rose',
        'سبز سافت': 'Soft Sage',
        'شنی سافت': 'Soft Sand',
        'موکا سافت': 'Soft Mocha',
        'نیلی سافت': 'Soft Indigo',
        'یاسی سافت': 'Soft Plum',
        '۸ تم دارک': '8 Dark Themes',
        '۸ تم دارک سافت (ملایم برای چشم)': '8 Dark Soft Themes (Eye Comfort)',
        '۷ تم روشن': '7 Light Themes',
        'پک آیکون و استایل لوگو': 'App Icon Pack & Logo Style',
        'دیفالت': 'Default',
        'لایت': 'Light',
        'دارک': 'Dark',
        'پیکسلی': 'Pixelated',
        'مینیمال': 'Minimal',
        'فانتزی': 'Fancy',
        'ارزهای دیجیتال (دلار $)': 'Crypto Prices (USD $)',
        'سرمه‌ای مدرن': 'Modern Navy',
        'ذغالی طلایی': 'Obsidian Gold',
        'زرشکی دارک': 'Dark Crimson',
        'زمردی دارک': 'Dark Emerald',
        'طلایی دارک': 'Dark Amber',
        'کهربایی دارک': 'Dark Copper',
        'قرمز': 'Crimson',
        'مشکی': 'Slate',
        'آبی': 'Royal Blue',
        'سبز': 'Emerald',
        'زرد': 'Gold',
        'نارنجی': 'Orange',
        'پشتیبان‌گیری و پایگاه‌داده': 'Backup & Database',
        'امن': 'Safe',
        'ثبت‌ها:': 'Records:',
        'تصاویر:': 'Photos:',
        'رانندگان:': 'Drivers:',
        'واریزی/بدهی:': 'Payments:',
        'آخرین بکاپ:': 'Last Backup:',
        'ثبت نشده': 'Not set',
        '| تغییرات جدید:': '| New changes:',
        'ارسال مستقیم بکاپ به تلگرام / واتساپ (Share)': 'Share Backup Directly (WhatsApp / Telegram)',
        'دانلود بکاپ JSON': 'Download JSON Backup',
        'بازیابی بکاپ JSON': 'Restore JSON Backup',
        'فایل نمونه CSV': 'Sample CSV',
        'ورود از اکسل CSV': 'Import Excel CSV',
        'تنظیمات انبار، نرخ‌ها و هشدارها': 'Warehouse, Rates & Alerts',
        'نرخ‌ها و FIFO': 'Rates & FIFO',
        'موجودی اولیه (کارتن)': 'Initial Stock (Cartons)',
        'نرخ کارگر وانت': 'Pickup Labor Rate',
        'نرخ کارگر خاور': 'Box Truck Labor Rate',
        'نرخ کارگر کامیون': 'Semi Truck Labor Rate',
        'سقف روز تازه (FIFO سبز)': 'Fresh Days Limit (Green)',
        'سقف هشدار (FIFO قرمز)': 'Warning Days Limit (Red)',
        'هشدار کمبود موجودی (کارتن)': 'Low Stock Alert (Cartons)',
        'سقف هشدار بدهی (تومان)': 'Max Debt Alert ($)',
        'یادآور بکاپ (هر چند روز)': 'Backup Reminder (Days)',
        'یادآور بکاپ (هر چند ثبت)': 'Backup Reminder (Entries)',
        'فعال‌سازی یادآور هوشمند پشتیبان‌گیری': 'Enable smart backup reminders',
        'درخواست رمز عبور در زمان باز کردن برنامه': 'Require password on app launch',
        'ذخیره تنظیمات': 'Save Settings',
        'امنیت و مدیریت کاربران ابری': 'Security & Cloud Users',
        'غیرفعال': 'Disabled',
        'فعال': 'Active',
        'اتصال سرور ابری ثبت‌نام (Supabase)': 'Cloud Auth Server (Supabase)',
        'راهنما و کد SQL': 'Guide & SQL',
        'آدرس پروژه (Project URL)': 'Project URL',
        'کلید عمومی (Anon Public Key)': 'Anon Public Key',
        'ایمیل مدیر کل (Admin Email — دسترسی کامل به تأیید کاربران)': 'Admin Email (Full User Approval Access)',
        'ذخیره و اتصال سرور': 'Save & Connect',
        'بروزرسانی لیست کاربران': 'Refresh Users',
        'پنل مدیریت و تأیید کاربران': 'User Approval Panel',
        'بروزرسانی': 'Refresh',
        'کل ثبت‌نامی‌ها': 'Total Users',
        'فعال (تأییدشده)': 'Active',
        'غیرفعال / منتظر': 'Pending / Inactive',
        'منتظر / غیرفعال': 'Pending',
        'فعال‌ها': 'Active',
        'قفل محلی دستگاه (پشتیبان)': 'Local Device Lock (Fallback)',
        'نام کاربری محلی': 'Local Username',
        'رمز عبور محلی': 'Local Password',
        'ذخیره رمز محلی': 'Save Local Lock',
        'خروج و قفل برنامه': 'Sign Out & Lock',
        'درباره اپلیکیشن و سازنده': 'About App & Creator',
        'ایده‌پرداز و سازنده:': 'Created & Designed by:',
        'کانال یوتیوب': 'YouTube Channel',
        'تلگرام': 'Telegram',
        'اینستاگرام': 'Instagram',
        'ایمیل': 'Email',
        'امکانات و قابلیت‌های CoopStock': 'CoopStock Features & Capabilities',
        '۹۶ قابلیت': '96 Features',
        'پاک‌سازی کامل اطلاعات انبار': 'Clear All Warehouse Data',
        'پاک‌سازی کامل اطلاعات': 'Clear All Data',
        'آیا مطمئن هستید که می‌خواهید تمام ثبت‌ها، تصاویر، واریزی‌ها، بدهی‌های دستی و لیست رانندگان را حذف کنید؟ پیشنهاد می‌شود پیش از حذف، یک فایل بکاپ JSON دریافت کنید.': 'Are you sure you want to delete all records, photos, payments, manual debts, and drivers? We recommend downloading a JSON backup first.',

        // Complete Features Accordion (All 5 Group Headers + All 24 Strong Titles + All 24 Descriptions)
        'انبارداری هوشمند، چندانباره و انبارگردانی': 'Smart Multi-Warehouse & Stocktake',
        'مدیریت مالی، نرخ ارز، سود و زیان و چک‌ها': 'Finance, FX Rates, P&L & Checks',
        'پرونده کامل رانندگان، خریداران و مرغداری‌ها (CRM)': 'Drivers, Buyers & Farms CRM',
        'رسید لمسی، گزارش‌ها و کارت‌های ثبت منظم': 'Touch Receipts, Reports & Load Cards',
        'طراحی مدرن، امنیت ابری و ۱۰۰٪ آفلاین': 'Modern UI, Cloud Auth & 100% Offline',

        'مدیریت چند انبار و پروفایل کسب‌وکار:': 'Multi-Warehouse & Business Profile:',
        'تعریف بی‌نهایت انبار، سوئیچ سریع، داشبورد مقایسه‌ای و نمای کل شرکت.': 'Create unlimited warehouses with instant switching, live comparison dashboard, and a company-wide view.',
        'حواله انتقالی بین انبارها:': 'Inter-Warehouse Transfers:',
        'جابه‌جایی بار با کسر خودکار از مبدأ و اضافه به موجودی و صف FIFO مقصد.': 'Move stock between warehouses with automatic deduction from source and FIFO queue addition at destination.',
        'جابه‌جایی داخلی انبار (کارگری):': 'Internal Warehouse Moves (Labor):',
        'ثبت مجزای زحمت و هزینه کارگران داخل انبار با تفکیک وانت، خاور و کامیون بدون تغییر در موجودی و همگام با کل گزارش‌ها.': 'Log internal handling labor by Pickup, Box Truck, or Semi Truck without changing inventory counts, synced across all reports.',
        'انبارگردانی سریع و تطبیق موجودی:': 'Quick Stocktake & Reconciliation:',
        'ثبت شمارش واقعی کف انبار و تراز خودکار اضافه یا کسری با یک لمس.': 'Enter actual floor count and automatically balance surplus or shortage with one tap.',
        'صف خروج FIFO و وزن زنده:': 'FIFO Queue & Live Weight:',
        'نمایش عمر قدیمی‌ترین پارت بار، تفکیک نوع بار و محاسبه خودکار کیلوگرم و تن.': 'Track the age of your oldest stock batch, view breakdown by egg type, and auto-calculate kg and tons.',
        'مدیریت دقیق ضایعات و هشدارها:': 'Precision Waste Tracking & Alerts:',
        'ثبت به کارتن/شانه/عدد، اتصال به بار مرجع یا عمومی، هشدار کمبود موجودی و جلوگیری از موجودی منفی.': 'Log breakage by cartons, trays, or single eggs, link to loads or general stock, with low-stock and negative-stock alerts.',
        'نوار گرافیکی نرخ ۳ ارز در داشبورد:': 'Live 3-Currency FX Strip:',
        'نمایش قیمت لحظه‌ای دلار، یورو و لیر ترکیه به تومان با ذخیره آفلاین و امکان ویرایش دستی.': 'View live USD, EUR, and TRY exchange rates on the dashboard with offline caching and manual override.',
        'تراز مالی واقعی و تفکیک‌شده:': 'Real-Time Financial Balance:',
        'محاسبه خودکار کارگری بر اساس ماشین (شامل جابه‌جایی داخلی)، ثبت واریزی/علی‌الحساب با عکس فیش و بدهی دستی.': 'Auto-calculate crew wages by vehicle (including internal moves), log payments with receipt photos, and track manual debts.',
        'قیمت فی و تحلیل سود و زیان خالص:': 'Unit Pricing & Net P&L Analysis:',
        'ثبت اختیاری قیمت کارتن در ورود و خروج و محاسبه خودکار سود خالص پس از کسر هزینه‌ها.': 'Optionally enter unit price on inbound/outbound loads to auto-calculate net profit after all expenses.',
        'مدیریت چک‌ها و سررسیدها:': 'Checks & Due Dates Tracker:',
        'ثبت چک‌های دریافتی/پرداختی با شناسه صیادی و هشدار هوشمند سررسید نزدیک و سقف بدهی.': 'Track receivable and payable checks with reference IDs and smart alerts for upcoming due dates and debt limits.',
        'پرونده کارگر ارشد / پیمانکار و صورت‌حساب دوره‌ای:': 'Crew Lead / Contractor Statements:',
        'گزارش روزانه، هفتگی، ماهانه و سالانه با تفکیک تعداد و مبلغ ماشین‌ها (وانت، خاور، کامیون، جابه‌جایی)، ترازنامه ۵ خطی، پاداش/کسر خسارت و خروجی PNG/PDF با امضای لمسی.': 'Daily, weekly, monthly, and yearly statements with vehicle breakdown, 5-line ledger, bonuses/deductions, and signed PNG/PDF export.',
        'پرونده رانندگان و خریداران:': 'Drivers & Buyers CRM:',
        'کارنامه کامل سرویس‌ها، مانده طلب، پلاک ۴ بخشی ایران، تماس مستقیم و تکمیل خودکار فرم.': 'Full trip history, balances, license plates, one-tap calling, and smart form autocomplete.',
        'پرونده مرغداری‌ها و تحلیل کیفیت بار:': 'Poultry Farms & Quality Analysis:',
        'بررسی حجم بار ورودی و نرخ ضایعات (٪) هر مرغداری با شاخص رنگی کیفیت.': 'Monitor inbound volume and breakage rate (%) per farm with color-coded quality badges.',
        'صدور صورت‌حساب رسمی (PNG):': 'Official PNG Statements:',
        'ساخت فاکتور و صورت‌حساب شیک برای راننده یا خریدار مستقیم از داخل پرونده.': 'Generate crisp, shareable statements and invoices for drivers or buyers directly from their profile.',
        'کارت‌های ثبت ساختاریافته و ارسال تک‌بار:': 'Structured Load Cards & One-Tap Share:',
        'نمایش منظم مشخصات هر بار همراه با دکمه ارسال سریع (کارت PNG + متن + فایل اصلی عکس‌ها) با تفکیک حالت مدیر و مشتری.': 'Clean load summary cards with instant sharing (PNG card + text + full-res photos) and Owner vs. Customer financial toggle.',
        'رسید تحویل دیجیتال با پد امضای لمسی:': 'Digital Delivery Receipts with Touch Signature:',
        'امضا با انگشت دست برای انباردار و راننده/خریدار روی رسید PNG همراه با ذخیره امضای پیش‌فرض.': 'Capture finger signatures for warehouse keeper and driver/buyer right on PNG receipts with saved default signature.',
        'گزارش پایان روز کارفرما و نمودار روند:': 'Owner End-of-Day Report & Trend Charts:',
        'کارت تصویری PNG با عکس‌های روز + نمودار ۷ و ۳۰ روزه ورود، خروج و ضایعات.': 'Ultra-HD daily summary PNG with attached load photos plus 7-day and 30-day trend charts.',
        'جستجوی سراسری و فیلتر هوشمند تاریخچه:': 'Global Search & Smart History Filters:',
        'جستجوی آنی در کل اپ (ثبت‌ها، اشخاص، مالی) + فیلتر ۶ بخشی (با جابه‌جایی) و جمع لحظه‌ای.': 'Instant search across all records, contacts, and finance plus 6-way sticky history filters with live totals.',
        'خروجی PDF، اکسل CSV و کارت لوکیشن:': 'PDF Reports, Excel CSV & Location Cards:',
        'چاپ دوره‌ای همراه با گالری مستندات، ورود/خروج اکسل و ارسال کارت آدرس و لوکیشن انبار.': 'A4 period PDF printing with document photo gallery, CSV import/export, and shareable warehouse location cards.',
        'اجرای فوری آفلاین و حالت اپلیکیشن استاندارد (Standalone PWA):': 'Instant Offline & Standalone PWA:',
        'باز شدن در کسری از ثانیه بدون اینترنت (Cache-First) همراه با نشانگر زنده وضعیت آفلاین در هدر.': 'Launches in a fraction of a second without internet (Cache-First) with a live offline badge in the header.',
        'طراحی واکنش‌گرا و نوار ۵ بخشی اسکرولی:': 'Responsive Adaptive Layout:',
        'چیدمان بنتو، سایدبار دسکتاپ، منوهای Bottom Sheet موبایل و اسکرول افقی روان در فرم ثبت.': 'Bento dashboard grids, desktop sidebar, mobile bottom-sheet modals, and smooth swipeable entry tabs.',
        'احراز هویت ابری (Supabase) و قفل محلی:': 'Cloud Auth (Supabase) & Local Lock:',
        'امکان ثبت‌نام کاربران و تأیید/مدیریت دسترسی توسط مدیر کل در کنار قفل رمز عبور آفلاین.': 'Optional cloud signup with admin approval panel alongside an offline local password lock.',
        'دیتابیس امن و بکاپ مستقیم:': 'Safe Local DB & Direct Backup Share:',
        'ذخیره کامل عکس‌ها در IndexedDB، اشتراک مستقیم بکاپ JSON به پیام‌رسان‌ها و یادآور هوشمند بکاپ.': 'Stores all records and photos in IndexedDB with direct JSON backup sharing and smart backup reminders.',
        'ابزارهای داخلی و ۱۲ تم مدرن:': 'Built-In Tools & 12 Modern Themes:',
        'ویرایشگر آفلاین برش و چرخش عکس، تقویم شمسی هم‌تم و ۱۲ تم دارک و روشن یکپارچه با فونت وزیرمتن.': 'Offline photo cropper/rotator, themed dual calendar, and 12 dark & light Liquid Glass themes.',

        // Modals & Common Actions
        'بستن': 'Close',
        'انصراف': 'Cancel',
        'لغو': 'Cancel',
        'حذف': 'Delete',
        'ویرایش': 'Edit',
        'اصلاح': 'Fix',
        'بازنشانی': 'Reset',
        'پاک کردن': 'Clear',
        'تأیید و ذخیره': 'Confirm & Save',
        'ذخیره تغییرات': 'Save Changes',
        'بله، پاک‌سازی شود': 'Yes, Clear Everything',
        'بله، ثبت شود': 'Yes, Save Anyway',
        'لغو و اصلاح': 'Cancel & Fix',
        'انتخاب تاریخ شمسی': 'Select Date',
        'همه / پاک کردن': 'All / Clear',
        'انتخاب حرف پلاک ایران': 'Select Plate Letter',
        'حرف «ع» مخصوص خودروهای باری و عمومی در ابتدای لیست قرار دارد.': 'Letter "ع" for commercial trucks is placed first.',
        'مشاهده تصویر': 'View Photo',
        'ثبت خروج از قدیمی‌ترین پارت': 'Dispatch Oldest Batch',
        'به کارگران': 'To Crew',
        'به راننده مشخص': 'To Specific Driver',
        'پیمانکار / کارگر': 'Contractor / Crew',
        'انتخاب راننده': 'Select Driver',
        'مبلغ واریزی (تومان)': 'Payment Amount ($)',
        'پر کردن کل مانده بدهی': 'Fill Full Balance',
        'روش پرداخت': 'Payment Method',
        'کارت‌به‌کارت': 'Card Transfer',
        'نقدی': 'Cash',
        'شبا': 'Wire / ACH',
        'چک': 'Check',
        'عکس فیش واریزی': 'Payment Receipt Photo',
        'ذخیره واریزی': 'Save Payment',
        'بابت کارگران': 'For Crew',
        'بابت راننده مشخص': 'For Specific Driver',
        'مبلغ بدهی (تومان)': 'Debt Amount ($)',
        'بابت / دسته‌بندی': 'Category',
        'مانده قبلی': 'Opening Balance',
        'بارچینی/جابه‌جایی': 'Stacking / Move',
        'پاداش / اضافه‌کار': 'Bonus / Overtime',
        'کسر خسارت / جریمه': 'Deduction / Fine',
        'ذخیره بدهی دستی': 'Save Manual Debt',
        'نام و نام خانوادگی راننده': 'Driver Full Name',
        'نوع ماشین پیش‌فرض': 'Default Vehicle Type',
        'مدل ماشین پیش‌فرض': 'Default Vehicle Model',
        'ذخیره اطلاعات راننده': 'Save Driver',
        'پرونده راننده': 'Driver Profile',
        'ویرایش کامل رکورد': 'Edit Record',
        'تاریخ گزارش (شمسی)': 'Report Date',
        'ساعت گزارش': 'Report Time',
        'الان': 'Now',
        'توضیح تکمیلی اختیاری': 'Optional Note',
        'نمایش لیست و عکس‌های ثبت‌های امروز در تصویر گزارش': 'Include today’s entries & photos in PNG',
        'پیش‌نمایش کارت تصویری رسمی (PNG)': 'Official Report Card Preview (PNG)',
        'متن رسمی گزارش (قابل ویرایش قبل از ارسال)': 'Official Report Text (Editable)',
        'ارسال در شبکه‌های اجتماعی': 'Share via Apps',
        'ذخیره عکس (PNG)': 'Save PNG',
        'کپی متن گزارش': 'Copy Text',
        'کپی متن': 'Copy Text',
        'ویرایش و برش تصویر': 'Crop & Rotate Photo',
        'چرخش چپ': 'Rotate Left',
        'چرخش راست': 'Rotate Right',
        'آزاد': 'Free',
        '۴:۳': '4:3',
        '۳:۴ (برگه)': '3:4 (Doc)',
        '۱:۱ (مربع)': '1:1 (Square)',
        'جزئیات کامل ثبت': 'Record Details',
        'ارسال گزارش این بار': 'Share Load Report',
        'رسید تحویل با امضا': 'Signed Delivery Receipt',
        'ویرایش این ثبت': 'Edit Entry',
        'انتخاب گزینه': 'Select Option',
        'نام خریدار / شرکت': 'Buyer / Company Name',
        'شماره تماس': 'Phone Number',
        'ذخیره اطلاعات خریدار': 'Save Buyer',
        'پرونده خریدار': 'Buyer Profile',
        'هشدار موجودی منفی': 'Negative Stock Warning',
        'انتخاب بار مرتبط با ضایعات': 'Select Linked Load',
        'همه بارها': 'All Loads',
        'ورودی‌ها': 'Inbound',
        'خروجی‌ها': 'Outbound',
        'انتخاب انبار فعال': 'Select Active Warehouse',
        'انبار جدید': 'New Warehouse',
        'پروفایل شرکت': 'Business Profile',
        'لوگو یا تصویر کسب‌وکار': 'Business Logo',
        'انتخاب لوگو': 'Choose Logo',
        'نام رسمی شرکت': 'Company Name',
        'مدیرعامل / صاحب امضای مجاز': 'CEO / Authorized Signer',
        'نوع شرکت': 'Company Type',
        'شناسه ملی': 'Tax / National ID',
        'شماره ثبت': 'Registration #',
        'کد اقتصادی (اختیاری)': 'Economic Code (Optional)',
        'تلفن ثابت': 'Office Phone',
        'آدرس کامل': 'Full Address',
        'لینک لوکیشن (گوگل‌مپ / نشان / بلد)': 'Map Location URL (Google Maps)',
        'ایمیل (اختیاری)': 'Email (Optional)',
        'وب‌سایت (اختیاری)': 'Website (Optional)',
        'شبکه اجتماعی (اینستاگرام/تلگرام)': 'Social Handle (@username)',
        'شماره شبا / حساب (اختیاری)': 'Bank Account / IBAN (Optional)',
        'ذخیره پروفایل کسب‌وکار': 'Save Business Profile',
        'عکس پروفایل یا درب انبار (برای راهنمایی راننده)': 'Warehouse Entrance Photo',
        'انتخاب عکس': 'Choose Photo',
        'ظرفیت (کارتن)': 'Capacity (Cartons)',
        'نوع انبار / شرایط نگهداری': 'Storage Type',
        'سردخانه بالای صفر': 'Cold Storage',
        'انبار خنک': 'Cool Warehouse',
        'انبار معمولی': 'Standard Warehouse',
        'تردد آزاد': 'All Trucks',
        'فقط خاور/وانت': 'Box/Pickup Only',
        'نام مسئول انبار': 'Warehouse Manager',
        'شماره انباردار': 'Manager Phone',
        'شماره ثابت انبار': 'Warehouse Phone',
        'کد پستی انبار': 'ZIP / Postal Code',
        'ساعات پذیرش و تخلیه': 'Receiving Hours',
        'محدودیت تردد ماشین': 'Truck Access',
        'دارای باسکول در محل انبار': 'On-site Weighbridge Available',
        'آدرس دقیق انبار': 'Exact Warehouse Address',
        'لینک لوکیشن دقیق (گوگل‌مپ / نشان / بلد)': 'Exact Map Link (Google Maps)',
        'ذخیره اطلاعات انبار': 'Save Warehouse',
        'اشتراک‌گذاری پروفایل': 'Share Profile',
        'متن آماده ارسال (شامل لینک قابل کلیک لوکیشن)': 'Shareable Text (with clickable map link)',
        'چک دریافتی (طلب)': 'Receivable Check',
        'چک پرداختی (بدهی)': 'Payable Check',
        'طرف حساب (شخص/شرکت)': 'Counterparty',
        'تاریخ سررسید (شمسی)': 'Due Date',
        'شناسه صیادی (اختیاری)': 'Check # / Reference (Optional)',
        'توضیحات / بانک': 'Bank / Notes',
        'ذخیره چک / سررسید': 'Save Check',
        'رسید تحویل / حواله دیجیتال': 'Digital Delivery Receipt',
        'امضای انباردار': 'Keeper Signature',
        'امضای راننده / خریدار': 'Driver / Buyer Signature',
        'امضای کارگر ارشد': 'Crew Lead Signature',
        'متن خلاصه رسید': 'Receipt Summary Text',
        'ثبت امضای لمسی': 'Touch Signature',
        'با انگشت دست در این کادر امضا بزنید': 'Sign inside this box with your finger',
        'ذخیره به‌عنوان امضای پیش‌فرض من (انباردار)': 'Save as my default keeper signature',
        'حذف امضا': 'Remove',
        'تأیید امضا': 'Confirm',
        'انبارگردانی سریع و تطبیق موجودی': 'Quick Stocktake & Reconciliation',
        'موجودی ثبت‌شده در سیستم': 'System Recorded Stock',
        'موجودی واقعی شمارش‌شده کف انبار (کارتن)': 'Actual Physical Count (Cartons)',
        'توضیح انبارگردانی (اختیاری)': 'Stocktake Note (Optional)',
        'ثبت تطبیق و تراز موجودی': 'Apply Reconciliation',
        'تنظیم دستی نرخ ارز (تومان)': 'Manual FX Rates',
        'قیمت دلار آمریکا (تومان)': 'US Dollar Rate',
        'قیمت یورو (تومان)': 'Euro Rate',
        'قیمت لیر ترکیه (تومان)': 'Turkish Lira Rate',
        'دریافت آنلاین': 'Fetch Online',
        'ذخیره نرخ‌ها': 'Save Rates',
        'مشخصات کارگر ارشد / پیمانکار': 'Crew Lead / Contractor Details',
        'نام و نام خانوادگی پیمانکار': 'Contractor Full Name',
        'پیمانکار پیش‌فرض (کل بارها خودکار به حساب این نفر منظور شود)': 'Default Contractor (auto-assign loads)',
        'حساب‌های بانکی پیمانکار': 'Contractor Bank Accounts',
        'افزودن حساب': 'Add Account',
        'ذخیره مشخصات پیمانکار': 'Save Contractor',
        'ثبت اطلاعات حساب بانکی': 'Add Bank Account',
        'نام بانک (بانک‌های ایران)': 'Bank Name',
        'نام صاحب حساب (اختیاری — پیش‌فرض نام پیمانکار)': 'Account Holder (Optional)',
        'شماره کارت (۱۶ رقمی)': 'Card Number',
        'شماره شبا (۲۴ رقمی با IR)': 'IBAN / Routing',
        'ثبت این حساب بانکی': 'Save Bank Account',
        'انتخاب بانک': 'Select Bank',
        'کارگران (تیم انبار)': 'Warehouse Crew',
        'پیمانکار پیش‌فرض انبار': 'Default Warehouse Crew',
        'مشخصات کارگر ارشد': 'Crew Details',
        'ثبت واریزی / تسویه': 'Record Settlement',
        'پاداش / کسر خسارت': 'Bonus / Deduction',
        'ریز ماشین‌ها و واریزی‌های این دوره': 'Loads & Payments in This Period',
        'پیش‌نمایش صورت‌حساب تصویری رسمی (PNG)': 'Official Statement Preview (PNG)',
        'متن خلاصه صورت‌حساب (قابل ویرایش قبل از ارسال)': 'Statement Text (Editable)',
        'ارسال صورت‌حساب در شبکه‌های اجتماعی': 'Share Statement',
        'عکس PNG': 'Save PNG',
        'نمایش جزئیات مالی و هزینه‌ها (مخصوص مدیر و حسابدار)': 'Show financial details & costs (Owner/Accounting)',
        'نمایش عکس‌های مستندات در کارت تصویری': 'Include document photos in PNG card',
        'پیش‌نمایش کارت تصویری گزارش (PNG)': 'Report Card Preview (PNG)',
        'متن خلاصه گزارش (قابل ویرایش قبل از ارسال)': 'Report Summary Text (Editable)',
        'ارسال کارت تصویری + متن': 'Share PNG Card + Text',
        'ارسال متن + فایل اصلی عکس‌ها (کیفیت کامل)': 'Share Text + Full-Res Original Photos',
        'برش و چرخش': 'Crop & Rotate',
        'مشاهده': 'View',
        'رسید': 'Receipt',
        'ارسال': 'Share',
        'پروفایل': 'Profile',
        'تماس': 'Call',
        'صورت‌حساب': 'Statement',
        'تسویه شد': 'Settled',
        'طلبکار': 'Credit',
        'تنظیمات ذخیره شد': 'Settings saved',
        'ذخیره شد': 'Saved',
        'کپی شد': 'Copied to clipboard',
        'حذف شد': 'Deleted',
        'با موفقیت ثبت شد': 'Saved successfully',
        'تغییرات ذخیره شد': 'Changes saved',
        'باسکول اختصاصی': 'Private Weighbridge',
        'سردخانه دارد': 'Has Cold Storage',
        'کد یکتا / پروانه بهره‌برداری': 'Farm License / Permit #',
        'ظرفیت گله (قطعه)': 'Flock Capacity (Birds)',
        'تعداد سالن‌ها': 'Number of Houses',
        'تولید روزانه (کارتن)': 'Daily Output (Cartons)',
        'شماره پروانه کسب': 'Business License #',
        'ساعات کاری حجره': 'Operating Hours',
        'راه‌اندازی ثبت‌نام ابری رایگان (Supabase)': 'Free Cloud Auth Setup (Supabase)',
        'کپی کد SQL': 'Copy SQL Code',
        'تاریخ': 'Date',
        'تاریخ / ساعت': 'Date / Time',
        'تعداد': 'Qty',
        'ماشین': 'Vehicle',
        'عملیات': 'Operation',
        'وضعیت': 'Status',
        'طرف حساب': 'Counterparty',
        'مرغداری / فروشنده': 'Farm / Seller',
        'راننده و پلاک': 'Driver & Plate',
        'واریزی': 'Payment',
        'بدهی دستی': 'Manual Debt',
        // Placeholders
        'جستجو در کل اپ (راننده، پلاک، کارتن، حواله، مالی...)': 'Search everything (driver, plate, cartons, slip, finance...)',
        'فیلتر سریع در راننده، پلاک، خریدار، مرغداری، حواله، تاریخ...': 'Filter by driver, plate, buyer, farm, slip, date...',
        'جستجوی نام، موبایل یا پلاک راننده...': 'Search driver name, phone, or plate...',
        'جستجوی نام یا موبایل خریدار...': 'Search buyer name or phone...',
        'جستجوی نام مرغداری...': 'Search farm name...',
        'جستجوی نام، ایمیل یا موبایل کاربر...': 'Search user name, email, or phone...',
        'جستجو در راننده، پلاک، مرغداری، خریدار، تاریخ...': 'Search driver, plate, farm, buyer, date...',
        'جستجوی نام بانک (مثلاً ملت، ملی، سامان، بلو...)': 'Search bank name...',
        'نام راننده...': 'Driver name...',
        'نام انباردار': 'Manager name',
        'توضیحات تکمیلی...': 'Additional notes...',
        'شماره پیگیری یا توضیح...': 'Reference # or note...',
        'نام بانک یا بابت...': 'Bank or description...',
        'آدرس کامل برای ارسال به رانندگان...': 'Full address to share with drivers...',
        'آدرس، شرایط تسویه یا یادداشت...': 'Address, payment terms, or notes...',
        'استان، شهر، خیابان، پلاک...': 'State, city, street, suite...',
        'توضیحات قرارداد، تعداد نفرات معمول یا یادداشت...': 'Contract notes, typical crew size...',
        'توضیحات مانده قبلی یا کار انجام‌شده...': 'Opening balance or work details...',
        'شماره کارت، توضیحات مسیر و...': 'Account info, route notes...',
        'در صورت تفاوت با نام پیمانکار وارد کنید': 'Enter if different from contractor name',
        'ابتدا': 'Start',
        '۰ = غیرفعال': '0 = Disabled',
        'مثلاً ۱۷۱': 'e.g. 171',
        'مثلاً ۱۱.۵': 'e.g. 11.5',
        'مثلاً ۱,۲۵۰,۰۰۰': 'e.g. 45',
        'مثلاً نطنزی': 'e.g. Valley Farm',
        'مثلاً آقای صادقی یا شرکت مرغک': 'e.g. Fresh Foods LLC',
        'مثلاً ۱۴۰۵-۱۲۸': 'e.g. 2026-128',
        'مثلاً علی رضایی': 'e.g. John Miller',
        'مثلاً انبار تهران': 'e.g. North Warehouse',
        'مثلاً ۵,۰۰۰': 'e.g. 5,000',
        'مثلاً ۱۲۴۰': 'e.g. 1240',
        'مثلاً انبارگردانی پایان هفته': 'e.g. Weekend stocktake',
        'مثلاً: کل بار فردا صبح بارگیری می‌شود...': 'e.g. Remaining stock ships tomorrow morning...',
      
        // --- Simplified UI Copy (v8.10.10) ---
        'پیمانکار پیش‌فرض انبار': 'Default Contractor',
        'نام کاربری': 'Username',
        'ایمیل حساب کاربری': 'Account Email',
        'نمایش رمز عبور': 'Show password',
        'مخفی کردن رمز عبور': 'Hide password',
        'متصل به پارت': 'Linked to Lot',
        'پارت ورودی انبار': 'Warehouse Inbound Lot',
        'ثبت ورودی مستقیم': 'Direct Inbound Entry',
        'بدون نام مرغداری': 'No farm specified',
        'انتخاب بار ورودی مرجع': 'Select Reference Inbound Lot',
        'با انتخاب بار ورودی، تعداد کارتن، وزن کارتن، نوع بار و عکس‌های بار و باسکول به‌صورت خودکار پر می‌شوند (راننده، ماشین و پلاک مستقل می‌مانند).': 'Selecting an inbound lot auto-fills cartons, box weight, cargo type, and cargo/weighbridge photos (driver, vehicle, and plate stay independent).',
        'جستجو بر اساس مرغداری، تاریخ، نوع بار، راننده یا تعداد...': 'Search by farm, date, cargo type, driver, or cartons...',
        'موجودی‌دار (باقی‌مانده)': 'In Stock (Remaining)',
        'همه بارهای ورودی': 'All Inbound Lots',
        'جابجایی در انبار: بدون تغییر در موجودی انبار، فقط زحمت و هزینه کارگران (بر اساس تفکیک وانت، خاور یا کامیون) در حساب مالی و گزارش‌ها ثبت می‌شود.': 'Internal Warehouse Move: Does not change stock quantity; only records crew labor cost (by Pickup, Box Truck, or Semi) in accounting and reports.',
        'در حال آماده‌سازی انبار...': 'Preparing warehouse...',
        'کارفرمای کارگران': 'Crew Employer',
        'مدیریت و حسابداری': 'Owner & Accounting',
        'مدیر و حسابداری': 'Owner & Accounting',
        'حسابداری و تسویه': 'Accounting & Settlement',
        'لیست کارکرد و طلب': 'Work & Balance Sheet',
        'ثبت و گرفتن رسید امضادار راننده': 'Save & Get Signed Driver Receipt',
        'ثبت بار و باز شدن فوری رسید امضادار برای راننده': 'Save load and immediately open signed receipt for driver',
        'فیلتر': 'Filter',
        'فیلترهای تاریخچه': 'History Filters',
        'اجاره و هزینه‌های ثابت': 'Rent & Fixed Costs',
        'ثبت هزینه': 'Add Expense',
        '☑ انتخاب': '☑ Select',
        'ارسال لیست': 'Share List',
        'انتخاب چندتایی': 'Multi-Select',
        'انتخاب چندتایی برای گزارش': 'Multi-Select for Report',
        'وضعیت ملک': 'Property Ownership',
        'ملکی': 'Owned',
        'استیجاری': 'Leased / Rented',
        'نام موجر': 'Landlord Name',
        'نام مالک': 'Owner / Landlord Name',
        'موبایل موجر': 'Landlord Phone',
        'اجاره ماهانه': 'Monthly Rent',
        'روز سررسید (۱ تا ۳۰)': 'Due Day (1–30)',
        'رهن / پول پیش': 'Security Deposit',
        '۱× اجاره': '1× Rent',
        '۲× اجاره': '2× Rent',
        'شروع قرارداد': 'Lease Start',
        'پایان قرارداد': 'Lease End',
        'انتخاب تاریخ': 'Select Date',
        'بانک موجر': 'Landlord Bank',
        'کارت / حساب': 'Card / Account',
        'شماره کارت یا حساب': 'Card or account number',
        'شبا / IBAN': 'IBAN',
        'عکس قرارداد (اختیاری)': 'Contract Photo (Optional)',
        'انتخاب': 'Select',
        'رسید رسمی تحویل / دریافت بار': 'Official Load Delivery / Receipt Voucher',
        'امضای راننده / تحویل‌گیرنده': 'Driver / Receiver Signature',
        'عکس جلوی ماشین و راننده (پایین رسید)': 'Front Vehicle & Driver Photo (Bottom of Receipt)',
        'یک عکس جداگانه از جلوی ماشین (پلاک) و راننده بگیرید تا با کیفیت بالا در پایین رسید ثبت شود.': 'Take a separate photo of the vehicle front (plate) and driver to attach in high quality at the bottom of the receipt.',
        'متن رسمی رسید (تولید خودکار از اطلاعات ثبت)': 'Official Receipt Text (Auto-generated)',
        'بازسازی خودکار': 'Regenerate',
        'پیش‌نمایش کارت رسید (PNG)': 'Receipt Card Preview (PNG)',
        'متن آماده ارسال برای راننده و مدیریت': 'Ready-to-Share Text for Driver & Owner',
        'ارسال رسید (عکس + متن) برای راننده / مدیریت': 'Share Receipt (Image + Text)',
        'ارسال مستقیم واتساپ به راننده': 'Send Directly via WhatsApp to Driver',
        'کپی متن رسید': 'Copy Receipt Text',
        'تایید عملیات': 'Confirm Action',
        'تایید': 'Confirm',
        'گزارش کارفرمای کارگران': 'Crew Employer Report',
        'پیش‌نمایش کارت تصویری (PNG)': 'Visual Card Preview (PNG)',
        'متن گزارش (آماده ارسال)': 'Report Text (Ready to Share)',
        'ارسال برای کارفرمای کارگران': 'Share with Crew Employer',
        'ارسال هوشمند گالری': 'Smart Gallery Share',
        'خروجی PDF یکپارچه کل عکس‌ها': 'Export All Photos as Single PDF',
        'ارسال مستقیم دسته‌ای (۸تایی — سازگار با اندروید و تلگرام/واتساپ):': 'Batch Direct Share (8 per batch — Android & WhatsApp/Telegram friendly):',
        'ثبت اجاره / هزینه ثابت': 'Record Rent / Fixed Cost',
        'نوع هزینه': 'Expense Type',
        'تاریخ پرداخت': 'Payment Date',
        'عکس فیش / قبض': 'Receipt / Bill Photo',
        'ذخیره پرداخت': 'Save Payment',
        'مثلاً اجاره آذر یا برق سردخانه': 'e.g. Monthly rent or cold-room electricity',
        'گزارش لیست سرویس‌های کارگران': 'Crew Trips List Report',
        'متن لیست‌وار (آماده ارسال)': 'Itemized Text (Ready to Share)',
        'ذخیره PNG': 'Save PNG',
        'حواله اجاره انبار': 'Warehouse Rent Payment Voucher',
        'مبلغ اجاره': 'Rent Amount',
        'بابت ماه / توضیح': 'For Month / Note',
        'مثلاً اجاره آذرماه': 'e.g. December Rent',
        'گزارش دوره‌ای طرف‌حساب': 'Counterparty Periodic Statement',
        'نمایش مبالغ و مانده حساب (برای مدیر)': 'Show Amounts & Account Balance (Owner)',
        'روز و تاریخ': 'Day & Date',
        'متن گزارش (قابل ویرایش)': 'Report Text (Editable)',
        'ارسال گزارش (PNG + متن)': 'Share Report (PNG + Text)',
        'ارسال گزارش (عکس + متن)': 'Share Report (Image + Text)',
        'دوربین را روی برچسب QR بگیرید یا تصویر آن را انتخاب کنید.': 'Point the camera at the QR label or choose an image.',
        'موارد دلخواه را تیک بزنید': 'Check desired items',
        'گزارش اطلاع‌رسانی': 'Info Report',
        'گزارش انتخابی': 'Selected Items Report',
        'اطلاع‌رسانی (بدون حساب)': 'Info Only (No Balance)',
        'حواله حسابدار (با حساب)': 'Accountant Voucher (With Balance)',
        'توضیح / عنوان دلخواه (اختیاری)': 'Custom Title / Note (Optional)',
        'متن رسمی گزارش (مرتب‌شده بر اساس تاریخ)': 'Official Report Text (Sorted by Date)',
        'بکاپ سریع پایان شیفت (JSON)': 'Quick End-of-Shift Backup (JSON)',
        'بیت‌کوین (BTC) به دلار': 'Bitcoin (BTC) in USD',
        'اتریوم (ETH) به دلار': 'Ethereum (ETH) in USD',
        'ریپل (XRP) به دلار': 'Ripple (XRP) in USD',
        'ش': 'S',
        'ی': 'S',
        'د': 'M',
        'س': 'T',
        'چ': 'W',
        'پ': 'T',
        'ج': 'F',
        'اتصال به بار ورودی انبار': 'Link to Warehouse Inbound Lot',
        'اتصال به بار ورودی انبار مبدأ': 'Link to Source Inbound Lot',
        'اتصال جابجایی به بار ورودی انبار': 'Link Handling to Inbound Lot',
        'اختیاری • کپی خودکار تعداد، وزن و عکس‌ها': 'Optional • Auto-fills qty, weight & photos',
        'پارت مرجع متصل شد • راننده و پلاک مستقل می‌مانند': 'Reference lot linked • Driver & plate stay independent',
        'فهرست پارت‌ها': 'Browse Lots',
        'قطع اتصال': 'Unlink',
        'مبدأ / تأمین‌کننده': 'Origin / Supplier',
        'نوع بار و وزن کارتن': 'Cargo Type & Box Weight',
        'باقی‌مانده پارت': 'Remaining Lot Stock',
        'پیوست‌های خودکار': 'Auto-Attached Media',
        'بدون عکس پیوست': 'No attached photos',
        'دارای عکس بار/باسکول': 'Has cargo/weighbridge photo',
        'پیمانکار پیش‌فرض (کل بارها خودکار به حساب این نفر منظور شود)': 'Default Contractor',
        'جستجو در تاریخچه...': 'Search history...',
        'فیلتر سریع در راننده، پلاک، خریدار، مرغداری، حواله، تاریخ...': 'Search history...',
        'قیمت هر کارتن (اختیاری)': 'Unit Price (Opt.)',
        'قیمت فی هر کارتن (تومان — اختیاری جهت محاسبه سود و فاکتور)': 'Unit Price (Opt.)',
        'ایمیل مدیر کل': 'Admin Email',
        'ایمیل مدیر کل (Admin Email — دسترسی کامل به تأیید کاربران)': 'Admin Email',
        'تاریخ انقضا (اختیاری)': 'Expiry Date (Opt.)',
        'تاریخ انقضای پارت (اختیاری — جهت QR و کنترل ماندگاری)': 'Expiry Date (Opt.)',
        'جستجو در کل اپ...': 'Search app...',
        'جستجو در کل اپ (راننده، پلاک، کارتن، حواله، مالی...)': 'Search app...',
        'نمایش هزینه‌ها و مالی': 'Show Financials',
        'نمایش جزئیات مالی و هزینه‌ها (مخصوص مدیر و حسابدار)': 'Show Financials',
        'نمایش عکس‌ها در گزارش': 'Include Today Photos',
        'نمایش لیست و عکس‌های ثبت‌های امروز در تصویر گزارش': 'Include Today Photos',
        'جستجوی بار...': 'Search load...',
        'جستجو در راننده، پلاک، مرغداری، خریدار، تاریخ...': 'Search load...',
        'عکس درب انبار': 'Warehouse Photo',
        'عکس پروفایل یا درب انبار (برای راهنمایی راننده)': 'Warehouse Photo',
        'جستجوی بانک...': 'Search bank...',
        'جستجوی نام بانک (مثلاً ملت، ملی، سامان، بلو...)': 'Search bank...',
        'صاحب حساب (اختیاری)': 'Account Holder',
        'نام صاحب حساب (اختیاری — پیش‌فرض نام پیمانکار)': 'Account Holder',
        'متن صورت‌حساب': 'Statement Text',
        'متن خلاصه صورت‌حساب (قابل ویرایش قبل از ارسال)': 'Statement Text',
        'اندازه قلم': 'Font Size',
        'اندازه قلم و مقیاس نمایش (مناسب رزولوشن صفحه)': 'Font Size',
        'حساب بانکی راننده': 'Driver Bank Info',
        'اطلاعات حساب بانکی راننده (جهت پرداخت کرایه)': 'Driver Bank Info',
        'نام صاحب حساب (اختیاری — پیش‌فرض نام راننده)': 'Account Holder',
        'زوم صفحه': 'Page Zoom',
        'بزرگ‌نمایی و کوچک‌نمایی صفحه (Zoom In / Out)': 'Page Zoom',
        'ارسال بکاپ': 'Share Backup',
        'ارسال مستقیم بکاپ به تلگرام / واتساپ (Share)': 'Share Backup',
        'تنظیمات منطقه‌ای': 'Regional Settings',
        'تنظیمات بین‌المللی و منطقه‌ای (FA / EN / TR)': 'Regional Settings',
        'متن اشتراک‌گذاری': 'Share Text',
        'متن آماده ارسال (شامل لینک قابل کلیک لوکیشن)': 'Share Text',
        'ورود به پنل انبار': 'Sign in to CoopStock',
        'ورود یا ثبت‌نام برای دسترسی به پنل انبارداری': 'Sign in to CoopStock',
        'تراز مالی کل': 'Total Balance',
        'تراز مالی کل (با احتساب بدهی دستی و واریزی)': 'Total Balance',
        'متن گزارش': 'Report Text',
        'متن خلاصه گزارش (قابل ویرایش قبل از ارسال)': 'Report Text',
        'ذخیره به عنوان امضای پیش‌فرض': 'Save as default signature',
        'ذخیره به‌عنوان امضای پیش‌فرض من (انباردار)': 'Save as default signature',
        'پیش‌نمایش حواله': 'Payout Preview',
        'پیش‌نمایش حواله تصویری پرداخت کرایه (PNG)': 'Payout Preview',
        'متن رسمی گزارش (قابل ویرایش قبل از ارسال)': 'Report Text',
        'ارسال با عکس‌های اصلی': 'Share Original Photos',
        'ارسال متن + فایل اصلی عکس‌ها (کیفیت کامل)': 'Share Original Photos',
        'قفل هنگام ورود': 'Lock on Launch',
        'درخواست رمز عبور در زمان باز کردن برنامه': 'Lock on Launch',
        'شمارش واقعی (کارتن)': 'Actual Count',
        'موجودی واقعی شمارش‌شده کف انبار (کارتن)': 'Actual Count',
        'متن حواله': 'Payout Text',
        'متن رسمی ارسال به حسابدار (قابل ویرایش)': 'Payout Text',
        'لینک لوکیشن': 'Map Link',
        'لینک لوکیشن دقیق (گوگل‌مپ / نشان / بلد)': 'Map Link',
        'انتقال بین انبارها': 'Transfer',
        'انتقال بار بین انبارها (حواله انتقالی)': 'Transfer',
        'دمای سردخانه': 'Cold-Chain',
        'پایش دمای سردخانه و انبار (Cold-Chain)': 'Cold-Chain',
        'همگام‌سازی خودکار': 'Auto-Sync',
        'همگام‌سازی خودکار پس‌زمینه (Auto-Sync)': 'Auto-Sync',
        'تاریخچه تغییرات': 'Audit Log',
        'مشاهده تاریخچه تغییرات تیم (Audit Log)': 'Audit Log',
        'پیش‌نمایش صورت‌حساب': 'Statement Preview',
        'پیش‌نمایش صورت‌حساب تصویری رسمی (PNG)': 'Statement Preview',
        'تاریخچه تغییرات و حسابرسی (Audit Log)': 'Audit Log',
        'حواله کرایه راننده': 'Driver Payout',
        'ارسال اطلاعات پرداخت کرایه (حسابدار)': 'Driver Payout',
        'یادآور بکاپ': 'Backup Reminder',
        'فعال‌سازی یادآور هوشمند پشتیبان‌گیری': 'Backup Reminder',
        'همگام‌سازی ابری': 'Cloud Sync',
        'همگام‌سازی ابری داده‌ها (Cloud Sync)': 'Cloud Sync',
        'نمایش عکس‌ها در کارت': 'Include Photos',
        'نمایش عکس‌های مستندات در کارت تصویری': 'Include Photos',
        'جستجوی راننده...': 'Search driver...',
        'جستجوی نام، موبایل یا پلاک راننده...': 'Search driver...',
        'جستجوی کاربر...': 'Search user...',
        'جستجوی نام، ایمیل یا موبایل کاربر...': 'Search user...',
        'جابجایی': 'Move',
        'جابه‌جایی داخلی انبار (هزینه کارگر)': 'Move',
        'شماره پلاک': 'License Plate',
        'شماره پلاک (استاندارد ۴ بخشی ایران)': 'License Plate',
        'امانی و پالت': 'Pallets & Crates',
        'مدیریت امانی‌ها (پالت، سبد و کارتن)': 'Pallets & Crates',
        'سود و زیان': 'Profit & Loss',
        'تحلیل سود و زیان (ثبت‌های قیمت‌دار)': 'Profit & Loss',
        'بدهی‌های دستی': 'Manual Debts',
        'لیست بدهی‌های دستی و مانده‌های قبلی': 'Manual Debts',
        'ارسال صورت‌حساب': 'Share Statement',
        'ارسال صورت‌حساب در شبکه‌های اجتماعی': 'Share Statement',
        'سلامت حافظه': 'Storage Health',
        'سلامت حافظه دستگاه (Storage Health)': 'Storage Health',
        'دانلود همه عکس‌ها': 'Download All Photos',
        'دانلود یکجای فایل اصلی عکس‌ها (JPG)': 'Download All Photos',
        'اینجا امضا بزنید': 'Sign here',
        'با انگشت دست در این کادر امضا بزنید': 'Sign here',
        'مرا به خاطر بسپار': 'Remember me',
        'ماندن در حساب (فعال در حالت آفلاین)': 'Remember me',
        'قیمت فی هر کارتن (تومان — اختیاری)': 'Unit Price (Opt.)',
        'تراز مالی': 'Financial Balance',
        'تراز مالی واقعی (کارگر و رانندگان)': 'Financial Balance',
        'امانی‌های باز': 'Open Pallets',
        'مانده امانی نزد افراد (تسویه‌نشده)': 'Open Pallets',
        'ریز کارکرد دوره': 'Period Details',
        'ریز ماشین‌ها و واریزی‌های این دوره': 'Period Details',
        'سرور ابری (Supabase)': 'Cloud Server',
        'اتصال سرور ابری ثبت‌نام (Supabase)': 'Cloud Server',
        'لینک لوکیشن (گوگل‌مپ / نشان / بلد)': 'Map Link',
        'ثبت جابجایی': 'Save Move',
        'ثبت جابه‌جایی داخلی و هزینه کارگر': 'Save Move',
        'شماره حواله': 'Slip #',
        'شماره حواله / برگه خروج (اختیاری)': 'Slip #',
        'پیش‌نمایش گزارش': 'Report Preview',
        'پیش‌نمایش کارت تصویری گزارش (PNG)': 'Report Preview',
        'واریزی‌ها': 'Payments',
        'دفترچه واریزی‌ها و علی‌الحساب‌ها': 'Payments',
        'سبک‌سازی عکس‌ها': 'Clean Old Photos',
        'بایگانی و سبک‌سازی عکس‌های قدیمی': 'Clean Old Photos',
        'پیش‌نمایش کارت تصویری رسمی (PNG)': 'Report Preview',
        'نوع ماشین': 'Vehicle Type',
        'نوع ماشین (محاسبه خودکار کارگر)': 'Vehicle Type',
        'انبارگردانی': 'Stocktake',
        'انبارگردانی سریع و تطبیق موجودی': 'Stocktake',
        'نرخ‌ها و هشدارها': 'Rates & Alerts',
        'تنظیمات انبار، نرخ‌ها و هشدارها': 'Rates & Alerts',
        'تعداد کارتن (اختیاری)': 'Cartons (Opt.)',
        'تعداد کارتن جابجاشده (اختیاری)': 'Cartons (Opt.)',
        'کارگر مسئول': 'Assigned Crew',
        'پیمانکار / کارگر مسئول این بار': 'Assigned Crew',
        'انتخاب بار مرتبط': 'Select Load',
        'انتخاب بار ورودی / خروجی مرتبط': 'Select Load',
        'جستجوی خریدار...': 'Search buyer...',
        'جستجوی نام یا موبایل خریدار...': 'Search buyer...',
        'کارگران و پیمانکاران': 'Crew & Contractors',
        'کارگر ارشد / پیمانکاران انبار': 'Crew & Contractors',
        'مرغداری‌ها': 'Farms',
        'پرونده مرغداری‌ها و کیفیت بار': 'Farms',
        'ضایعات به مسئول': 'Waste by Party',
        'تحلیل ضایعات به تفکیک مسئولیت': 'Waste by Party',
        'نقش کاربری و پلن': 'Role & Plan',
        'سطح دسترسی (نقش کاربری) و پلن': 'Role & Plan',
        'ثبت‌نام': 'Sign Up',
        'ثبت‌نام و ارسال درخواست تأیید': 'Sign Up',
        'بدون تغییر (جابجایی)': 'No Change (Move)',
        'بدون تغییر (جابه‌جایی داخلی)': 'No Change (Move)',
        'توضیح (اختیاری)': 'Note (Opt.)',
        'توضیح برای حسابدار (اختیاری)': 'Note (Opt.)',
        'وضعیت سالن': 'Unit Note',
        'توضیح / وضعیت سالن (اختیاری)': 'Unit Note',
        'مشخصات پیمانکار': 'Contractor Info',
        'مشخصات کارگر ارشد / پیمانکار': 'Contractor Info',
        'سطل زباله (۷ روزه)': 'Trash (7 Days)',
        'سطل زباله و بازیابی (۷ روزه)': 'Trash (7 Days)',
        'متن رسمی گزارش (قابل ویرایش)': 'Report Text',
        'عکس بارنامه': 'Waybill Photo',
        'عکس حواله انتقالی / بارنامه': 'Waybill Photo',
        'پلاک استاندارد ۴ بخشی ایران': 'License Plate',
        'تاریخ انقضای پارت (اختیاری)': 'Expiry Date (Opt.)',
        'توضیح انبارگردانی (اختیاری)': 'Note (Opt.)',
        'صف خروج (FIFO)': 'FIFO Queue',
        'صف خروج بارهای موجود (FIFO)': 'FIFO Queue',
        'با عکس در PDF': 'Include Photos',
        'شامل عکس‌های مستندات در PDF': 'Include Photos',
        'نام پیمانکار': 'Contractor Name',
        'نام و نام خانوادگی پیمانکار': 'Contractor Name',
        'امنیت و ابر': 'Security & Cloud',
        'امنیت و مدیریت کاربران ابری': 'Security & Cloud',
        'راهنمای تصویری': 'Visual Guide',
        'آموزش تصویری و راهنمای جامع': 'Visual Guide',
        'پاک‌سازی کل داده‌ها': 'Clear All Data',
        'پاک‌سازی کامل اطلاعات انبار': 'Clear All Data',
        'ثبت انتقال': 'Save Transfer',
        'ثبت انتقال بار بین انبارها': 'Save Transfer',
        'بار مرتبط': 'Linked Load',
        'انتخاب بار مرتبط با ضایعات': 'Linked Load',
        'کسر از موجودی': 'Deduct Stock',
        'کسر خودکار از موجودی انبار': 'Deduct Stock',
        'بدهی دستی': 'Manual Debt',
        'ثبت بدهی دستی / مانده قبلی': 'Manual Debt',
        'همه انبارها': 'All Warehouses',
        'همه انبارها (نمای کل شرکت)': 'All Warehouses',
        'طرف حساب': 'Party',
        'طرف حساب (خریدار / راننده)': 'Party',
        'خریداران و مطالبات': 'Buyers & AR',
        'دیتابیس و مطالبات خریداران': 'Buyers & AR',
        'پشتیبان‌گیری و دیتا': 'Backup & Data',
        'پشتیبان‌گیری و پایگاه‌داده': 'Backup & Data',
        'تأیید کاربران': 'User Approval',
        'پنل مدیریت و تأیید کاربران': 'User Approval',
        'رسید دیجیتال': 'Digital Receipt',
        'رسید تحویل / حواله دیجیتال': 'Digital Receipt',
        'رمز عبور (حداقل ۶ رقم)': 'Password (6+ chars)',
        'رمز عبور (حداقل ۶ کاراکتر)': 'Password (6+ chars)',
        'انبار مقصد': 'To Warehouse',
        'انبار مقصد (دریافت‌کننده)': 'To Warehouse',
        'گزارش پایان روز': 'Daily Report',
        'گزارش پایان روز (کارفرما)': 'Daily Report',
        'گزارش کارگران': 'Crew Report',
        'گزارش و صورت‌حساب کارگران': 'Crew Report',
        'مقایسه انبارها': 'Warehouses',
        'جدول مقایسه‌ای کل انبارها': 'Warehouses',
        'رانندگان': 'Drivers',
        'دیتابیس و پرونده رانندگان': 'Drivers',
        'ضایعات به علت': 'Waste by Cause',
        'تحلیل ضایعات به تفکیک علت': 'Waste by Cause',
        'ارسال به حسابدار': 'Send to Accounting',
        'ارسال مستقیم برای حسابدار': 'Send to Accounting',
        'نام بانک': 'Bank Name',
        'نام بانک (بانک‌های ایران)': 'Bank Name',
        'شماره شبا (IBAN)': 'IBAN',
        'شماره شبا (۲۴ رقمی با IR)': 'IBAN',
        'رنگ لوگو': 'Logo Style',
        'حالت رنگ لوگوی بالای صفحه': 'Logo Style',
        'قفل محلی': 'Local Lock',
        'قفل محلی دستگاه (پشتیبان)': 'Local Lock',
        'ارسال گزارش': 'Share',
        'ارسال در شبکه‌های اجتماعی': 'Share',
        'نام راننده': 'Driver Name',
        'نام و نام خانوادگی راننده': 'Driver Name',
        'باسکول دارد': 'Has Weighbridge',
        'دارای باسکول در محل انبار': 'Has Weighbridge',
        'انبار مبدأ': 'From Warehouse',
        'انبار مبدأ (ارسال‌کننده)': 'From Warehouse',
        'برچسب QR': 'Batch QR',
        'برچسب QR رهگیری پارت بار': 'Batch QR',
        'گردش انبار': 'Stock Breakdown',
        'تفکیک موجودی و گردش دوره': 'Stock Breakdown',
        'پیمانکار جدید': 'Add Contractor',
        'افزودن / ویرایش پیمانکار': 'Add Contractor',
        'درباره CoopStock': 'About CoopStock',
        'درباره اپلیکیشن و سازنده': 'About CoopStock',
        'شماره حواله / برگه خروج': 'Slip #',
        'ثبت واریزی': 'Add Payment',
        'ثبت واریزی / علی‌الحساب': 'Add Payment',
        'موجودی سیستم': 'System Stock',
        'موجودی ثبت‌شده در سیستم': 'System Stock',
        'ثبت انبارگردانی': 'Apply Count',
        'ثبت تطبیق و تراز موجودی': 'Apply Count',
        'روند ورود و خروج': 'In/Out Trend',
        'نمودار روند ورود و خروج': 'In/Out Trend',
        'ارسال کارت و متن': 'Share Card + Text',
        'ارسال کارت تصویری + متن': 'Share Card + Text',
        'ایمیل': 'Email',
        'ایمیل (نام کاربری ورود)': 'Email',
        'ماشین و بار': 'Vehicle & Cargo',
        'مشخصات ماشین و نوع بار': 'Vehicle & Cargo',
        'وزن کارتن (کیلو)': 'Weight/Carton (kg)',
        'وزن هر کارتن (کیلوگرم)': 'Weight/Carton (kg)',
        'توضیحات تکمیلی اختیاری': 'Note (Opt.)',
        'مقایسه لحظه‌ای انبارها': 'Warehouses',
        'حساب بانکی جدید': 'Add Bank Account',
        'ثبت اطلاعات حساب بانکی': 'Add Bank Account',
        'تم و ظاهر': 'Theme & Display',
        'انتخاب تم رنگی (۱۲ تم)': 'Theme & Display',
        'ذخیره پروفایل': 'Save Profile',
        'ذخیره پروفایل کسب‌وکار': 'Save Profile',
        'ثبت ورود': 'Save Stock In',
        'ثبت ورود بار به انبار': 'Save Stock In',
        'ثبت خروج': 'Save Stock Out',
        'ثبت خروج بار از انبار': 'Save Stock Out',
        'نوع بار': 'Egg Type',
        'نوع بار (نوع تخم‌مرغ)': 'Egg Type',
        'مالی و طرف‌حساب': 'Party & Finance',
        'اطلاعات تکمیلی و مالی': 'Party & Finance',
        'کارکرد و مانده': 'Wages & Balance',
        'کارکرد، مبالغ و مانده': 'Wages & Balance',
        'اسکن QR': 'Scan QR',
        'اسکن QR و رهگیری پارت': 'Scan QR',
        'ماشین‌حساب': 'Calculator',
        'ماشین‌حساب سریع انبار': 'Calculator',
        'مبلغ پرداختی': 'Payout Amount',
        'مبلغ کرایه جهت پرداخت': 'Payout Amount',
        'ذخیره پیمانکار': 'Save Contractor',
        'ذخیره مشخصات پیمانکار': 'Save Contractor',
        'پروفایل کسب‌وکار': 'Business Profile',
        'پروفایل کسب‌وکار اصلی': 'Business Profile',
        'کل مانده': 'Full Balance',
        'پر کردن کل مانده بدهی': 'Full Balance',
        'ثبت دریافتی': 'Log Receipt',
        'ثبت دریافتی از خریدار': 'Log Receipt',
        'جستجوی مرغداری...': 'Search farm...',
        'جستجوی نام مرغداری...': 'Search farm...',
        'توضیح تکمیلی اختیاری': 'Note (Opt.)',
        'آمار ضایعات': 'Waste Stats',
        'آمار شکستگی و ضایعات': 'Waste Stats',
        'گردش امانی‌ها': 'Recent Moves',
        'آخرین گردش‌های امانی': 'Recent Moves',
        'شماره کارت': 'Card Number',
        'شماره کارت (۱۶ رقمی)': 'Card Number',
        'ذخیره راننده': 'Save Driver',
        'ذخیره اطلاعات راننده': 'Save Driver',
        'ذخیره خریدار': 'Save Buyer',
        'ذخیره اطلاعات خریدار': 'Save Buyer',
        'پر کردن کل مانده طلب': 'Full Balance',
        'ذخیره دریافتی': 'Save Receipt',
        'ذخیره دریافتی خریدار': 'Save Receipt',
        'ثبت ضایعات': 'Save Waste',
        'ثبت شکستگی و ضایعات': 'Save Waste',
        'وزن هر کارتن (کیلو)': 'Weight/Carton (kg)',
        'موجودی انبار': 'Warehouse Stock',
        'وضعیت لحظه‌ای انبار': 'Warehouse Stock',
        'دما (°C)': 'Temp (°C)',
        'دما (°C سانتی‌گراد)': 'Temp (°C)',
        'تحویل امانی': 'Given Out',
        'تحویل امانی (خروجی)': 'Given Out',
        'برگشت امانی': 'Returned',
        'برگشت امانی (ورودی)': 'Returned',
        'ارسال گزارش این بار': 'Share Load',
        'ذخیره انبار': 'Save Warehouse',
        'ذخیره اطلاعات انبار': 'Save Warehouse',
        'عکس ضایعات': 'Waste Photo',
        'عکس مستندات ضایعات': 'Waste Photo',
        'ضایعات عمومی': 'General Waste',
        'ضایعات عمومی انبار': 'General Waste',
        'گزارش کارفرما': 'Owner Report',
        'ارسال برای کارفرما': 'Owner Report',
        'ثبت دما': 'Log Temp',
        'ثبت ۲ ثانیه‌ای دما': 'Log Temp',
        'راننده جدید': 'Add Driver',
        'افزودن راننده ثابت': 'Add Driver',
        'خریدار جدید': 'Add Buyer',
        'افزودن خریدار ثابت': 'Add Buyer',
        'ذخیره حساب': 'Save Account',
        'ثبت این حساب بانکی': 'Save Account',
        'رسید امضادار': 'Signed Receipt',
        'رسید تحویل با امضا': 'Signed Receipt',
        'ثبت‌نام کاربر جدید': 'Sign Up',
        'پلاک ۴ بخشی ایران': 'License Plate',
        'موبایل راننده': 'Driver Phone',
        'شماره تماس راننده': 'Driver Phone',
        'توضیحات...': 'Notes...',
        'توضیحات تکمیلی...': 'Notes...',
        'رطوبت (٪)': 'Humidity (%)',
        'رطوبت (% اختیاری)': 'Humidity (%)',
        'بازیابی بکاپ': 'Restore Backup',
        'بازیابی بکاپ JSON': 'Restore Backup',
        'ویرایش ثبت': 'Edit Record',
        'ویرایش کامل رکورد': 'Edit Record',
        'پلاک': 'Plate',
        'شماره پلاک راننده': 'Plate',
        'عکس‌ها': 'Photos',
        'تصاویر و مستندات': 'Photos',
        'انبار': 'Warehouse',
        'انبار ثبت عملیات': 'Warehouse',
        'دانلود بکاپ': 'Download Backup',
        'دانلود بکاپ JSON': 'Download Backup',
        'ورود': 'Sign In',
        'ورود به اپلیکیشن': 'Sign In',
        'جابه‌جایی داخلی': 'Move',
        'مرتبط با بار': 'Linked Load',
        'مرتبط با یک بار': 'Linked Load',
        'فروشنده': 'Seller',
        'فروشنده / واسطه': 'Seller',
        'ماهانه': '30 Days',
        'ماهانه (۳۰ روز)': '30 Days',
        'جزئیات ثبت': 'Details',
        'جزئیات کامل ثبت': 'Details',
        'مستندات ضایعات': 'Waste Photo',
        'عکس فیش': 'Receipt Photo',
        'عکس فیش واریزی': 'Receipt Photo',
        'خروجی CSV': 'Export CSV',
        'خروجی اکسل CSV': 'Export CSV',
        'ویرایش': 'Edit',
        'ویرایش این ثبت': 'Edit',
        'برگه خروج': 'Dispatch Slip',
        'عکس برگه خروج': 'Dispatch Slip',
        'برچسب QR پارت': 'Batch QR',
        'هفتگی': '7 Days',
        'هفتگی (۷ روز)': '7 Days',
        'عکس بار': 'Cargo Photo',
        'عکس خود بار': 'Cargo Photo',
        'بارنامه': 'Waybill',
        'باسکول': 'Scale Slip',
        'عکس باسکول': 'Scale Slip',
        'جستجوی پیمانکار یا موبایل...': 'Search contractor or phone...',
        'همه سرویس‌ها': 'All Jobs',
        'تسویه یکجای بازه': 'Quick Settle Period',
        'عملکرد روزانه (۰ روز)': 'Daily Activity (0 days)',
        'حواله دستمزد کارگران': 'Crew Wages Payout',
        'حساب بانکی این پیمانکار هنوز ثبت نشده است.': 'No bank account saved for this contractor yet.',
        'ثبت حساب پیمانکار': 'Add Bank Info',
        'انتخاب حساب بانکی واریز': 'Select Bank Account',
        'مثلاً تسویه هفته جاری...': 'e.g. Weekly settlement...',
        'سرویس‌ها و بارهای کارگران': 'Crew Jobs & Loads',
        'جستجو در نوع ماشین، نوع بار، تاریخ یا پیمانکار...': 'Search vehicle, egg type, date, or contractor...',
        'جزئیات سرویس کارگر': 'Crew Job Details',
        'ارسال گزارش کارگری': 'Share Crew Report',
        'تغییر وضعیت تسویه': 'Toggle Paid Status',
        'ارسال گزارش سرویس کارگر': 'Share Crew Job Report',
        'نمایش دستمزد و وضعیت تسویه کارگر': 'Show crew labor cost & status',
        'نمایش عکس بار در کارت': 'Include cargo photo in card',
      };

      const PATTERNS = [
        [/^امروز:\s*(.+)$/, (_, d) => 'Today: ' + jalaliStrToGregStr(d)],
        [/^نرخ:\s*(.+)$/, (_, r) => 'Rate: ' + toEnDigits(r).replace('٪', '%')],
        [/^نرخ ضایعات:\s*(.+)$/, (_, r) => 'Waste Rate: ' + toEnDigits(r).replace('٪', '%')],
        [/^تفاوت:\s*(.+)$/, (_, r) => 'Diff: ' + translateText(r)],
        [/^معادل کل:\s*(.+)$/, (_, r) => 'Total Equiv: ' + translateText(r)],
        [/^انتخاب مدل\s+(.+):$/, (_, v) => 'Select ' + translateText(v) + ' Model:'],
        [/^(\d+|[۰-۹]+)\s*انبار$/, (_, n) => toEnDigits(n) + ' Warehouse' + (parseNum(n) === 1 ? '' : 's')],
        [/^(\d+|[۰-۹]+)\s*ثبت$/, (_, n) => toEnDigits(n) + ' Records'],
        [/^(\d+|[۰-۹]+)\s*سرویس$/, (_, n) => toEnDigits(n) + ' Trips'],
        [/^(\d+|[۰-۹]+)\s*بار$/, (_, n) => toEnDigits(n) + ' Loads'],
        [/^(\d+|[۰-۹]+)\s*روزه?$/, (_, n) => toEnDigits(n) + 'd'],
        [/^حساب بانکی\s*(\d+|[۰-۹]+)$/, (_, n) => 'Bank Account ' + toEnDigits(n)],
        [/^به نام:\s*(.+)$/, (_, name) => 'Holder: ' + name],
        [/^طلب:\s*(.+)$/, (_, amt) => 'Payable: ' + toEnDigits(amt)],
        [/^بدهی:\s*(.+)$/, (_, amt) => 'Unpaid: ' + translateText(amt)],
        [/^نتیجه:\s*(.+)$/, (_, rest) => 'Results: ' + translateText(rest)],
        [/^بروزرسانی\s+(.+)$/, (_, tm) => 'Updated ' + toEnDigits(tm)],
        [/^دستی\s+(.+)$/, (_, tm) => 'Manual ' + toEnDigits(tm)],
        [/^کش آفلاین\s+(.+)$/, (_, tm) => 'Offline Cache ' + toEnDigits(tm)],
        [/^قدیمی‌ترین بار \(FIFO\):\s*(.+)$/, (_, rest) => 'Oldest Batch (FIFO): ' + translateText(rest)],
        [/^مستندات تصویری\s*\((.+)\)$/, (_, n) => `Attached Photos (${toEnDigits(n)})`],
        [/^تطبیق انبارگردانی \(اضافه\)(.*)$/, (_, rest) => 'Stocktake Adjustment (Surplus)' + translateText(rest)],
        [/^تطبیق انبارگردانی \(کسری\)(.*)$/, (_, rest) => 'Stocktake Adjustment (Shortage)' + translateText(rest)],
        [/^دانلود عکس\s*\((.+)\)$/, (_, n) => `Download Photos (${toEnDigits(n)})`],
        [/^ارسال عکس‌ها\s*\((.+)\)$/, (_, n) => `Share Photos (${toEnDigits(n)})`],
        [/^برش و چرخش\s*—\s*(.+)$/, (_, rest) => 'Crop & Rotate — ' + translateText(rest)],
        [/^حواله\s+(.+)$/, (_, num) => 'Slip ' + toEnDigits(num)]
      ];

      // واژگان امن برای جایگزینی درون‌خطی با مرز کلمه فارسی (جلوگیری از خراب شدن اسامی مانند «نوروزی»)
      const BOUNDED_TOKENS = [
        ['ورود بار به انبار', 'Stock In'],
        ['خروج بار از انبار', 'Stock Out'],
        ['ثبت شکستگی و ضایعات', 'Breakage & Waste'],
        ['فروشنده / واسطه:', 'Seller / Broker:'],
        ['قدیمی‌ترین بار (FIFO):', 'Oldest Batch (FIFO):'],
        ['تطبیق انبارگردانی (اضافه)', 'Stocktake Adjustment (Surplus)'],
        ['تطبیق انبارگردانی (کسری)', 'Stocktake Adjustment (Shortage)'],
        ['انبارگردانی پایان روز', 'End-of-day stocktake'],
        ['انبار گردانی پایان روز', 'End-of-day stocktake'],
        ['ک/کارتن', 'kg/carton'],
        ['کیلو / کارتن', 'kg/carton'],
        ['مستندات تصویری', 'Attached Photos'],
        ['ثبت نشده', 'Not set'],
        ['(داخلی)', '(Internal)'],
        ['تراز کارگران', 'Crew Balance'],
        ['تراز رانندگان', 'Drivers Balance'],
        ['بدهی ثبت‌های بار:', 'From Loads:'],
        ['کرایه ثبت‌های بار:', 'From Freights:'],
        ['بدهی دستی / قبلی:', 'Manual / Opening:'],
        ['مجموع واریزی‌ها:', 'Total Payments:'],
        ['مانده طلب فعلی:', 'Current Payable:'],
        ['مانده خالص:', 'Net Balance:'],
        ['مانده قبلی', 'Opening Balance'],
        ['نرخ ضایعات:', 'Waste Rate:'],
        ['تعداد خروج:', 'Dispatches:'],
        ['پیمانکار پیش‌فرض', 'Default Contractor'],
        ['حساب بانکی', 'Bank Account'],
        ['شماره شبا', 'IBAN'],
        ['شماره کارت', 'Card #'],
        ['شماره حساب', 'Account #'],
        ['به نام:', 'Holder:'],
        ['از سوابق', 'From History'],
        ['پرونده کامل', 'Full Profile'],
        ['ثبت واریزی', 'Add Payment'],
        ['بدهی دستی', 'Manual Debt'],
        ['ثبت ثابت', 'Save Contact'],
        ['نتیجه:', 'Results:'],
        ['جمع:', 'Total:'],
        ['بدهی:', 'Unpaid:'],
        ['طلب:', 'Payable:'],
        ['سرویس:', 'Trips:'],
        ['وزن کل بار:', 'Total Cargo Weight:'],
        ['وزن کل:', 'Total Weight:'],
        ['وزن:', 'Weight:'],
        ['ورود:', 'In:'],
        ['خروج:', 'Out:'],
        ['ضایعات:', 'Waste:'],
        ['راننده:', 'Driver:'],
        ['خریدار:', 'Buyer:'],
        ['خریدار', 'Buyer'],
        ['حواله:', 'Slip:'],
        ['حواله', 'Slip'],
        ['دانلود عکس', 'Download Photos'],
        ['ایران', 'IR'],
        ['مرغداری:', 'Farm:'],
        ['واسطه:', 'Broker:'],
        ['پلاک:', 'Plate:'],
        ['حواله:', 'Slip:'],
        ['ماشین:', 'Vehicle:'],
        ['کارگر:', 'Labor:'],
        ['کرایه:', 'Freight:'],
        ['موجودی فعلی:', 'Current Stock:'],
        ['موجودی:', 'Stock:'],
        ['جمع کل:', 'Total:'],
        ['مانده:', 'Balance:'],
        ['علت:', 'Cause:'],
        ['مسئولیت:', 'Resp:'],
        ['خسارت:', 'Loss:'],
        ['قدیمی‌ترین بار:', 'Oldest batch:'],
        ['روز پیش', 'days ago'],
        ['روز در انبار', 'days in stock'],
        ['عدد تخم‌مرغ', 'eggs'],
        ['تخم‌مرغ', 'eggs'],
        ['تومان', '$'],
        ['کیلوگرم', 'kg'],
        ['کیلو', 'kg'],
        ['کارتن', 'cartons'],
        ['شانه', 'trays'],
        ['نامشخص', 'Unspecified'],
        ['تسویه شده', 'Paid'],
        ['تسویه', 'Paid'],
        ['بدهکار', 'Unpaid'],
        ['طلبکار', 'Credit'],
        ['ساده', 'Standard'],
        ['پرینت', 'Printed'],
        ['رسمی', 'Branded'],
        ['دوزرده', 'Double-Yolk'],
        ['زرده طلایی', 'Golden Yolk'],
        ['بسته‌بندی', 'Packaged'],
        ['وانت', 'Pickup'],
        ['خاور', 'Box Truck'],
        ['کامیون', 'Semi Truck'],
        ['کارت‌به‌کارت', 'Card Transfer'],
        ['نقدی', 'Cash'],
        ['انبار مرکزی', 'Main Warehouse'],
        ['کل انبارها', 'All Warehouses'],
        ['نمای کل شرکت', 'All Warehouses'],
        ['کارگران', 'Crew'],
        ['پیمانکار', 'Contractor'],
        ['واریزی', 'Payment'],
        ['ورود', 'In'],
        ['خروج', 'Out'],
        ['انتقال', 'Transfer'],
        ['جابه‌جایی', 'Move'],
        ['ضایعات', 'Waste'],
        ['سرویس', 'trips'],
        ['ثبت', 'records'],
        ['امروز', 'Today']
      ];

      function replaceBoundedFa(str, fa, en) {
        if (!str.includes(fa)) return str;
        const esc = fa.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // مرز دقیق: قبل و بعد از عبارت نباید حرف فارسی دیگری چسبیده باشد
        const rx = new RegExp(`(^|[^\\u0600-\\u06FF\\u200C\\u200D])${esc}(?=$|[^\\u0600-\\u06FF\\u200C\\u200D])`, 'g');
        return str.replace(rx, `$1${en}`);
      }

      const JALALI_DATE_RX = /(?:13|14|۱۳|۱۴)[0-9۰-۹]{2}\/[0-9۰-۹]{1,2}\/[0-9۰-۹]{1,2}/g;

      function fmtTranslatedCurrency(numStr) {
        const cleanN = toEnDigits(numStr);
        const sym = getCurrencySymbol();
        if (sym === '$') return '$' + cleanN;
        if (sym === '€') return '€' + cleanN;
        if (sym === '₺') return cleanN + ' ₺';
        return isTr() ? (cleanN + ' ₺') : ('$' + cleanN);
      }

      function translateText(str) {
        if (!str || !isLtr()) return str;
        const trimmed = str.trim();
        if (!trimmed) return str;

        // مسیر اختصاصی و کامل زبان ترکی (TR)
        if (isTr()) {
          const hasJalaliTr = JALALI_DATE_RX.test(trimmed);
          JALALI_DATE_RX.lastIndex = 0;
          const hasFaTr = /[\u0600-\u06FF۰-۹]/.test(trimmed);
          if (!hasFaTr && !hasJalaliTr) return str;

          if (typeof TR_EXACT !== 'undefined' && TR_EXACT[trimmed]) return str.replace(trimmed, TR_EXACT[trimmed]);
          if (typeof TR_PATTERNS !== 'undefined') {
            for (const [rx, fn] of TR_PATTERNS) {
              const m = trimmed.match(rx);
              if (m) return str.replace(trimmed, fn(...m));
            }
          }
          let wTr = trimmed;
          if (hasJalaliTr) {
            wTr = wTr.replace(JALALI_DATE_RX, (jd) => jalaliStrToGregStr(jd) || toEnDigits(jd));
          }
          if (!/[\u0600-\u06FF۰-۹]/.test(wTr)) return str.replace(trimmed, wTr);

          wTr = wTr
            .replace(/([0-9۰-۹.,]+)\s*ک\/کارتن/g, (_, n) => `${toEnDigits(n)} kg/koli`)
            .replace(/([0-9۰-۹.,]+)\s*کیلو(?:گرم)?\s*\/\s*کارتن/g, (_, n) => `${toEnDigits(n)} kg/koli`)
            .replace(/([0-9۰-۹.,]+)\s*روزه?(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)} gün`)
            .replace(/([0-9۰-۹.,]+)\s*بار(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)} yük`)
            .replace(/([0-9۰-۹.,]+)\s*سرویس(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)} sefer`)
            .replace(/([0-9۰-۹.,]+)\s*ثبت(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)} kayıt`)
            .replace(/([0-9۰-۹.,]+)\s*ک(?=$|[\s)|•,،.])/g, (_, n) => `${toEnDigits(n)} kg`)
            .replace(/([0-9۰-۹.,]+)\s*تن(?=$|[\s)|•,،.])/g, (_, n) => `${toEnDigits(n)} t`)
            .replace(/([0-9۰-۹.,]+)\s*(?:تومان|ت)(?=$|[\s)|•,،.])/g, (_, n) => fmtTranslatedCurrency(n));

          if (typeof TR_BOUNDED !== 'undefined') {
            for (const [fa, tr] of TR_BOUNDED) wTr = replaceBoundedFa(wTr, fa, tr);
          }
          wTr = toEnDigits(wTr).replace(/٪/g, '%').replace(/،/g, ',');
          return str.replace(trimmed, wTr);
        }

        // مسیر کامل زبان انگلیسی (EN)
        let working = trimmed;
        const hasJalali = JALALI_DATE_RX.test(working);
        JALALI_DATE_RX.lastIndex = 0;
        const hasFaChars = /[\u0600-\u06FF۰-۹]/.test(working);
        if (!hasFaChars && !hasJalali) return str;

        if (EXACT[working]) return str.replace(trimmed, EXACT[working]);
        for (const [rx, fn] of PATTERNS) {
          const m = working.match(rx);
          if (m) return str.replace(trimmed, fn(...m));
        }

        if (hasJalali) {
          working = working.replace(JALALI_DATE_RX, (jd) => jalaliStrToGregStr(jd) || toEnDigits(jd));
        }
        if (!/[\u0600-\u06FF۰-۹]/.test(working)) {
          return str.replace(trimmed, working);
        }

        // ۲. الگوهای عددی و واحدهای کوتاه امن (اولویت دقیق برای «ک/کارتن» و مبلغ ارزی پیش از واحدهای تکی)
        working = working
          .replace(/([0-9۰-۹.,]+)\s*ک\/کارتن/g, (_, n) => `${toEnDigits(n)} kg/carton`)
          .replace(/([0-9۰-۹.,]+)\s*کیلو(?:گرم)?\s*\/\s*کارتن/g, (_, n) => `${toEnDigits(n)} kg/carton`)
          .replace(/([0-9۰-۹.,]+)\s*روزه(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)}d`)
          .replace(/([0-9۰-۹.,]+)\s*روز(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)}d`)
          .replace(/([0-9۰-۹.,]+)\s*بار(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)} loads`)
          .replace(/([0-9۰-۹.,]+)\s*سرویس(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)} trips`)
          .replace(/([0-9۰-۹.,]+)\s*ثبت(?=$|[^\u0600-\u06FF])/g, (_, n) => `${toEnDigits(n)} records`)
          .replace(/([0-9۰-۹.,]+)\s*ک(?=$|[\s)|•,،.])/g, (_, n) => `${toEnDigits(n)} kg`)
          .replace(/([0-9۰-۹.,]+)\s*تن(?=$|[\s)|•,،.])/g, (_, n) => `${toEnDigits(n)} t`)
          .replace(/([0-9۰-۹.,]+)\s*(?:تومان|ت)(?=$|[\s)|•,،.])/g, (_, n) => fmtTranslatedCurrency(n));

        // ۳. جایگزینی دقیق واژگان با مرز کلمه فارسی (بدون آسیب به اسامی افراد مثل «نوروزی»)
        for (const [fa, en] of BOUNDED_TOKENS) {
          working = replaceBoundedFa(working, fa, en);
        }
        working = working.replace(/٪/g, '%').replace(/،/g, ',');
        working = toEnDigits(working);
        return str.replace(trimmed, working);
      }

      const origTextMap = new WeakMap();
      const lastAppliedMap = new WeakMap();
      const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA']);
      let observer = null;
      let isTranslating = false;
      let rafId = 0;

      function walkAndApply(root, toEnglish) {
        if (!root) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        let node;
        while ((node = walker.nextNode())) {
          const p = node.parentElement;
          if (!p || SKIP_TAGS.has(p.tagName) || p.closest('#sb-sql-code, #plate-letter-modal, .plate-letter-btn, #pwa-color-modal, [data-no-i18n]')) continue;
          if (toEnglish) {
            const cur = node.nodeValue || '';
            if (!cur.trim()) continue;
            const hasRelevant = /[\u0600-\u06FF۰-۹]/.test(cur) || /(?:13|14)[0-9]{2}\/[0-9]{1,2}\/[0-9]{1,2}/.test(cur);
            const prevOut = lastAppliedMap.get(node);
            if (!origTextMap.has(node) || (prevOut !== undefined && cur !== prevOut)) {
              if (hasRelevant) {
                origTextMap.set(node, cur);
              } else {
                origTextMap.delete(node);
                lastAppliedMap.delete(node);
              }
            }
            const src = origTextMap.get(node) || cur;
            const tr = translateText(src);
            if (tr !== cur) node.nodeValue = tr;
            lastAppliedMap.set(node, tr);
          } else {
            if (origTextMap.has(node)) {
              const orig = origTextMap.get(node);
              if (node.nodeValue !== orig) node.nodeValue = orig;
              lastAppliedMap.delete(node);
            }
          }
        }

        const els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : [];
        els.forEach(el => {
          ['placeholder', 'title', 'aria-label'].forEach(attr => {
            const val = el.getAttribute(attr);
            if (!val) return;
            const k = 'data-i18n-orig-' + attr;
            const lk = 'data-i18n-last-' + attr;
            if (toEnglish) {
              const hasRelAttr = /[\u0600-\u06FF۰-۹]/.test(val);
              const prevAttr = el.getAttribute(lk);
              if (!el.hasAttribute(k) || (prevAttr !== null && val !== prevAttr)) {
                if (hasRelAttr) {
                  el.setAttribute(k, val);
                } else {
                  el.removeAttribute(k);
                  el.removeAttribute(lk);
                }
              }
              const src = el.getAttribute(k) || val;
              const tr = translateText(src);
              if (tr !== val) el.setAttribute(attr, tr);
              el.setAttribute(lk, tr);
            } else if (el.hasAttribute(k)) {
              el.setAttribute(attr, el.getAttribute(k));
              el.removeAttribute(lk);
            }
          });
        });
      }

      function applyAll() {
        if (isTranslating) return;
        isTranslating = true;
        try {
          walkAndApply(document.body, isLtr());
          document.title = isTr()
            ? 'CoopStock — Akıllı Yumurta Deposu ve Finans (v8.10.10)'
            : (isEn()
              ? 'CoopStock — Smart Egg Warehouse & Finance (v8.10.10)'
              : 'CoopStock — مدیریت هوشمند انبار تخم‌مرغ (نسخه ۸.۱۰.۱۰)');
        } finally {
          isTranslating = false;
        }
      }

      function scheduleApply() {
        if (!isLtr() || isTranslating) return;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => { rafId = 0; applyAll(); });
      }

      function initObserver() {
        if (observer || !window.MutationObserver) return;
        observer = new MutationObserver(() => {
          if (isLtr() && !isTranslating) scheduleApply();
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
      }

      return { translateText, applyAll, initObserver };
    })();


    /* =========================================================================
       ۱۹. فاز ۱، ۲ و ۳ جامع: مطالبات خریداران، سطل زباله، دمو، پلاک بین‌المللی،
           همگام‌سازی ابری Supabase، نقش‌های کاربری، پلن Pro و زبان ترکی (TR) — نسخه ۸.۱۰.۱۰
       ========================================================================= */

    /* --- ۱. سطل زباله هوشمند ۷ روزه (Smart Trash & Restore) --- */
    function pruneOldTrash() {
      const cutoff = Date.now() - 7 * 86400000;
      state.trash = (state.trash || []).filter(x => x && (x.deletedAt || 0) >= cutoff).slice(0, 60);
    }
    function syncTrashBadge() {
      const cnt = (state.trash || []).length;
      const dot = document.getElementById('trash-count-dot');
      if (dot) {
        dot.textContent = fmtNum(cnt);
        dot.classList.toggle('hidden', cnt === 0);
      }
      const stEl = document.getElementById('set-trash-cnt');
      if (stEl) stEl.textContent = fmtNum(cnt);
    }
    async function moveToTrash(kind, data, label) {
      pruneOldTrash();
      state.trash.unshift({
        id: 'tr_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        kind,
        label: label || kind,
        deletedAt: Date.now(),
        data: JSON.parse(JSON.stringify(data))
      });
      if (state.trash.length > 60) state.trash = state.trash.slice(0, 60);
      await SafeDB.setKV('trash', state.trash);
      syncTrashBadge();
    }
    function openTrashModal() {
      pruneOldTrash();
      renderTrashModal();
      document.getElementById('trash-modal').classList.remove('hidden');
    }
    function renderTrashModal() {
      const box = document.getElementById('trash-list');
      if (!box) return;
      const list = state.trash || [];
      if (!list.length) {
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:18px;">${t('سطل زباله خالی است.', 'Trash is empty.', 'Çöp kutusu boş.')}</div>`;
        return;
      }
      box.innerHTML = list.map(item => {
        const dt = new Date(item.deletedAt || Date.now());
        const tm = `${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}`;
        return `<div class="tx-card tx-out">
          <div class="tx-info-grid">
            <div class="tx-info-cell full">
              <span class="tx-info-lbl">${t('آیتم حذف‌شده', 'Deleted Item', 'Silinen Öğe')} • <span class="ltr mono">${toFaDigits(tm)}</span></span>
              <span class="tx-info-val">${escapeHtml(item.label)}</span>
            </div>
          </div>
          <div class="tx-actions-bar">
            <button type="button" class="btn btn-xs btn-in" onclick="restoreTrashItem('${item.id}')">${t('بازیابی', 'Restore', 'Geri Yükle')}</button>
            <button type="button" class="btn btn-xs btn-out" style="margin-right:auto;" onclick="purgeTrashItem('${item.id}')">${t('حذف دائم', 'Delete Forever', 'Kalıcı Sil')}</button>
          </div>
        </div>`;
      }).join('');
    }
    async function restoreTrashItem(trashId) {
      const idx = (state.trash || []).findIndex(x => x.id === trashId);
      if (idx < 0) return;
      const item = state.trash[idx];
      if (item.kind === 'record') { state.records.unshift(item.data); await SafeDB.setKV('records', state.records); }
      else if (item.kind === 'payment') { state.payments.unshift(item.data); await SafeDB.setKV('payments', state.payments); }
      else if (item.kind === 'manualDebt') { state.manualDebts.unshift(item.data); await SafeDB.setKV('manualDebts', state.manualDebts); }
      else if (item.kind === 'cheque') { state.cheques.unshift(item.data); await SafeDB.setKV('cheques', state.cheques); }
      else if (item.kind === 'buyerReceipt') { state.buyerReceipts.unshift(item.data); await SafeDB.setKV('buyerReceipts', state.buyerReceipts); }
      state.trash.splice(idx, 1);
      await SafeDB.setKV('trash', state.trash);
      syncTrashBadge();
      buildAutocompleteIndex();
      renderDashboard(); renderHistory(); renderReports(); renderTrashModal();
      showToast(t('مورد با موفقیت بازیابی شد', 'Item restored successfully', 'Öğe başarıyla geri yüklendi'));
    }
    async function purgeTrashItem(trashId) {
      state.trash = (state.trash || []).filter(x => x.id !== trashId);
      await SafeDB.setKV('trash', state.trash);
      syncTrashBadge();
      renderTrashModal();
    }
    async function emptyTrash() {
      state.trash = [];
      await SafeDB.setKV('trash', state.trash);
      syncTrashBadge();
      renderTrashModal();
      showToast(t('سطل زباله تخلیه شد', 'Trash emptied', 'Çöp kutusu boşaltıldı'));
    }

    /* --- ۲. حسابداری و گزارش مطالبات خریداران (Buyers Accounts Receivable) --- */
    function openBuyerReceiptModal(buyerName, editId = '') {
      state.buyerRecModal = { id: editId || '', buyer: buyerName || '', method: 'کارت‌به‌کارت' };
      const existing = editId ? (state.buyerReceipts || []).find(x => x.id === editId) : null;
      document.getElementById('br-buyer').value = existing ? existing.buyer : buyerName;
      document.getElementById('br-amount').value = existing ? fmtNum(existing.amount) : '';
      document.getElementById('br-date').value = formatDateForUI(existing ? existing.date : getShamsiDateEn(0));
      document.getElementById('br-time').value = toFaDigits(existing ? existing.time : getNowTimeEn());
      document.getElementById('br-notes').value = existing ? (existing.notes || '') : '';
      state.buyerRecModal.method = existing ? (existing.method || 'کارت‌به‌کارت') : 'کارت‌به‌کارت';
      renderBuyerReceiptMethodGrid();
      document.getElementById('buyer-receipt-modal').classList.remove('hidden');
    }
    function renderBuyerReceiptMethodGrid() {
      const box = document.getElementById('br-method-grid');
      if (!box) return;
      box.innerHTML = PAYMENT_METHODS.map(m => `
        <button type="button" class="choice-btn ${state.buyerRecModal.method === m ? 'active' : ''}" style="min-height:34px;font-size:0.6875rem;" onclick="state.buyerRecModal.method='${m}';renderBuyerReceiptMethodGrid()">${m}</button>`).join('');
    }
    function fillBuyerDebtInReceipt() {
      const bName = document.getElementById('br-buyer')?.value || '';
      if (!bName) return;
      const st = calcBuyerStats(bName);
      document.getElementById('br-amount').value = fmtNum(Math.max(0, st.balance));
    }
    async function saveBuyerReceipt(ev) {
      ev.preventDefault();
      const buyer = document.getElementById('br-buyer').value.trim();
      const amount = Math.round(parseNum(document.getElementById('br-amount').value));
      if (!buyer || amount <= 0) return showToast(t('مبلغ معتبر وارد کنید', 'Enter a valid amount', 'Geçerli bir tutar girin'));
      const item = {
        id: state.buyerRecModal.id || ('brec_' + Date.now()),
        warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId,
        buyer,
        amount,
        date: normDateEn(document.getElementById('br-date').value),
        time: toEnDigits(document.getElementById('br-time').value.trim() || getNowTimeEn()),
        method: state.buyerRecModal.method || 'کارت‌به‌کارت',
        notes: document.getElementById('br-notes').value.trim()
      };
      const idx = (state.buyerReceipts || []).findIndex(x => x.id === item.id);
      if (idx >= 0) state.buyerReceipts[idx] = item; else state.buyerReceipts.unshift(item);
      bumpChangeCounter();
      await SafeDB.setKV('buyerReceipts', state.buyerReceipts);
      closeModal('buyer-receipt-modal');
      renderBuyersTab();
      showToast(t('دریافتی خریدار ذخیره شد', 'Buyer receipt saved', 'Alıcı tahsilatı kaydedildi'));
    }
    async function deleteBuyerReceipt(id) {
      const target = (state.buyerReceipts || []).find(x => x.id === id);
      if (target) await moveToTrash('buyerReceipt', target, `دریافتی ${target.buyer} (${fmtNum(target.amount)})`);
      state.buyerReceipts = (state.buyerReceipts || []).filter(x => x.id !== id);
      await SafeDB.setKV('buyerReceipts', state.buyerReceipts);
      renderBuyersTab();
      showToast(t('دریافتی به سطل زباله منتقل شد', 'Receipt moved to trash', 'Tahsilat çöp kutusuna taşındı'));
    }

    function openBuyersReceivablesReportModal(modeOverride) {
      state.buyersRep.mode = modeOverride || (state.buyerPayFilter === 'settled' ? 'settled' : 'owing');
      document.getElementById('buyers-report-modal').classList.remove('hidden');
      renderBuyersReceivablesReport();
    }
    function setBuyersReportMode(mode) {
      state.buyersRep.mode = mode || 'owing';
      renderBuyersReceivablesReport();
    }
    async function renderBuyersReceivablesReport() {
      const seq = ++state.buyersRep.renderSeq;
      const mode = state.buyersRep.mode || 'owing';
      const ltr = isLtr();
      ['owing', 'settled', 'all'].forEach(m => {
        const b = document.getElementById('buyr-m-' + m);
        if (!b) return;
        const cls = m === 'owing' ? 'btn-out' : (m === 'settled' ? 'btn-in' : 'btn-primary');
        b.className = 'btn btn-xs ' + (mode === m ? cls : 'btn-secondary');
      });
      const { owingList, settledList } = getFilteredBuyersList();
      const totalOwing = owingList.reduce((a, x) => a + x.st.balance, 0);
      const totalSettled = settledList.reduce((a, x) => a + x.st.totalReceived, 0);
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getActiveWhObj();
      const activeBuyItems = [
        ...(mode === 'owing' || mode === 'all' ? owingList : []),
        ...(mode === 'settled' || mode === 'all' ? settledList : [])
      ];
      const allBuyRecs = activeBuyItems.flatMap(x => x.st.recs || []);
      const buySpanTxt = allBuyRecs.length
        ? `${t('بازه سفارش‌ها:', 'Orders Period:', 'Sipariş Dönemi:')} ${formatActivityDateSpan(allBuyRecs)}`
        : t('بدون سفارش ثبت‌شده', 'No orders recorded', 'Sipariş yok');

      const kpiEl = document.getElementById('buyr-kpi-bar');
      if (kpiEl) {
        kpiEl.innerHTML = `
          <div class="kpi-card"><span class="kpi-label">${t('خریداران بدهکار', 'Owing Buyers', 'Borçlu Alıcılar')} (${fmtNum(owingList.length)})</span><span class="kpi-val mono" style="font-size:0.875rem;color:var(--out);">${fmtMoney(totalOwing, true)}</span></div>
          <div class="kpi-card"><span class="kpi-label">${t('وصول‌شده', 'Collected', 'Tahsil Edilen')} (${fmtNum(settledList.length)})</span><span class="kpi-val mono" style="font-size:0.875rem;color:var(--in);">${fmtMoney(totalSettled, true)}</span></div>`;
      }

      const title = mode === 'owing'
        ? t('گزارش مطالبات از خریداران (بدهکاران)', 'Buyers Receivables Report (Owing)', 'Alıcı Alacak Raporu (Borçlular)')
        : mode === 'settled'
          ? t('گزارش خریداران تسویه‌شده', 'Settled Buyers Report', 'Ödemesi Tamamlanan Alıcılar')
          : t('گزارش کامل مطالبات خریداران (تفکیک‌شده)', 'Buyers Receivables Summary (Split)', 'Alıcı Alacak Özeti (Ayrıştırılmış)');

      const lines = [`📋 ${title}`, `🏢 ${getBusinessFullTitle()} — ${getWarehouseFullTitle(wh)}`, `📅 ${buySpanTxt}`, '────────────────────'];
      if (mode === 'owing' || mode === 'all') {
        lines.push(`🔴 ${t('خریداران بدهکار', 'Owing Buyers', 'Borçlu Alıcılar')} (${fmtNum(owingList.length)}) — ${fmtMoney(totalOwing)}`);
        owingList.forEach((it, idx) => {
          const cInfo = formatCargoBreakdown(it.st.cargoMap, it.st.totalCartons, ltr);
          const bSpan = it.st.recs?.length ? formatActivityDateSpan(it.st.recs) : '';
          lines.push(`${fmtNum(idx + 1)}. ${it.name}${bSpan ? ' | ' + t('سفارش:', 'Order:', 'Sipariş:') + ' ' + bSpan : ''}${cInfo ? ' | ' + cInfo : ''} | ${t('مانده:', 'Due:', 'Kalan:')} ${fmtMoney(it.st.balance)}`);
        });
      }
      if (mode === 'all') lines.push('────────────────────');
      if (mode === 'settled' || mode === 'all') {
        lines.push(`🟢 ${t('خریداران تسویه‌شده', 'Settled Buyers', 'Ödemesi Tamamlananlar')} (${fmtNum(settledList.length)}) — ${fmtMoney(totalSettled)}`);
        settledList.forEach((it, idx) => {
          const cInfo = formatCargoBreakdown(it.st.cargoMap, it.st.totalCartons, ltr);
          const bSpan = it.st.recs?.length ? formatActivityDateSpan(it.st.recs) : '';
          lines.push(`${fmtNum(idx + 1)}. ${it.name}${bSpan ? ' | ' + t('سفارش:', 'Order:', 'Sipariş:') + ' ' + bSpan : ''}${cInfo ? ' | ' + cInfo : ''} | ${t('وصول:', 'Paid:', 'Alınan:')} ${fmtMoney(it.st.totalReceived)}`);
        });
      }
      const txtEl = document.getElementById('buyr-text');
      if (txtEl) txtEl.value = lines.join('\n');
      state.buyersRep.filename = buildExportFileName('Buyers-Report', 'png');

      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border-strong').trim() || 'rgba(148,163,184,0.28)',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inCol: cs.getPropertyValue('--in').trim() || '#34d399',
        outCol: cs.getPropertyValue('--out').trim() || '#fb7185'
      };
      const fontBase = ltr ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 42, innerW = W - pad * 2, rowH = 84;
      const showOw = mode === 'owing' || mode === 'all', showSet = mode === 'settled' || mode === 'all';
      let H = 36 + 136 + 22 + 96 + 24;
      if (showOw) H += 48 + Math.max(1, owingList.length) * (rowH + 8) + 20;
      if (showSet) H += 48 + Math.max(1, settledList.length) * (rowH + 8) + 20;
      H += 112;
      const avImg = await loadCanvasImage(bp.logo || '');
      if (seq !== state.buyersRep.renderSeq) return;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = mode === 'owing' ? C.outCol : (mode === 'settled' ? C.inCol : C.accent);
      ctx.fillRect(0, 0, W, 9);

      const xPrimary = ltr ? pad + 126 : W - pad - 126;
      const alignPrimary = ltr ? 'left' : 'right';
      const alignOpposite = ltr ? 'right' : 'left';
      let y = 34;

      drawRoundRect(ctx, pad, y, innerW, 136, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
      const logoX = ltr ? pad + 20 : W - pad - 110;
      if (avImg) drawCoverImage(ctx, avImg, logoX, y + 23, 90, 90, 18);
      else drawRoosterLogoCanvas(ctx, logoX + 5, y + 24, 0.72, C.accent);
      ctx.textAlign = alignPrimary;
      ctx.fillStyle = C.text; ctx.font = `800 28px ${fontBase}`;
      ctx.fillText(title, xPrimary, y + 52);
      ctx.fillStyle = C.muted; ctx.font = `700 19px ${fontBase}`;
      ctx.fillText(`${getBusinessFullTitle()} • ${getWarehouseFullTitle(wh)}  |  ${buySpanTxt}`, xPrimary, y + 95);
      y += 158;

      const boxW = (innerW - 18) / 2;
      const drawKpi = (x, ttl, val, col) => {
        drawRoundRect(ctx, x, y, boxW, 92, 18);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
        ctx.fillText(ttl, x + boxW / 2, y + 32);
        ctx.fillStyle = col; ctx.font = `800 27px ${fontBase}`;
        ctx.fillText(val, x + boxW / 2, y + 66);
      };
      drawKpi(pad, t(`بدهکاران (${fmtNum(owingList.length)})`, `Owing (${owingList.length})`, `Borçlu (${owingList.length})`), fmtMoney(totalOwing), C.outCol);
      drawKpi(pad + boxW + 18, t(`وصول‌شده (${fmtNum(settledList.length)})`, `Collected (${settledList.length})`, `Tahsil (${settledList.length})`), fmtMoney(totalSettled), C.inCol);
      y += 116;

      const drawSec = (secTitle, list, isOw) => {
        const col = isOw ? C.outCol : C.inCol;
        ctx.textAlign = alignPrimary;
        ctx.fillStyle = col; ctx.font = `800 22px ${fontBase}`;
        ctx.fillText(secTitle, ltr ? pad + 6 : W - pad - 6, y + 20);
        y += 42;
        if (!list.length) {
          drawRoundRect(ctx, pad, y, innerW, rowH, 14);
          ctx.fillStyle = C.surface; ctx.fill();
          ctx.strokeStyle = C.border; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillStyle = C.muted; ctx.font = `700 18px ${fontBase}`;
          ctx.fillText(t('موردی ثبت نشده است', 'No entries recorded', 'Kayıt bulunamadı'), W / 2, y + rowH / 2);
          y += rowH + 22;
          return;
        }
        list.forEach((it, idx) => {
          drawRoundRect(ctx, pad, y, innerW, rowH, 14);
          ctx.fillStyle = C.surface; ctx.fill();
          ctx.strokeStyle = C.border; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = col;
          ctx.fillRect(ltr ? pad : W - pad - 7, y + 10, 7, rowH - 20);
          const nameX = ltr ? pad + 22 : W - pad - 22;
          const amtX = ltr ? W - pad - 20 : pad + 20;
          const cInfo = formatCargoBreakdown(it.st.cargoMap, it.st.totalCartons, ltr);
          const bSpan = it.st.recs?.length ? formatActivityDateSpan(it.st.recs) : '';
          const buySub = [bSpan ? `${t('سفارش:', 'Order:', 'Sipariş:')} ${bSpan}` : '', cInfo || `${fmtNum(it.st.totalOrders)} ${t('سفارش', 'orders', 'sipariş')}`].filter(Boolean).join('  •  ');
          ctx.textAlign = alignPrimary;
          ctx.fillStyle = C.text; ctx.font = `800 20px ${fontBase}`;
          ctx.fillText(`${fmtNum(idx + 1)}. ${it.name}`, nameX, y + 26);
          ctx.fillStyle = C.accent; ctx.font = `700 15.5px ${fontBase}`;
          ctx.fillText(buySub, nameX, y + 54);
          ctx.textAlign = alignOpposite;
          ctx.fillStyle = col; ctx.font = `800 21px ${fontBase}`;
          ctx.fillText(isOw ? fmtMoney(it.st.balance) : fmtMoney(it.st.totalReceived), amtX, y + rowH / 2);
          y += rowH + 8;
        });
        y += 14;
      };
      if (showOw) drawSec(t('خریداران بدهکار', 'Owing Buyers', 'Borçlu Alıcılar'), owingList, true);
      if (showSet) drawSec(t('خریداران تسویه‌شده', 'Settled Buyers', 'Ödemesi Tamamlananlar'), settledList, false);

      if (typeof drawCoopStockViralQrFooter === 'function') {
        drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, t('گزارش وضعیت خریداران', 'Buyers Status Report', 'Alıcı Durum Raporu'), bp.name || '');
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 15px ${fontBase}`;
        ctx.fillText(`CoopStock v8.10.10 — ${bp.name || 'Smart Egg Warehouse'}`, W / 2, H - 24);
      }

      const dataUrl = canvas.toDataURL('image/png');
      state.buyersRep.dataUrl = dataUrl;
      const imgEl = document.getElementById('buyr-preview-img');
      if (imgEl) imgEl.src = dataUrl;
      canvas.toBlob(b => { if (seq === state.buyersRep.renderSeq) state.buyersRep.blob = b; }, 'image/png');
    }
    async function shareBuyersReport() {
      const text = document.getElementById('buyr-text')?.value || '';
      const blob = state.buyersRep.blob || (state.buyersRep.dataUrl ? dataUrlToBlob(state.buyersRep.dataUrl) : null);
      try {
        if (blob && navigator.share) {
          const file = new File([blob], state.buyersRep.filename, { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({ title: 'CoopStock Buyers Report', text, files: [file] });
            return;
          }
        }
        if (navigator.share) { await navigator.share({ title: 'CoopStock Buyers Report', text }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      downloadBuyersReportPng(); copyBuyersReportText();
    }
    function downloadBuyersReportPng() {
      if (!state.buyersRep.dataUrl) return;
      const a = document.createElement('a'); a.href = state.buyersRep.dataUrl; a.download = buildExportFileName('Buyers-Report', 'png'); a.click();
      showToast(t('تصویر گزارش مطالبات ذخیره شد', 'Buyers report PNG saved', 'Alıcı raporu PNG kaydedildi'));
    }
    function copyBuyersReportText() {
      copyTextToClipboard(document.getElementById('buyr-text')?.value || '', t('متن گزارش کپی شد', 'Report text copied', 'Rapor metni kopyalandı'));
    }

    /* --- ۳. خوش‌آمدگویی و داده‌های آزمایشی (Onboarding + Demo Data) --- */
    function renderOnboardingCard() {
      const el = document.getElementById('dash-onboarding-card');
      if (!el) return;
      const show = (state.records.length === 0) && !state.settings.demoDismissed;
      el.classList.toggle('hidden', !show);
    }
    async function dismissOnboarding() {
      state.settings.demoDismissed = true;
      await SafeDB.setKV('settings', state.settings);
      renderOnboardingCard();
    }
    async function loadDemoData() {
      const whId = state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId;
      const today = getShamsiDateEn(0), yest = getShamsiDateEn(-1), d2 = getShamsiDateEn(-2);
      const demoRecs = [
        { id: 'demo_r1', isDemo: true, op: 'in', warehouseId: whId, date: d2, time: '08:30', qty: 180, cargo: 'ساده', weight: '11.5', vehicleCat: 'khavar', vehicleBrand: 'Isuzu', driver: 'نوروزی', plate: '۲۷ ع ۷۱۱ ایران ۷۸', farm: 'مرغداری طلایی', seller: '', buyer: '', unitPrice: 1100000, totalPrice: 198000000, workerCost: 3000000, workerPaid: false, freightCost: 14500000, freightPaid: false, notes: 'بار آزمایشی دمو', photoKeys: {} },
        { id: 'demo_r2', isDemo: true, op: 'in', warehouseId: whId, date: yest, time: '10:15', qty: 160, cargo: 'پرینت', weight: '11.8', vehicleCat: 'khavar', vehicleBrand: 'Hyundai', driver: 'یزدی', plate: '۷۸ ع ۲۵۹ ایران ۹۵', farm: 'مرغداری سبز', seller: '', buyer: '', unitPrice: 1150000, totalPrice: 184000000, workerCost: 3000000, workerPaid: true, freightCost: 12000000, freightPaid: false, notes: 'بار آزمایشی دمو', photoKeys: {} },
        { id: 'demo_r3', isDemo: true, op: 'out', warehouseId: whId, date: today, time: '13:40', qty: 95, cargo: 'ساده', weight: '11.5', vehicleCat: 'van', vehicleBrand: 'NISSAN', driver: 'احمدی', plate: '۹۷ ع ۵۴۴ ایران ۴۷', farm: '', seller: '', buyer: 'پخش برکت', unitPrice: 1250000, totalPrice: 118750000, workerCost: 1500000, workerPaid: false, freightCost: 0, freightPaid: true, notes: 'فروش آزمایشی دمو', photoKeys: {} },
        { id: 'demo_r4', isDemo: true, op: 'waste', warehouseId: whId, date: today, time: '15:00', qty: 1.5, totalEggs: 270, cargo: 'ساده', weight: '11.5', farm: 'مرغداری طلایی', wasteReason: 'حمل‌ونقل', wasteResp: 'راننده', wasteLoss: 1650000, deductStock: true, notes: 'ضایعات آزمایشی دمو', photoKeys: {} }
      ];
      const demoReceipts = [
        { id: 'demo_br1', isDemo: true, warehouseId: whId, buyer: 'پخش برکت', amount: 50000000, date: today, time: '16:00', method: 'کارت‌به‌کارت', notes: 'علی‌الحساب دمو' }
      ];
      state.records = [...demoRecs, ...state.records.filter(r => !r.isDemo)];
      state.buyerReceipts = [...demoReceipts, ...(state.buyerReceipts || []).filter(r => !r.isDemo)];
      await Promise.all([SafeDB.setKV('records', state.records), SafeDB.setKV('buyerReceipts', state.buyerReceipts)]);
      buildAutocompleteIndex();
      renderOnboardingCard(); renderDashboard(); renderHistory(); renderReports(); renderSettings();
      showToast(t('داده‌های آزمایشی با موفقیت بارگذاری شد', 'Demo data loaded!', 'Demo veriler yüklendi!'));
    }
    async function clearDemoData() {
      const before = state.records.length + (state.buyerReceipts || []).length;
      state.records = state.records.filter(r => !r.isDemo);
      state.buyerReceipts = (state.buyerReceipts || []).filter(r => !r.isDemo);
      const removed = before - (state.records.length + state.buyerReceipts.length);
      if (!removed) return showToast(t('داده آزمایشی فعالی وجود ندارد', 'No demo data found', 'Demo veri bulunamadı'));
      await Promise.all([SafeDB.setKV('records', state.records), SafeDB.setKV('buyerReceipts', state.buyerReceipts)]);
      buildAutocompleteIndex();
      renderOnboardingCard(); renderDashboard(); renderHistory(); renderReports(); renderSettings();
      showToast(t('داده‌های آزمایشی پاک شدند', 'Demo data cleared', 'Demo veriler temizlendi'));
    }

    /* --- ۴. پلاک بین‌المللی و تنظیمات منطقه‌ای (فاز ۲) --- */
    function isIntlPlateMode() {
      const m = state?.settings?.plateMode || 'auto';
      if (m === 'intl') return true;
      if (m === 'iran') return false;
      return isLtr();
    }
    function syncIntlPlateInput(prefix, el) {
      const hid = document.getElementById(prefix + '-plate');
      if (hid && el) hid.value = el.value.trim();
    }
    function syncPlateModeUI() {
      const mode = getActivePlateMode();
      ['f', 'e', 'df'].forEach(p => {
        const irBox = document.getElementById(p + '-pl-2')?.closest('.plate-box');
        const trBox = document.getElementById(p + '-plate-tr-box');
        const intlEl = document.getElementById(p + '-plate-intl');
        const hid = document.getElementById(p + '-plate');
        if (irBox) irBox.classList.toggle('hidden', mode !== 'iran');
        if (trBox) trBox.classList.toggle('hidden', mode !== 'turkey');
        if (intlEl) {
          intlEl.classList.toggle('hidden', mode !== 'intl');
          if (mode === 'intl' && hid && !intlEl.value && hid.value) intlEl.value = hid.value;
        }
      });
      const fxCard = document.getElementById('fx-strip-card');
      if (fxCard) fxCard.classList.remove('hidden');
      if (typeof renderWarehouseSwitcherBar === 'function') renderWarehouseSwitcherBar();
      applyRegionalFieldLabels();
    }

    function applyRegionalFieldLabels() {
      const l = getAppLang();
      const setLbl = (id, fa, en, tr) => {
        const el = document.getElementById(id);
        if (el) el.textContent = l === 'tr' ? tr : (l === 'en' ? en : fa);
      };
      const setPh = (id, fa, en, tr) => {
        const el = document.getElementById(id);
        if (el) el.placeholder = l === 'tr' ? tr : (l === 'en' ? en : fa);
      };
      setLbl('df-bank-sec-title', 'حساب بانکی راننده', 'Driver Bank Info', 'Şoför Banka Bilgisi');
      setLbl('df-bank-name-lbl', 'نام بانک', 'Bank', 'Banka');
      setLbl('df-bank-holder-lbl', 'صاحب حساب (اختیاری)', 'Account Holder', 'Hesap Sahibi');
      setLbl('df-bank-card-lbl', 'شماره کارت', 'Card / Zelle', 'Kart No');
      setLbl('df-bank-acc-lbl', 'شماره حساب', 'Account #', 'Hesap No');
      setLbl('df-bank-iban-lbl', 'شماره شبا (IR)', 'IBAN / Routing', 'TR IBAN');
      setPh('df-bank-card', '6104-3378-xxxx-xxxx', 'Card or Zelle', '4543-xxxx-xxxx-xxxx');
      setPh('df-bank-iban', 'IR...', 'IBAN / Routing #', 'TR00 ...');
    }

    /* --- موتور حواله رسمی پرداخت کرایه راننده برای حسابدار (نسخه ۸.۱۰.۱۰) --- */
    function openDriverPayoutModal(driverName, recordId = '') {
      const name = String(driverName || '').trim();
      if (!name) return showToast(t('نام راننده مشخص نیست', 'Driver name is missing', 'Şoför adı eksik'));
      const reg = findRegisteredDriver(name);
      const st = calcDriverStats(name);
      const rec = recordId ? state.records.find(x => x && x.id === recordId) : null;

      state.driverPayout.driverName = name;
      state.driverPayout.recordId = recordId || '';

      const defaultAmt = rec
        ? (Number(rec.freightCost) || Math.max(0, st.balance))
        : (st.balance > 0 ? st.balance : (st.freightTotal || 0));

      document.getElementById('dpo-amount').value = defaultAmt > 0 ? fmtNum(defaultAmt) : '';
      document.getElementById('dpo-note').value = '';
      const hasBank = Boolean(reg && (reg.bankName || reg.bankCard || reg.bankAccount || reg.bankIban));
      document.getElementById('dpo-missing-bank-alert')?.classList.toggle('hidden', hasBank);

      document.getElementById('driver-payout-modal').classList.remove('hidden');
      renderDriverPayoutCard();
    }

    function editDriverBankFromPayout() {
      const name = state.driverPayout.driverName;
      const reg = findRegisteredDriver(name);
      closeModal('driver-payout-modal');
      openDriverFormModal(reg ? reg.id : '', name);
    }

    async function renderDriverPayoutCard() {
      const seq = ++state.driverPayout.renderSeq;
      setPreviewShimmer('dpo-preview-img', true);
      const name = state.driverPayout.driverName;
      const rec = state.driverPayout.recordId ? state.records.find(x => x && x.id === state.driverPayout.recordId) : null;
      const reg = findRegisteredDriver(name);
      const st = calcDriverStats(name);
      const bp = state.businessProfile || DEFAULT_BUSINESS_PROFILE;
      const wh = getActiveWhObj();
      const ltr = isLtr();
      const l = getAppLang();

      const amount = Math.round(parseNum(document.getElementById('dpo-amount')?.value || 0));
      const note = (document.getElementById('dpo-note')?.value || '').trim();
      const phone = getDriverPhone(name, rec?.driverPhone || '');
      const plate = rec?.plate || reg?.plate || st.lastPlate || '';

      // استخراج دقیق سرویس‌های مرتبط با حواله (اولویت با بارهای تسویه‌نشده، هرگز تاریخ روز ارسال جایگزین نمی‌شود)
      const unpaidFreightRecs = (st.recs || []).filter(r => r && r.op !== 'waste' && Number(r.freightCost) > 0 && !r.freightPaid);
      const targetRecs = rec
        ? [rec]
        : (unpaidFreightRecs.length ? unpaidFreightRecs : ((st.recs || []).length ? st.recs : (st.mds || [])));
      const sortedTargetRecs = targetRecs.slice().sort((a, b) =>
        normDateEn(a.date).localeCompare(normDateEn(b.date)) ||
        String(a.time || '').localeCompare(String(b.time || ''))
      );

      const dtStr = formatActivityDateSpan(sortedTargetRecs);

      let cargoStr = '';
      if (rec) {
        cargoStr = `${fmtQty(rec.qty || 0)} ${t('کارتن', 'cartons', 'koli')} (${translateCargoName(rec.cargo || 'ساده', ltr)})`;
      } else {
        const cargoRecs = sortedTargetRecs.filter(r => r && r.op && r.op !== 'waste');
        if (cargoRecs.length) {
          let subCartons = 0;
          const subMap = {};
          cargoRecs.forEach(r => {
            const q = Number(r.qty) || 0;
            subCartons += q;
            if (q > 0) {
              const ct = (r.cargo || 'ساده').trim() || 'ساده';
              subMap[ct] = (subMap[ct] || 0) + q;
            }
          });
          cargoStr = formatCargoBreakdown(subMap, subCartons, ltr) || `${fmtQty(subCartons)} ${t('کارتن', 'cartons', 'koli')}`;
        } else {
          cargoStr = formatCargoBreakdown(st.cargoMap, st.totalCartons, ltr) || `${fmtQty(st.totalCartons)} ${t('کارتن', 'cartons', 'koli')}`;
        }
      }

      const loadRecsOnly = sortedTargetRecs.filter(r => r && r.op);
      const tripsBreakdown = (!rec && loadRecsOnly.length > 1)
        ? loadRecsOnly.map(x => {
            const dShort = formatDateForUI(x.date);
            const opS = x.op === 'in' ? t('ورود', 'In', 'Giriş') : x.op === 'out' ? t('خروج', 'Out', 'Çıkış') : t('انتقال', 'Tr', 'Tr');
            return `${dShort} (${fmtQty(x.qty || 0)} ${t('کارتن', 'c', 'k')} ${opS})`;
          }).join(' • ')
        : '';

      const partyRef = rec
        ? [
            rec.farm ? `${t('مرغداری:', 'Farm:', 'Çiftlik:')} ${rec.farm}` : '',
            rec.buyer ? `${t('خریدار:', 'Buyer:', 'Alıcı:')} ${rec.buyer}` : '',
            rec.exitSlipNo ? `${t('برگ خروج:', 'Exit Slip:', 'Çıkış No:')} ${toFaDigits(rec.exitSlipNo)}` : ''
          ].filter(Boolean).join(' | ')
        : '';

      const title = t('درخواست پرداخت کرایه راننده (حواله حسابدار)', 'Driver Freight Payout Order (Accounting)', 'Şoför Nakliye Ödeme Talimatı (Muhasebe)');
      const rows = [
        [t('نام و نام خانوادگی', 'Driver Full Name', 'Ad Soyad'), name, false, false],
        [t('شماره تماس', 'Phone Number', 'Telefon'), phone ? toFaDigits(phone) : t('ثبت نشده', 'Not set', 'Kayıtlı değil'), false, false],
        ...(plate ? [[t('پلاک خودرو', 'License Plate', 'Araç Plakası'), formatPlateDisplay(plate, ltr), true, false]] : []),
        [t('تاریخ انجام بار', 'Load Activity Date', 'Sefer Tarihi'), dtStr, false, false],
        ...(tripsBreakdown ? [[t('ریز تاریخ بارها', 'Load Dates Breakdown', 'Sefer Tarih Dökümü'), tripsBreakdown, false, false]] : []),
        [t('تعداد کارتن و نوع بار', 'Cartons & Egg Type', 'Koli & Yumurta Türü'), cargoStr, false, false],
        ...(partyRef ? [[t('مبدأ / مقصد بار', 'Origin / Destination', 'Kaynak / Hedef'), partyRef, false, false]] : []),
        [t('مبلغ کرایه قابل پرداخت', 'Freight Amount Due', 'Ödenecek Nakliye'), fmtMoney(amount), false, true],
        [t('نام بانک', 'Bank / Provider', 'Banka Adı'), reg?.bankName || t('ثبت نشده', 'Not set', 'Kayıtlı değil'), false, false],
        ...(reg?.bankHolder ? [[t('صاحب حساب', 'Account Holder', 'Hesap Sahibi'), reg.bankHolder, false, false]] : []),
        ...(reg?.bankCard ? [[l === 'fa' ? 'شماره کارت' : (l === 'tr' ? 'Kart No' : 'Zelle / Card'), l === 'fa' ? formatCardGrouped(reg.bankCard) : reg.bankCard, true, false]] : []),
        ...(reg?.bankAccount ? [[t('شماره حساب', 'Account Number', 'Hesap No'), toEnDigits(reg.bankAccount).trim(), true, false]] : []),
        ...(reg?.bankIban ? [[l === 'fa' ? 'شماره شبا' : (l === 'tr' ? 'TR IBAN' : 'Routing / SWIFT / IBAN'), l === 'fa' ? normalizeIbanClean(reg.bankIban) : reg.bankIban, true, false]] : []),
        ...(note ? [[t('توضیحات', 'Notes', 'Not'), note, false, false]] : [])
      ];

      const lines = [
        `💳 ${title}`,
        `🏢 ${getBusinessFullTitle()} — ${getWarehouseFullTitle(wh)}`,
        '────────────────────',
        ...rows.map(([k, v, forceLtr]) => `• ${k}: ${forceLtr ? ltrSafeText(v) : v}`)
      ];
      const txtEl = document.getElementById('dpo-text');
      if (txtEl) txtEl.value = lines.join('\n');
      state.driverPayout.filename = buildExportFileName('Driver-Payout', 'png');

      const cs = getComputedStyle(document.documentElement);
      const C = {
        bg: cs.getPropertyValue('--bg').trim() || '#070d19',
        surface: cs.getPropertyValue('--surface').trim() || '#0f172a',
        text: cs.getPropertyValue('--text').trim() || '#f1f5f9',
        muted: cs.getPropertyValue('--text-muted').trim() || '#94a3b8',
        border: cs.getPropertyValue('--border-strong').trim() || 'rgba(148,163,184,0.28)',
        accent: cs.getPropertyValue('--accent').trim() || '#60a5fa',
        inCol: cs.getPropertyValue('--in').trim() || '#34d399'
      };
      const fontBase = ltr ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif';
      const W = 1000, pad = 42, innerW = W - pad * 2, rowH = 62;
      const H = 36 + 140 + 20 + rows.length * (rowH + 8) + 112;
      const avImg = await loadCanvasImage(bp.logo || '');
      if (seq !== state.driverPayout.renderSeq) return;
      const { canvas, ctx } = createHiDPICanvas(W, H, 3);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.inCol; ctx.fillRect(0, 0, W, 9);

      const xPrimary = ltr ? pad + 126 : W - pad - 126;
      const alignPrimary = ltr ? 'left' : 'right';
      const alignOpposite = ltr ? 'right' : 'left';
      let y = 34;

      drawRoundRect(ctx, pad, y, innerW, 140, 22);
      ctx.fillStyle = C.surface; ctx.fill();
      ctx.strokeStyle = C.inCol; ctx.lineWidth = 2.2; ctx.stroke();
      const logoX = ltr ? pad + 20 : W - pad - 110;
      if (avImg) drawCoverImage(ctx, avImg, logoX, y + 25, 90, 90, 18);
      else drawRoosterLogoCanvas(ctx, logoX + 5, y + 26, 0.72, C.inCol);
      const headMaxW = innerW - 156;
      ctx.textAlign = alignPrimary;
      ctx.fillStyle = C.inCol;
      drawCanvasFittedText(ctx, title, xPrimary, y + 54, headMaxW, '800', 27, fontBase, 19);
      ctx.fillStyle = C.muted;
      drawCanvasFittedText(ctx, `${getBusinessFullTitle()} • ${getWarehouseFullTitle(wh)}`, xPrimary, y + 98, headMaxW, '700', 19, fontBase, 14);
      y += 160;

      rows.forEach(([k, v, forceLtr, isHighlight]) => {
        const isMoneyRow = !!isHighlight;
        drawRoundRect(ctx, pad, y, innerW, rowH, 14);
        ctx.fillStyle = C.surface; ctx.fill();
        ctx.strokeStyle = isMoneyRow ? C.inCol : C.border;
        ctx.lineWidth = isMoneyRow ? 2 : 1.4;
        ctx.stroke();

        ctx.direction = ltr ? 'ltr' : 'rtl';
        ctx.textAlign = alignPrimary;
        ctx.fillStyle = C.muted; ctx.font = `700 18.5px ${fontBase}`;
        const labelStr = k + ':';
        const labelW = ctx.measureText(labelStr).width;
        ctx.fillText(labelStr, ltr ? pad + 20 : W - pad - 20, y + rowH / 2);

        ctx.save();
        if (forceLtr) ctx.direction = 'ltr';
        ctx.textAlign = alignOpposite;
        ctx.fillStyle = isMoneyRow ? C.inCol : C.text;
        const valMaxW = Math.max(220, innerW - labelW - 56);
        drawCanvasFittedText(ctx, String(v), ltr ? W - pad - 20 : pad + 20, y + rowH / 2, valMaxW, isMoneyRow ? '800' : '700', isMoneyRow ? 23 : 19, fontBase, 13.5);
        ctx.restore();
        y += rowH + 8;
      });

      if (typeof drawCoopStockViralQrFooter === 'function') {
        drawCoopStockViralQrFooter(ctx, W, H, pad, C, fontBase, t('رسید تسویه حساب راننده', 'Driver Payout Slip', 'Sürücü Ödeme Makbuzu'), bp.name || '');
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = C.muted; ctx.font = `700 15px ${fontBase}`;
        ctx.fillText(`CoopStock v8.10.10 — ${bp.name || 'Smart Egg Warehouse'}`, W / 2, H - 24);
      }

      const dataUrl = canvas.toDataURL('image/png');
      state.driverPayout.dataUrl = dataUrl;
      const imgEl = document.getElementById('dpo-preview-img');
      if (imgEl) imgEl.src = dataUrl;
      setPreviewShimmer('dpo-preview-img', false);
      canvas.toBlob(b => { if (seq === state.driverPayout.renderSeq) state.driverPayout.blob = b; }, 'image/png');
    }

    async function shareDriverPayoutCard() {
      const text = document.getElementById('dpo-text')?.value || '';
      const blob = state.driverPayout.blob || (state.driverPayout.dataUrl ? dataUrlToBlob(state.driverPayout.dataUrl) : null);
      if (blob && navigator.share) {
        const file = new File([blob], state.driverPayout.filename || buildExportFileName('Driver-Payout', 'png'), { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ title: 'CoopStock Payout Order', text, files: [file] });
            return;
          } catch (e) {
            if (e && e.name === 'AbortError') return;
            try {
              await navigator.share({ title: 'CoopStock Payout Order', files: [file] });
              return;
            } catch (e2) {
              if (e2 && e2.name === 'AbortError') return;
            }
          }
        }
      }
      if (navigator.share && text) {
        try {
          await navigator.share({ title: 'CoopStock Payout Order', text });
          return;
        } catch (e) {
          if (e && e.name === 'AbortError') return;
        }
      }
      downloadDriverPayoutPng();
      copyDriverPayoutText();
    }
    function downloadDriverPayoutPng() {
      if (!state.driverPayout.dataUrl) return;
      const a = document.createElement('a');
      a.href = state.driverPayout.dataUrl;
      a.download = state.driverPayout.filename || buildExportFileName('Driver-Payout', 'png');
      a.click();
      showToast(t('تصویر حواله پرداخت ذخیره شد', 'Payout PNG saved', 'Ödeme talimatı PNG kaydedildi'));
    }
    function copyDriverPayoutText() {
      copyTextToClipboard(document.getElementById('dpo-text')?.value || '', t('متن حواله کپی شد', 'Payout text copied', 'Ödeme metni kopyalandı'));
    }

    /* --- ۵. همگام‌سازی ابری Supabase، نقش‌های کاربری و پلن Pro (فاز ۳) --- */
    function renderCloudSyncStatus() {
      const el = document.getElementById('cloud-last-sync-lbl');
      if (!el) return;
      const ts = state.settings.lastCloudSyncAt || 0;
      if (!ts) { el.textContent = t('انجام نشده', 'Not synced', 'Senkronize edilmedi'); return; }
      const d = new Date(ts);
      el.textContent = toFaDigits(`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`);
    }
    async function pushCloudSync(silent = false) {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session) {
        if (!silent) showToast(t('ابتدا به سرور ابری Supabase وارد شوید', 'Sign in to Supabase cloud first', 'Önce Supabase bulut hesabına giriş yapın'));
        return;
      }
      try {
        const payload = {
          version: APP_VERSION, syncedAt: new Date().toISOString(),
          settings: state.settings, businessProfile: state.businessProfile, warehouses: state.warehouses,
          records: state.records, payments: state.payments, buyerReceipts: state.buyerReceipts,
          drivers: state.drivers, workers: state.workers, buyers: state.buyers,
          manualDebts: state.manualDebts, cheques: state.cheques, fixedCosts: state.fixedCosts,
          templates: state.templates, containers: state.containers, coldLogs: state.coldLogs, auditLogs: state.auditLogs
        };
        await sbFetch('/rest/v1/coopstock_sync', {
          method: 'POST',
          token: state.cloud.session.access_token,
          headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: { owner_id: state.cloud.session.user_id, payload, updated_at: new Date().toISOString() }
        });
        state.settings.lastCloudSyncAt = Date.now();
        await SafeDB.setKV('settings', state.settings);
        renderCloudSyncStatus();
        if (!silent) showToast(t('داده‌ها با ابر همگام‌سازی شد', 'Synced to cloud!', 'Bulutla senkronize edildi!'));
      } catch (err) {
        if (!silent) showToast('Sync Error: ' + (err.message || ''));
      }
    }
    async function pullCloudSync(silent = false) {
      const cfg = getCloudCfg();
      if (!cfg.enabled || !state.cloud.session) {
        if (!silent) showToast(t('ابتدا به سرور ابری Supabase وارد شوید', 'Sign in to Supabase cloud first', 'Önce Supabase bulut hesabına giriş yapın'));
        return;
      }
      try {
        const rows = await sbFetch(`/rest/v1/coopstock_sync?owner_id=eq.${encodeURIComponent(state.cloud.session.user_id)}&select=payload,updated_at`, {
          token: state.cloud.session.access_token
        });
        if (!Array.isArray(rows) || !rows.length || !rows[0].payload) {
          if (!silent) showToast(t('نسخه ابری یافت نشد؛ ابتدا Push بزنید', 'No cloud snapshot found; Push first', 'Bulut kaydı yok; önce gönderin'));
          return;
        }
        const d = rows[0].payload;
        if (Array.isArray(d.records)) state.records = d.records;
        if (Array.isArray(d.payments)) state.payments = d.payments;
        if (Array.isArray(d.buyerReceipts)) state.buyerReceipts = d.buyerReceipts;
        if (Array.isArray(d.drivers)) state.drivers = d.drivers;
        if (Array.isArray(d.workers)) state.workers = d.workers;
        if (Array.isArray(d.buyers)) state.buyers = d.buyers;
        if (Array.isArray(d.manualDebts)) state.manualDebts = d.manualDebts;
        if (Array.isArray(d.cheques)) state.cheques = d.cheques;
        if (Array.isArray(d.fixedCosts)) state.fixedCosts = d.fixedCosts;
        if (Array.isArray(d.templates)) state.templates = d.templates;
        if (Array.isArray(d.containers)) state.containers = d.containers;
        if (Array.isArray(d.coldLogs)) state.coldLogs = d.coldLogs;
        if (Array.isArray(d.auditLogs)) state.auditLogs = d.auditLogs;
        if (Array.isArray(d.warehouses) && d.warehouses.length) state.warehouses = d.warehouses;
        if (d.businessProfile) state.businessProfile = { ...DEFAULT_BUSINESS_PROFILE, ...d.businessProfile };
        state.settings.lastCloudSyncAt = Date.now();
        await Promise.all([
          SafeDB.setKV('records', state.records), SafeDB.setKV('payments', state.payments),
          SafeDB.setKV('buyerReceipts', state.buyerReceipts), SafeDB.setKV('drivers', state.drivers),
          SafeDB.setKV('workers', state.workers), SafeDB.setKV('buyers', state.buyers),
          SafeDB.setKV('manualDebts', state.manualDebts), SafeDB.setKV('cheques', state.cheques), SafeDB.setKV('fixedCosts', state.fixedCosts),
          SafeDB.setKV('warehouses', state.warehouses), SafeDB.setKV('businessProfile', state.businessProfile),
          SafeDB.setKV('templates', state.templates), SafeDB.setKV('containers', state.containers),
          SafeDB.setKV('coldLogs', state.coldLogs), SafeDB.setKV('auditLogs', state.auditLogs),
          SafeDB.setKV('settings', state.settings)
        ]);
        buildAutocompleteIndex(); renderWarehouseSwitcherBar(); renderDashboard(); renderHistory(); renderReports(); renderSettings();
        if (!silent) showToast(t('داده‌ها از ابر دریافت و بروزرسانی شد', 'Pulled from cloud!', 'Buluttan indirildi!'));
      } catch (err) {
        if (!silent) showToast('Pull Error: ' + (err.message || ''));
      }
    }

    function setUserRole(role) {
      state.settings.userRole = ['owner', 'operator', 'accountant'].includes(role) ? role : 'owner';
      SafeDB.setKV('settings', state.settings);
      syncRoleUI();
      applyRolePermissions();
      showToast(t('نقش کاربری تغییر کرد', 'User role updated', 'Kullanıcı rolü güncellendi'));
    }
    function syncRoleUI() {
      const r = state.settings.userRole || 'owner';
      ['owner', 'operator', 'accountant'].forEach(k => {
        document.getElementById('role-btn-' + k)?.classList.toggle('active', r === k);
      });
      const desc = document.getElementById('role-desc-lbl');
      if (desc) {
        desc.textContent = r === 'operator'
          ? t('حالت انباردار: فیلدهای قیمت خرید/فروش و سود خالص مخفی می‌شوند.', 'Operator Mode: Unit prices and net P&L are hidden.', 'Depo Görevlisi: Fiyatlar ve net kâr gizlenir.')
          : r === 'accountant'
            ? t('حالت حسابدار: تمرکز کامل روی گزارش‌های مالی، مطالبات و سود و زیان.', 'Accountant Mode: Full access to finance, receivables & P&L.', 'Muhasebe Modu: Finans, alacaklar ve kâr/zarar tam erişim.')
            : t('دسترسی کامل به انبار، قیمت‌ها، سود و زیان و تنظیمات.', 'Full access to warehouse, pricing, P&L and settings.', 'Depo, fiyatlandırma, kâr/zarar ve ayarlara tam erişim.');
      }
    }
    function applyRolePermissions() {
      const isOp = (state.settings.userRole || 'owner') === 'operator';
      document.getElementById('report-profit-card')?.classList.toggle('hidden', isOp);
      if (isOp) {
        document.getElementById('f-price-row')?.classList.add('hidden');
        document.getElementById('e-price-row')?.classList.add('hidden');
      }
    }
    function openProModal() {
      const isPro = (state.settings.plan || 'pro') === 'pro';
      const b = document.getElementById('pro-status-banner');
      if (b) {
        b.className = 'badge ' + (isPro ? 'badge-ok' : 'badge-waste');
        b.textContent = isPro
          ? t('وضعیت فعلی: نسخه حرفه‌ای Pro فعال است', 'Current Plan: CoopStock Pro Active', 'Mevcut Plan: CoopStock Pro Aktif')
          : t('وضعیت فعلی: نسخه رایگان (Free)', 'Current Plan: Free Tier', 'Mevcut Plan: Ücretsiz Sürüm');
      }
      const expEl = document.getElementById('pro-expiry-lbl');
      if (expEl) {
        const exp = state.cloud.profile?.pro_expires_at;
        if (isPro && exp) {
          expEl.textContent = 'تاریخ انقضای اشتراک Pro: ' + fmtIsoToShamsi(exp);
          expEl.classList.remove('hidden');
        } else {
          expEl.classList.add('hidden');
        }
      }
      document.getElementById('pro-modal').classList.remove('hidden');
      loadProUsdtMetadata();
    }
    async function togglePlanMode() {
      state.settings.plan = (state.settings.plan || 'pro') === 'pro' ? 'free' : 'pro';
      await SafeDB.setKV('settings', state.settings);
      openProModal();
      showToast(state.settings.plan === 'pro' ? 'CoopStock Pro Activated' : 'Switched to Free Tier');
    }

    /* --- ۶. انتخابگر سه‌زبانه (FA / EN / TR) و دیکشنری کامل ترکی استانبولی --- */
    function openLangModal() {
      const cur = getAppLang();
      ['fa', 'en', 'tr'].forEach(l => {
        document.getElementById('lang-opt-' + l)?.classList.toggle('active', cur === l);
      });
      if (typeof CoopGeoSmart !== 'undefined') CoopGeoSmart.updateStatusUI();
      document.getElementById('lang-modal').classList.remove('hidden');
    }

    const TR_EXACT = {
        '🌐 صفحه معرفی و خرید اشتراک': '🌐 Tanıtım ve Abonelik Sayfası',
        '🚀 اجرای دمو': '🚀 Canlı Demoyu Başlat',
        'سرور ابری و همگام‌سازی (Supabase)': 'Bulut Sunucu ve Senkronizasyon (Supabase)',
        'صفحه معرفی و خرید اشتراک': 'Tanıtım ve Abonelik Sayfası',
        'صفحه معرفی و وب‌سایت رسمی': 'Resmi Web Sitesi ve Tanıtım',
        'اجرای دمو': 'Demoyu Başlat',
        'مرکز فرماندهی': 'Komuta Merkezi',
        'مرکز فرماندهی سوپرادمین': 'Süper Yönetici Komuta Merkezi',
        'مرکز فرماندهی و داشبورد آماری مدیریت کل': 'Süper Yönetici Komuta Merkezi ve Analitik',
        'مدیریت کل': 'Süper Yönetici',
        'نمای جامع کاربران، بازدیدها، درآمد تتر و کنترل کامل سیستم': 'Kullanıcılar, ziyaretler, USDT geliri ve tam sistem kontrolü',
        'بروزرسانی لحظه‌ای': 'Anlık Yenile',
        'کد SQL دیتابیس': 'Veritabanı SQL Kodu',
        'بازگشت به انبار': 'Depoya Dön',
        'کل بازدیدها': 'Toplam Ziyaret',
        'کاربران ثبت‌نامی': 'Kayıtlı Kullanıcılar',
        'درآمد تتر (USDT)': 'USDT Geliri',
        'دستگاه‌های متصل': 'Bağlı Cihazlar',
        'سرور ابری و همگام‌سازی (Supabase)': 'Bulut Sunucu ve Eşitleme (Supabase)',
        'راهنما و کد SQL': 'Rehber ve SQL Kodu',
        'سرور ابری (Supabase)': 'Bulut Sunucu (Supabase)',
        'آدرس پروژه (Project URL)': 'Proje URL Adresi',
        'کلید عمومی (Anon Public Key)': 'Genel Anahtar (Anon Key)',
        'ذخیره و اتصال سرور': 'Kaydet ve Bağlan',
        'بروزرسانی لیست کاربران': 'Kullanıcı Listesini Yenile',
        'همگام‌سازی ابری': 'Bulut Eşitleme',
        'انجام نشده': 'Henüz eşitlenmedi',
        'ارسال به ابر (Push)': 'Buluta Gönder (Push)',
        'دریافت از ابر (Pull)': 'Buluttan Al (Pull)',
        'همگام‌سازی خودکار': 'Otomatik Bulut Eşitleme',
        'آماده': 'Hazır',
        'تاریخچه تغییرات': 'Değişiklik Geçmişi',
        'کاربران و دستگاه‌ها': 'Kullanıcılar ve Cihazlar',
        'کیف پول و تعرفه': 'Cüzdan ve Tarife',
        'کیف پول و تعرفه‌ها': 'Cüzdan ve Tarifeler',
        'کل ثبت‌نامی‌ها': 'Toplam Kayıtlı',
        'فعال (تأییدشده)': 'Aktif (Onaylı)',
        'غیرفعال / منتظر': 'Pasif / Bekleyen',
        'همه': 'Tümü',
        'منتظر / غیرفعال': 'Bekleyen / Pasif',
        'فعال‌ها': 'Aktifler',
        'جستجوی کاربر...': 'Kullanıcı ara...',
        'دستگاه‌های متصل و قفل سخت‌افزاری': 'Bağlı Cihazlar ve Donanım Kilidi',
        'دستگاه‌های متصل و مجوزهای سخت‌افزاری': 'Bağlı Cihazlar ve Donanım Lisansları',
        'آدرس فعال فعلی (TRC20)': 'Mevcut Aktif Adres (TRC20)',
        'آماده بررسی': 'Kontrole Hazır',
        'آدرس کیف پول دریافت تتر (USDT - TRC20)': 'USDT Alıcı Cüzdan Adresi (TRC20)',
        'کپی': 'Kopyala',
        'آدرس TRC20 معتبر معمولاً با حرف T شروع شده و ۳۴ کاراکتر است.': 'Geçerli bir TRC20 adresi T ile başlar ve 34 karakterdir.',
        'تعرفه ماهانه (USDT)': 'Aylık Tarife (USDT)',
        'تعرفه سالانه (USDT)': 'Yıllık Tarife (USDT)',
        'ذخیره کیف پول و تعرفه‌ها در سرور': 'Cüzdan ve Tarifeleri Kaydet',
        'تاریخچه تغییر آدرس کیف پول': 'Cüzdan Adresi Değişiklik Geçmişi',
        'روند ۷ روزه بازدیدها و ثبت‌نام کاربران': '7 Günlük Ziyaret ve Kayıt Trendi',
        'نمودار روندی': 'Trend Grafiği',
        'نسبت کاربران Pro به رایگان و در انتظار': 'Pro, Ücretsiz ve Bekleyen Kullanıcı Oranı',
        'تفکیک پلن‌ها': 'Plan Dağılımı',
        'تحلیل درآمد اشتراک‌های تتر (TRC20)': 'USDT (TRC20) Abonelik Geliri',
        'مالی و اشتراک': 'Finans ve Abonelik',
        'پلتفرم‌ها و دستگاه‌های بازدیدکنندگان': 'Ziyaretçi Platformları ve Cihazlar',
        'گزارش تحلیلی و مدیریتی هوشمند': 'Akıllı Yönetici Analiz Raporu',
        'منتظر تأیید': 'Onay Bekliyor',
        'جستجوی نام، ایمیل یا شماره موبایل کاربر...': 'Kullanıcı adı, e-posta veya telefon ara...',
        'ایمیل یا نام کاربری': 'E-posta veya Kullanıcı Adı',
        'رمز عبور': 'Şifre',
        'مرا به خاطر بسپار': 'Beni hatırla',
        'ورود': 'Giriş Yap',
        'ثبت‌نام': 'Kayıt Ol',
        'نام و نام خانوادگی': 'Ad Soyad',
        'شماره موبایل': 'Cep Telefonu',
        'ایمیل': 'E-posta',
        'رمز عبور (حداقل ۶ رقم)': 'Şifre (en az 6 karakter)',
        'مدیریت کل': 'Süper Yönetici',
        'اجاره و هزینه‌های ثابت': 'Kira ve Sabit Giderler',
        'ثبت هزینه': 'Gider Ekle',
        'ثبت اجاره / هزینه ثابت': 'Kira / Sabit Gider Kaydet',
        'حواله اجاره انبار': 'Depo Kira Ödeme Talimatı',
        'سرویس‌ها و بارهای کارگران': 'Ekip Seferleri ve Yükleri',
        'گزارش لیست سرویس‌های کارگران': 'Ekip Sefer Listesi Raporu',
        'CoopStock — نسخه ۸.۱۰.۱۰': 'CoopStock — v8.10.10',
        'CoopStock — مدیریت هوشمند انبار تخم‌مرغ (نسخه ۸.۱۰.۱۰)': 'CoopStock — Akıllı Yumurta Deposu ve Finans (v8.10.10)',
        'نسخه ۸.۱۰.۱۰': 'v8.10.10',
        '۸.۱۰.۱۰': '8.10.10',
        'تشخیص خودکار (IP / موقعیت)': 'Otomatik Algıla (IP / Konum)',
        'خودکار (IP + موقعیت)': 'Otomatik (IP + Konum)',
        'در حال تشخیص موقعیت و ساعت محلی...': 'Yerel konum ve saat algılanıyor...',
        'نمای گرافیکی ظرفیت و سلامت بار': 'Kapasite ve Tazelik Görsel Göstergeleri',
        'سطح انیمیشن و جلوه‌های بصری': 'Animasyon ve Görsel Hareket Seviyesi',
        'ملایم': 'Yumuşak',
        'خاموش': 'Kapalı',
        'کامل و روان': 'Tam ve Akıcı',
        'سبک و سریع': 'Hafif ve Hızlı',
        'بدون انیمیشن': 'Animasyonsuz',
        'زنده': 'Canlı',
        'اشغال ظرفیت انبار': 'Depo Kapasitesi',
        'تراز حجم انبار': 'Stok Hacim Endeksi',
        'بدون بار مانده': 'Bekleyen eski stok yok',
        'فارسی (ایران)': 'Farsça (İran)',
        'شمسی • تومان': 'Celali • Tümen',
        'بانک ملت': 'Bank Mellat',
        '۱۶ رقمی': '16 haneli',
        'مثلاً 1234567890': 'Örn. 1234567890',
        'مثلاً آقای صادقی': 'Örn. Ahmet Yılmaz',
        'مثلاً ابوالفضل سیستانی': 'Örn. Mehmet Kaya',
        'مثلاً شرکت پخش تخم‌مرغ اکسون': 'Örn. Akson Yumurta Dağıtım A.Ş.',
        'مثلاً ۱۰۵,۰۰۰': 'Örn. 105.000',
        'مثلاً ۱۱۲,۰۰۰': 'Örn. 112.000',
        'مثلاً ۱۸۰': 'Örn. 180',
        'مثلاً ۲,۹۵۰': 'Örn. 2.950',
        'مثلاً ۴': 'Örn. 4',
        'مثلاً ۵ صبح تا ۱۴': 'Örn. 05:00 - 14:00',
        'مثلاً ۵۰,۰۰۰': 'Örn. 50.000',
        'مثلاً ۸ صبح تا ۲۴': 'Örn. 08:00 - 24:00',
        '۰ امانی': '0 palet',
        '۰ سرویس': '0 sefer',
        '۰ انتخاب': '0 seçili',
        '۰ پارت انتخاب شده': '0 parti seçildi',
        'حجم عکس‌ها: ۰ MB': 'Fotoğraf Boyutu: 0 MB',
        'اتصال به بار': 'Partiye Bağla',
        'انتخاب پارت': 'Parti Seç',
        'تأیید و اعمال پارت‌ها': 'Partileri Onayla ve Uygula',
        'حذف همه پارت‌ها': 'Tüm Partileri Temizle',
        'تک یا چند پارت ورودی': 'Tek veya Çoklu Giriş Partisi',
        'راهنمای اتصال به بار': 'Parti Bağlama Rehberi',
        'راهنمای اتصال به بار ورودی': 'Giriş Partisi Bağlama Rehberi',
        'بستن راهنما': 'Rehberi Kapat',
        'مبلغ ودیعه / Deposit': 'Depozito Tutarı',
        'نرخ ارز (تومان) • کریپتو ($)': 'Döviz Kurları • Kripto ($)',
        'وضعیت اتصال شبکه': 'Ağ Bağlantı Durumu',
        'پترن پس‌زمینه برنامه': 'Uygulama Arka Plan Deseni',
        'لیست کارکرد کارگران (۰ سرویس)': 'Ekip İş Kayıtları (0 sefer)',
        'سطل زباله (': 'Çöp Kutusu (',
        'ایران': 'İran',
        'مقادیر': 'Değerler',
        'گزینه': 'seçenek',
        '۹۸ قابلیت': '98 Özellik',
        '۱۴۰۵': '2026',
        '۱۲': '12',
        '۶۶': '66',
        '۳۴۵': '345',
        '۱۰۰٪': '%100',
        '۲۲:۰۰': '22:00',
        '۲۴:۰۰': '24:00',
        '۱.': '1.',
        '۲.': '2.',
        '۳.': '3.',
        '۴.': '4.',
        '۰': '0',
        '۱': '1',
        '• امکان انتخاب': '• Seçim imkanı',
        '• جمع کارتن، میانگین وزن و عکس‌های بار/باسکول به‌صورت خودکار پر می‌شوند و موجودی هر پارت دقیق کسر می‌گردد.': '• Toplam koli, ortalama ağırlık ve yük/kantar fotoğrafları otomatik dolar ve her partinin stoğu hassas şekilde düşülür.',
        '(مثلاً تجمیع چند نیسان در یک خاور) وجود دارد.': '(örneğin birkaç kamyonetin tek kamyonda birleştirilmesi) mevcuttur.',
        'مثلاً: رانندگان مرغک — کرایه ۷ میلیون...': 'Örn: Şoför Ödemeleri — Nakliye Özeti...',
        'پیش‌نمایش گزارش انتخابی': 'Seçili Rapor Önizlemesi',
        'نسخه جدید CoopStock دریافت شد؛ صفحه را رفرش کنید': 'Yeni CoopStock güncellemesi alındı; lütfen sayfayı yenileyin',
        'حالت آفلاین (ذخیره روی گوشی فعال است)': 'Çevrimdışı Mod (Cihaza yerel kayıt aktif)',
        'آنلاین • اتصال اینترنت برقرار است': 'Çevrimiçi • İnternet bağlantısı aktif',
        'حالت آفلاین فعال شد — تمام ثبت‌ها روی گوشی ذخیره می‌شوند': 'Çevrimdışı mod aktif — tüm kayıtlar cihaza kaydediliyor',
        'اتصال اینترنت برقرار شد': 'İnternet bağlantısı yeniden kuruldu',
        'وضعیت: آفلاین — تمام داده‌ها روی گوشی ذخیره می‌شوند': 'Durum: Çevrimdışı — tüm veriler cihazda saklanıyor',
        'وضعیت: آنلاین — ارتباط با سرور و نرخ ارز آماده است': 'Durum: Çevrimiçi — sunucu ve döviz kurları hazır',
        'حالت انتخاب چندتایی فعال شد؛ موارد دلخواه را تیک بزنید': 'Çoklu seçim modu aktif; istediğiniz öğeleri işaretleyin',
        'ابتدا حداقل یک مورد را تیک بزنید': 'Lütfen önce en az bir öğe seçin',
        'تصویر گزارش انتخابی ذخیره شد': 'Seçili rapor görseli kaydedildi',
        'متن گزارش انتخابی کپی شد': 'Seçili rapor metni kopyalandı',
        '(برای مشاهده جزئیات و عکس‌ها لمس کنید)': '(Detayları ve fotoğrafları görmek için dokunun)',
        'ابتدا آدرس و کلید Supabase را وارد کنید': 'Önce Supabase URL ve anahtarını girin',
        'ابتدا با انگشت داخل کادر امضا بزنید': 'Önce parmağınızla kutunun içine imza atın',
        'ابتدا حداقل ۲ انبار تعریف کنید': 'Önce en az 2 depo tanımlayın',
        'اتصال سرور ابری پاک شد': 'Bulut sunucu bağlantısı temizlendi',
        'از حساب خارج شدید و برنامه قفل شد': 'Çıkış yapıldı ve uygulama kilitlendi',
        'اسناد مالی': 'Finansal Belgeler',
        'اطلاعات حساب یافت نشد': 'Hesap bilgisi bulunamadı',
        'اطلاعات ورود ذخیره شد': 'Giriş bilgileri kaydedildi',
        'امروز:': 'Bugün:',
        'امضا حذف شد': 'İmza silindi',
        'امضای تحویل‌دهنده (انبار)': 'Teslim Eden İmzası (Depo)',
        'امضای تحویل‌گیرنده / راننده': 'Teslim Alan / Şoför İmzası',
        'انبار حذف شد': 'Depo silindi',
        'انبار مبدأ و مقصد باید متفاوت باشند': 'Kaynak ve hedef depolar farklı olmalıdır',
        'انبارداری هوشمند، چندانباره و انبارگردانی': 'Akıllı Depo Yönetimi, Çoklu Depo ve Stok Sayımı',
        'ایمیل:': 'E-posta:',
        'اینترنت قطع است — می‌توانید نرخ ارز را دستی وارد کنید': 'İnternet kesik — döviz kurunu manuel girebilirsiniz',
        'بار حمل‌شده:': 'Taşınan Yük:',
        'بار مرتبط با ضایعات انتخاب شد': 'Fire ile ilgili parti seçildi',
        'باقی‌مانده:': 'Kalan:',
        'بدهی دستی یافت نشد': 'Manuel borç bulunamadı',
        'بدهی دستی:': 'Manuel Borç:',
        'بدهی:': 'Borç:',
        'برآورد خسارت': 'Hasar Tahmini',
        'برآورد خسارت:': 'Hasar Tahmini:',
        'برای دریافت لیست کاربران، با حساب مدیر وارد شوید': 'Kullanıcı listesini görmek için yönetici hesabıyla giriş yapın',
        'برش عکس پروفایل انبار': 'Depo Profil Fotoğrafını Kırp',
        'برش لوگوی کسب‌وکار': 'İşletme Logosunu Kırp',
        'برش و چرخش — عکس فیش واریزی': 'Kırp ve Döndür — Dekont Fotoğrafı',
        'بسته‌بندی': 'Paketli',
        'بکاپ دانلود شد (مرورگر از ارسال مستقیم فایل پشتیبانی نکرد)': 'Yedek indirildi (tarayıcı doğrudan paylaşımı desteklemedi)',
        'بکاپ کامل CoopStock': 'Tam CoopStock Yedeği',
        'ت': '₺',
        'تأثیر روی موجودی انبار:': 'Depo Stoğuna Etkisi:',
        'تاریخ ثبت‌نام:': 'Kayıt Tarihi:',
        'تاریخ چاپ:': 'Yazdırma Tarihi:',
        'تسویه': 'Ödendi',
        'تسویه‌شده:': 'Ödenen:',
        'تسویه‌نشده:': 'Ödenmemiş:',
        'تصویر گزارش آماده نیست': 'Rapor görseli henüz hazır değil',
        'تصویر گزارش بار ذخیره شد': 'Yük raporu görseli kaydedildi',
        'تصویر یافت نشد': 'Görsel bulunamadı',
        'تصویری انتخاب نشده است': 'Görsel seçilmedi',
        'تصویری برای ارسال وجود ندارد': 'Paylaşılacak görsel yok',
        'تصویری برای این ثبت وجود ندارد': 'Bu kayıt için görsel yok',
        'تصویری برای چاپ وجود ندارد': 'Yazdırılacak görsel yok',
        'تصویری برای دانلود وجود ندارد': 'İndirilecek görsel yok',
        'تغییر زبان / Language / Dil (FA / EN / TR)': 'Dil Değiştir / Language / زبان (FA / EN / TR)',
        'تکمیل فرم ورود با اطلاعات بار انتخابی': 'Seçili yük bilgileriyle giriş formunu doldur',
        'تلفن راننده:': 'Şoför Telefonu:',
        'تلفن:': 'Telefon:',
        'تمام داده‌های برنامه بازنشانی شد': 'Tüm uygulama verileri sıfırlandı',
        'تنظیمات چاپ و کاغذ': 'Yazdırma ve Kağıt Ayarları',
        'تنظیمات ذخیره‌سازی و پشتیبان‌گیری': 'Depolama ve Yedekleme Ayarları',
        'تنظیمات نرخ دستمزد و کرایه': 'İşçilik ve Nakliye Ücret Ayarları',
        'توضیحات / یادداشت': 'Açıklama / Notlar',
        'توضیحات تکمیلی': 'Ek Açıklamalar',
        'تومان': '₺',
        'ثبت چک جدید': 'Yeni Çek Ekle',
        'ثبت سریع': 'Hızlı Kayıt',
        'جستجو در کل برنامه...': 'Tüm uygulamada ara...',
        'جمع کل': 'Genel Toplam',
        'جمع کل:': 'Genel Toplam:',
        'حداقل یک انبار باید وجود داشته باشد': 'En az bir depo bulunmalıdır',
        'حذف از سطل زباله': 'Çöp Kutusundan Sil',
        'حذف انبار': 'Depoyu Sil',
        'حذف دائم': 'Kalıcı Olarak Sil',
        'حساب بانکی': 'Banka Hesabı',
        'خارج کردن از حالت تسویه': 'Ödendi İşaretini Kaldır',
        'خروج از حساب': 'Çıkış Yap',
        'خریدار:': 'Alıcı:',
        'خطا در آماده‌سازی تصویر': 'Görsel hazırlanırken hata oluştu',
        'خطا در بارگذاری تصویر': 'Görsel yüklenirken hata oluştu',
        'خطا در بارگذاری عکس': 'Fotoğraf yüklenirken hata oluştu',
        'خطا در بارگذاری لوگو': 'Logo yüklenirken hata oluştu',
        'خطا در برش تصویر': 'Görsel kırpılırken hata oluştu',
        'خطا در خواندن تصویر': 'Görsel okunurken hata oluştu',
        'خطا در خواندن فایل پشتیبان': 'Yedek dosyası okunurken hata oluştu',
        'خطا در ذخیره اطلاعات': 'Bilgiler kaydedilirken hata oluştu',
        'دانلود عکس': 'Fotoğrafı İndir',
        'درخواست شما ثبت شد و منتظر تأیید مدیر است': 'Talebiniz kaydedildi, yönetici onayı bekleniyor',
        'دستمزد کارگر': 'İşçilik Ücreti',
        'دفتر چک‌ها و سررسیدها': 'Çek ve Vade Defteri',
        'دوزرده': 'Çift Sarılı',
        'ذخیره': 'Kaydet',
        'راننده:': 'Şoför:',
        'راهنمای استفاده': 'Kullanım Kılavuzu',
        'رمز عبور اشتباه است': 'Şifre hatalı',
        'رمز عبور جدید': 'Yeni Şifre',
        'رمز عبور فعلی': 'Mevcut Şifre',
        'زرده طلایی': 'Altın Sarılı',
        'ساده': 'Standart',
        'سرویس': 'Sefer',
        'سطل زباله خالی است': 'Çöp kutusu boş',
        'شانه': 'Viyol',
        'شماره شبا': 'IBAN',
        'طلایی': 'Altın Sarılı',
        'عادی': 'Standart',
        'عرضه و تقاضا': 'Arz ve Talep',
        'علت شکستگی': 'Kırılma Nedeni',
        'عملیات موفق': 'İşlem başarılı',
        'فیلتر پیشرفته': 'Gelişmiş Filtre',
        'قفل محلی برنامه': 'Yerel Uygulama Kilidi',
        'کارفرما': 'İşveren',
        'کامیون': 'Tır',
        'کد صیادی': 'Çek Takip No',
        'کرایه حمل': 'Nakliye Ücreti',
        'کیلوگرم': 'kg',
        'مانده بدهی': 'Kalan Borç',
        'مانده طلب': 'Kalan Alacak',
        'مانده کل': 'Toplam Bakiye',
        'مانده‌حساب': 'Hesap Bakiyesi',
        'مطالبات خریداران': 'Alıcı Alacakları',
        'نام انبار الزامی است': 'Depo adı zorunludur',
        'نام کارگر / پیمانکار': 'İşçi / Taşeron Adı',
        'نرخ ارز': 'Döviz Kuru',
        'وانت': 'Kamyonet',
        'یادداشت': 'Not',
      "CoopStock — نسخه ۸.۱۰.۱۰": "CoopStock — v8.10.10",
      "CoopStock — مدیریت هوشمند انبار تخم‌مرغ (نسخه ۸.۱۰.۱۰)": "CoopStock — Akıllı Yumurta Deposu ve Finans (v8.10.10)",
      "مدیریت هوشمند انبار تخم‌مرغ، مالی و رانندگان": "Akıllı Yumurta Deposu, Finans ve Şoför Yönetimi",
      "ساخته‌شده توسط": "Geliştiren:",
      "نسخه ۸.۱۰.۱۰": "v8.10.10",
      "۸.۱۰.۱۰": "8.10.10",
      "آفلاین": "Çevrimdışı",
      "امروز: --": "Bugün: --",
      "انبار فعال": "Aktif Depo",
      "انبار فعال:": "Aktif Depo:",
      "انبار مرکزی": "Ana Depo",
      "پروفایل انبار": "Depo Profili",
      "کارتن": "Koli",
      "منوی اصلی": "Ana Menü",
      "تغییر انبار فعال": "Aktif Depoyu Değiştir",
      "موجودی فعلی انبار": "Mevcut Depo Stoku",
      "جستجوی سراسری در کل اپلیکیشن": "Uygulama İçi Genel Arama",
      "جستجوی سراسری": "Genel Arama",
      "تغییر تم رنگی": "Tema Değiştir",
      "انتخاب تم رنگی": "Tema Seç",
      "انتخاب تم رنگی (۱۲ تم)": "Renk Teması (12 Tema)",
      "قفل فوری برنامه": "Uygulamayı Kilitle",
      "بستن جستجو": "Aramayı Kapat",
      "ارسال آدرس و لوکیشن انبار برای راننده": "Depo Adres ve Konumunu Paylaş",
      "پروفایل و لوکیشن انبار": "Depo Profili ve Konumu",
      "تغییر زبان (فارسی / English)": "Dil Değiştir (FA / EN / TR)",
      "انتخاب زبان / Language / Dil": "Dil Seçimi / Language / زبان",
      "تشخیص خودکار کشور، زبان و تم روز/شب": "Otomatik Ülke, Dil ve Gündüz/Gece Teması",
      "تنظیم خودکار زبان، واحدها و تم روز/شب": "Dil, birimler ve gündüz/gece temasını otomatik ayarla",
      "تشخیص مجدد خودکار": "Yeniden Otomatik Algıla",
      "🌐 تشخیص خودکار (IP / موقعیت)": "🌐 Otomatik Algıla (IP / Konum)",
      "داشبورد": "Panel",
      "ثبت": "Kayıt",
      "ثبت عملیات": "Yeni Kayıt",
      "تاریخچه": "Geçmiş",
      "گزارش": "Raporlar",
      "گزارش‌ها و CRM": "Raporlar & CRM",
      "تنظیمات": "Ayarlar",
      "ورود یا ثبت‌نام برای دسترسی به پنل انبارداری": "Depo paneline erişmek için giriş yapın veya kayıt olun",
      "ورود به حساب": "Giriş Yap",
      "ثبت‌نام کاربر جدید": "Yeni Hesap Oluştur",
      "ایمیل یا نام کاربری": "E-posta veya Kullanıcı Adı",
      "رمز عبور": "Şifre",
      "ماندن در حساب (فعال در حالت آفلاین)": "Oturumu açık tut (çevrimdışı çalışır)",
      "ورود به اپلیکیشن": "Uygulamaya Giriş Yap",
      "نام و نام خانوادگی": "Ad Soyad",
      "شماره موبایل": "Cep Telefonu",
      "ایمیل (نام کاربری ورود)": "E-posta (Giriş Adı)",
      "رمز عبور (حداقل ۶ کاراکتر)": "Şifre (en az 6 karakter)",
      "ثبت‌نام و ارسال درخواست تأیید": "Kayıt Ol ve Onay İste",
      "مدتی است فایل پشتیبان نگرفته‌اید.": "Bir süredir yedekleme yapmadınız.",
      "ارسال بکاپ": "Yedeği Paylaş",
      "دانلود": "İndir",
      "بعداً": "Sonra",
      "شروع سریع با CoopStock": "CoopStock Hızlı Başlangıç",
      "برای آشنایی فوری با نمودارها، صف FIFO، گزارش تسویه رانندگان و مطالبات خریداران می‌توانید داده‌های آزمایشی را با یک لمس بارگذاری کنید (هر زمان قابل پاک کردن است).": "Grafikleri, FIFO sırasını, şoför ve alıcı raporlarını hemen görmek için tek dokunuşla demo veri yükleyin (istediğiniz zaman silebilirsiniz).",
      "بارگذاری داده آزمایشی": "Demo Veri Yükle",
      "داده آزمایشی": "Demo Veri",
      "حذف دمو": "Demoyu Sil",
      "زبان (FA/EN/TR)": "Dil (FA/EN/TR)",
      "نسخه Pro": "Pro Plan",
      "نرخ ارز (تومان)": "Döviz Kurları (USD / EUR / TRY)",
      "در حال دریافت...": "Güncelleniyor...",
      "بروزرسانی نرخ ارز": "Kurları Güncelle",
      "ثبت دستی نرخ ارز": "Kurları Elle Gir",
      "دلار": "Dolar",
      "یورو": "Euro",
      "لیر ترکیه": "Türk Lirası",
      "دلار آمریکا به تومان": "ABD Doları Kuru",
      "یورو به تومان": "Euro Kuru",
      "لیر ترکیه به تومان": "Türk Lirası Kuru",
      "وضعیت لحظه‌ای انبار": "Anlık Depo Durumu",
      "انبارگردانی": "Stok Sayımı",
      "تطبیق موجودی واقعی انبار": "Fiziki Stok Eşitleme",
      "کلی": "Özet",
      "تفکیک نوع": "Türe Göre",
      "ورود بار": "Mal Girişi",
      "خروج بار": "Mal Çıkışı",
      "ضایعات": "Fire / Kırık",
      "ورود": "Giriş",
      "خروج": "Çıkış",
      "انتقال": "Transfer",
      "جابه‌جایی": "İç Taşıma",
      "جابه‌جایی داخلی": "İç Taşıma",
      "جابه‌جایی داخلی انبار (هزینه کارگر)": "Depo İçi Taşıma (İşçilik)",
      "انتقال بار بین انبارها (حواله انتقالی)": "Depolar Arası Transfer",
      "گزارش پایان روز": "Gün Sonu Raporu",
      "گزارش پایان روز (کارفرما)": "Gün Sonu Raporu (Yönetici)",
      "ارسال برای کارفرما": "Yöneticiye Gönder",
      "گزارش کارگران": "Ekip Raporu",
      "گزارش و صورت‌حساب کارگران": "Ekip Ekstresi ve Raporu",
      "کارکرد، مبالغ و مانده": "İşler, Ücret ve Bakiye",
      "مقایسه لحظه‌ای انبارها": "Canlı Depo Karşılaştırması",
      "نمای کل شرکت": "Tüm Depolar",
      "همه انبارها (نمای کل شرکت)": "Tüm Depolar (Şirket Geneli)",
      "تراز مالی واقعی (کارگر و رانندگان)": "Canlı Finansal Denge (Ekip & Şoförler)",
      "تراز مالی (کارگر / راننده)": "Finansal Denge (Ekip / Şoför)",
      "پرونده رانندگان": "Şoförler",
      "مانده کارگران": "Ekip Bakiyesi",
      "مانده رانندگان": "Şoför Bakiyesi",
      "جمع بدهی کل": "Toplam Borç",
      "ثبت واریزی / علی‌الحساب": "Ödeme / Avans Kaydet",
      "ثبت بدهی دستی / مانده قبلی": "Manuel Borç / Devir",
      "آمار شکستگی و ضایعات": "Kırık ve Fire İstatistikleri",
      "ضایعات امروز": "Bugünkü Fire",
      "ضایعات کل": "Toplam Fire",
      "خسارت مالی": "Maddi Zarar",
      "آخرین ثبت‌ها": "Son Kayıtlar",
      "مشاهده همه": "Tümünü Gör",
      "ورودی امروز": "Bugün Giriş",
      "خروجی امروز": "Bugün Çıkış",
      "ورود امروز": "Bugün Giriş",
      "خروج امروز": "Bugün Çıkış",
      "ورودی کل": "Toplam Giriş",
      "موجودی فعلی کل": "Toplam Mevcut Stok",
      "تراز لحظه‌ای کل موجودی": "Canlı Toplam Stok Dengesi",
      "جابه‌جایی داخلی در انبار: بدون تغییر در موجودی انبار، فقط زحمت و هزینه کارگران (بر اساس تفکیک وانت، خاور یا کامیون) در حساب مالی و گزارش‌ها ثبت می‌شود.": "Depo içi taşıma: stok sayısını değiştirmeden araç tipine göre (Kamyonet, Kamyon, Tır) ekip işçiliğini finans raporuna kaydeder.",
      "برای انتقال بار بین انبارها، حداقل ۲ انبار تعریف کنید.": "Transfer için en az 2 depo tanımlayın.",
      "+ افزودن انبار دوم": "+ 2. Depo Ekle",
      "انبار مبدأ (ارسال‌کننده)": "Kaynak Depo (Gönderen)",
      "انبار مقصد (دریافت‌کننده)": "Hedef Depo (Alan)",
      "انبار ثبت عملیات": "İşlem Deposu",
      "تاریخ شمسی": "Tarih",
      "ساعت": "Saat",
      "تعداد کارتن": "Koli Adedi",
      "تعداد کارتن جابجاشده (اختیاری)": "Taşınan Koli (İsteğe Bağlı)",
      "وزن هر کارتن (کیلوگرم)": "Koli Ağırlığı (kg)",
      "وزن هر کارتن (کیلو)": "Koli Ağırlığı (kg)",
      "مرتبط با یک بار": "Bir Yüke Bağlı",
      "ضایعات عمومی انبار": "Genel Depo Firesi",
      "انتخاب بار ورودی / خروجی مرتبط": "İlgili Giriş / Çıkış Yükünü Seç",
      "شانه (۳۰ تایی)": "Viyol (30’lu)",
      "عدد تخم‌مرغ": "Adet Yumurta",
      "خسارت مالی (تومان)": "Maddi Zarar (₺)",
      "علت ضایعات": "Fire Nedeni",
      "مسئولیت خسارت": "Sorumluluk",
      "حمل‌ونقل": "Nakliye",
      "تخلیه/بارگیری": "İndirme / Yükleme",
      "انبارداری": "Depolama",
      "کیفیت کارتن": "Koli Kalitesi",
      "سایر": "Diğer",
      "راننده": "Şoför",
      "کارگر": "Ekip",
      "مرغداری": "Çiftlik",
      "خریدار": "Alıcı",
      "نامشخص": "Belirsiz",
      "کسر خودکار از موجودی انبار": "Depo stoğundan otomatik düş",
      "قیمت فی هر کارتن (تومان — اختیاری جهت محاسبه سود و فاکتور)": "Koli Birim Fiyatı (İsteğe bağlı — Kâr/Zarar ve Fatura için)",
      "قیمت فی هر کارتن (تومان — اختیاری)": "Koli Birim Fiyatı (İsteğe bağlı)",
      "مشخصات ماشین و نوع بار": "Araç ve Yük Bilgileri",
      "نوع ماشین (محاسبه خودکار کارگر)": "Araç Tipi (Otomatik İşçilik)",
      "نوع ماشین": "Araç Tipi",
      "انتخاب مدل:": "Model Seçin:",
      "نوع بار": "Yumurta Türü",
      "نوع بار (نوع تخم‌مرغ)": "Yumurta Türü",
      "اطلاعات تکمیلی و مالی": "Taraf ve Finans Bilgileri",
      "نام راننده": "Şoför Adı",
      "+ ثابت": "+ Kaydet",
      "ثابت": "Kayıtlı",
      "شماره تماس راننده": "Şoför Telefonu",
      "شماره پلاک (استاندارد ۴ بخشی ایران)": "Plaka Numarası",
      "پلاک استاندارد ۴ بخشی ایران": "Plaka Numarası",
      "پلاک ۴ بخشی ایران": "Plaka Numarası",
      "پاک کردن پلاک": "Plakayı Temizle",
      "نام مرغداری": "Çiftlik Adı",
      "فروشنده / واسطه": "Satıcı / Aracı",
      "نام خریدار": "Alıcı Adı",
      "+ خریدار جدید": "+ Yeni Alıcı",
      "شماره حواله / برگه خروج (اختیاری)": "Fiş / İrsaliye No (İsteğe bağlı)",
      "شماره حواله / برگه خروج": "Fiş / İrsaliye No",
      "هزینه کارگر (تومان)": "İşçilik Ücreti",
      "هزینه کارگر": "İşçilik Ücreti",
      "کرایه بار (تومان)": "Nakliye Ücreti",
      "کرایه بار": "Nakliye Ücreti",
      "وضعیت: بدهکار": "Durum: Ödenmedi",
      "وضعیت: تسویه شده": "Durum: Ödendi",
      "پیمانکار / کارگر مسئول این بار": "Sorumlu Ekip / Taşeron",
      "توضیحات": "Notlar",
      "تصاویر و مستندات": "Fotoğraflar ve Belgeler",
      "عکس خود بار": "Yük Fotoğrafı",
      "عکس بارنامه": "İrsaliye Fotoğrafı",
      "عکس مستندات ضایعات": "Fire Kanıt Fotoğrafı",
      "عکس حواله انتقالی / بارنامه": "Transfer Fişi / İrsaliye",
      "عکس باسکول": "Kantar Fişi",
      "عکس برگه خروج": "Çıkış Fişi",
      "خود بار": "Yük",
      "بارنامه": "İrsaliye",
      "باسکول": "Kantar",
      "برگه خروج": "Çıkış Fişi",
      "مستندات ضایعات": "Fire Fotoğrafı",
      "حواله انتقالی": "Transfer Fişi",
      "اختیاری": "İsteğe bağlı",
      "دوربین": "Kamera",
      "گالری": "Galeri",
      "ثبت ورود بار به انبار": "Mal Girişini Kaydet",
      "ثبت خروج بار از انبار": "Mal Çıkışını Kaydet",
      "ثبت انتقال بار بین انبارها": "Transferi Kaydet",
      "ثبت جابه‌جایی داخلی و هزینه کارگر": "İç Taşıma ve İşçiliği Kaydet",
      "ثبت شکستگی و ضایعات": "Kırık / Fire Kaydet",
      "ثبت و مورد بعدی": "Kaydet ve Yeni Ekle",
      "ثبت همین مورد و آماده ماندن برای ثبت بعدی": "Kaydet ve sonraki kayıt için formda kal",
      "مقدار و نوع بار": "Miktar ve Tür",
      "زمان ثبت": "Kayıt Zamanı",
      "وزن بار": "Yük Ağırlığı",
      "خودرو": "Araç",
      "مقیاس جابه‌جایی": "Taşıma Ölçeği",
      "شماره پلاک": "Plaka",
      "مرغداری / مبدأ": "Çiftlik / Kaynak",
      "مسیر انتقال": "Transfer Rotası",
      "علت و مسئولیت": "Neden ve Sorumlu",
      "بار مرجع": "İlgili Yük",
      "بار مرجع:": "İlgili Yük:",
      "ارسال": "Paylaş",
      "مشاهده": "Gör",
      "ویرایش": "Düzenle",
      "حذف": "Sil",
      "تماس": "Ara",
      "تماس مستقیم": "Hemen Ara",
      "رسید": "Makbuz",
      "پروفایل": "Profil",
      "صورت‌حساب": "Ekstre",
      "حواله حسابدار": "Muhasebeye Gönder",
      "کپی": "Kopyala",
      "بستن": "Kapat",
      "انصراف": "İptal",
      "لغو": "İptal",
      "اصلاح": "Düzelt",
      "بازنشانی": "Sıfırla",
      "پاک کردن": "Temizle",
      "تأیید و ذخیره": "Onayla ve Kaydet",
      "ذخیره تغییرات": "Değişiklikleri Kaydet",
      "بله، پاک‌سازی شود": "Evet, Hepsini Sil",
      "بله، ثبت شود": "Evet, Yine de Kaydet",
      "لغو و اصلاح": "İptal Et ve Düzelt",
      "ارسال مستقیم": "Direkt Paylaş",
      "دانلود عکس (JPG)": "Fotoğrafı İndir (JPG)",
      "دانلود یکجای فایل اصلی عکس‌ها (JPG)": "Tüm Orijinal Fotoğrafları İndir (JPG)",
      "دانلود همه (JPG)": "Tümünü İndir (JPG)",
      "دانلود فیش": "Dekontu İndir",
      "ارسال گزارش": "Raporu Paylaş",
      "ارسال عکس‌ها": "Fotoğrafları Paylaş",
      "ارسال همه": "Tümünü Paylaş",
      "ارسال گزارش عملکرد مرغداری": "Çiftlik Performans Raporu Paylaş",
      "همه": "Tümü",
      "همه وضعیت‌ها": "Tüm Durumlar",
      "بدهکار": "Ödenmedi",
      "تسویه شده": "Ödendi",
      "تسویه شد": "Ödendi",
      "طلبکار": "Alacaklı",
      "بدهکاران": "Borçlular",
      "تسویه‌نشده": "Ödenmemiş",
      "تسویه‌شده": "Ödenmiş",
      "تسویه‌نشده‌ها": "Ödenmemişler",
      "تسویه‌شده‌ها": "Ödenmişler",
      "هر دو (تفکیک‌شده)": "İkisi de (Ayrı)",
      "انبار": "Depo",
      "مالی": "Finans",
      "کارگران": "Ekip",
      "رانندگان": "Şoförler",
      "خریداران": "Alıcılar",
      "مرغداری‌ها": "Çiftlikler",
      "از تاریخ": "Başlangıç Tarihi",
      "تا تاریخ": "Bitiş Tarihi",
      "امروز": "Bugün",
      "هفتگی (۷ روز)": "Haftalık (7 Gün)",
      "ماهانه (۳۰ روز)": "Aylık (30 Gün)",
      "هفتگی": "Haftalık",
      "ماهانه": "Aylık",
      "سالانه": "Yıllık",
      "کل دوره": "Tüm Zamanlar",
      "شامل عکس‌های مستندات در PDF": "PDF raporuna fotoğrafları dahil et",
      "چاپ / PDF": "Yazdır / PDF",
      "چاپ PDF": "PDF Yazdır",
      "خروجی اکسل CSV": "Excel CSV Dışa Aktar",
      "جدول مقایسه‌ای کل انبارها": "Tüm Depolar Karşılaştırma Tablosu",
      "نام انبار": "Depo Adı",
      "موجودی (کارتن)": "Stok (Koli)",
      "وزن (کیلو)": "Ağırlık (kg)",
      "ورود/خروج امروز": "Bugün Giriş/Çıkış",
      "نمودار روند ورود و خروج": "Giriş / Çıkış Trend Grafiği",
      "۷ روزه": "7 Günlük",
      "۳۰ روزه": "30 Günlük",
      "تفکیک موجودی و گردش دوره": "Stok ve Dönem Dökümü",
      "نوع بار (وزن)": "Tür (Ağırlık)",
      "خالص": "Net",
      "وزن کل (کیلو)": "Toplam Ağırlık (kg)",
      "وزن کل": "Toplam Ağırlık",
      "صف خروج بارهای موجود (FIFO)": "Aktif Stok Çıkış Sırası (FIFO)",
      "تراز مالی کل (با احتساب بدهی دستی و واریزی)": "Toplam Finansal Denge (Manuel Borç ve Ödemeler Dahil)",
      "تحلیل سود و زیان (ثبت‌های قیمت‌دار)": "Kâr ve Zarar Analizi (Fiyatlı Kayıtlar)",
      "چک‌ها و سررسیدها": "Çekler ve Vadeler",
      "ثبت چک / سررسید": "Çek / Vade Ekle",
      "در جریان": "Bekleyen",
      "پاس شده": "Tahsil Edildi",
      "لیست بدهی‌های دستی و مانده‌های قبلی": "Manuel Borçlar ve Devir Bakiyeleri",
      "دفترچه واریزی‌ها و علی‌الحساب‌ها": "Ödemeler ve Avans Defteri",
      "کارگر ارشد / پیمانکاران انبار": "Ekip Başı / Depo Taşeronları",
      "گزارش و تسویه": "Ekstre ve Hesap",
      "گزارش و صورت‌حساب": "Rapor ve Ekstre",
      "افزودن / ویرایش پیمانکار": "Taşeron Ekle / Düzenle",
      "دیتابیس و پرونده رانندگان": "Şoför Veritabanı ve Profilleri",
      "گزارش و ارسال": "Rapor ve Paylaş",
      "افزودن راننده ثابت": "Kayıtlı Şoför Ekle",
      "دیتابیس و مطالبات خریداران": "Alıcı Veritabanı ve Alacaklar",
      "دیتابیس و پرونده خریداران": "Alıcı Veritabanı ve CRM",
      "گزارش مطالبات": "Alacak Raporu",
      "گزارش مطالبات خریداران": "Alıcı Alacak Raporu",
      "افزودن خریدار ثابت": "Kayıtlı Alıcı Ekle",
      "پرونده مرغداری‌ها و کیفیت بار": "Çiftlik Profilleri ve Kalite Analizi",
      "تحلیل ضایعات به تفکیک علت": "Nedene Göre Fire Analizi",
      "تحلیل ضایعات به تفکیک مسئولیت": "Sorumluluğa Göre Fire Analizi",
      "تراز کارگران": "Ekip Bakiyesi",
      "تراز رانندگان": "Şoför Bakiyesi",
      "تراز مالی کارگران": "Ekip Finansal Bakiyesi",
      "تراز کرایه ماشین‌ها": "Şoför Nakliye Bakiyesi",
      "بدهی ثبت‌های بار:": "Yük Kayıtlarından:",
      "کرایه ثبت‌های بار:": "Nakliye Kayıtlarından:",
      "بدهی دستی / قبلی:": "Manuel / Devir Borcu:",
      "مجموع واریزی‌ها:": "Toplam Ödemeler:",
      "مانده خالص:": "Net Bakiye:",
      "مانده طلب فعلی:": "Mevcut Alacak Bakiyesi:",
      "مانده طلب واقعی": "Net Alacak Bakiyesi",
      "مانده طلب نهایی تا پایان دوره": "Dönem Sonu Nihai Bakiye",
      "مانده از قبل": "Önceki Bakiye",
      "مانده نهایی": "Nihai Bakiye",
      "دستمزد دوره": "Dönem Ücreti",
      "پرداختی دوره": "Dönem Ödemesi",
      "جمع خرید (ورودی‌ها):": "Toplam Alım (Girişler):",
      "جمع فروش (خروجی‌ها):": "Toplam Satış (Çıkışlar):",
      "هزینه‌ها (کارگر، کرایه، خسارت):": "Giderler (İşçilik, Nakliye, Fire):",
      "سود / زیان خالص:": "Net Kâr / Zarar:",
      "برای مشاهده سود و زیان، هنگام ثبت ورود یا خروج فیلد اختیاری «قیمت فی هر کارتن» را پر کنید.": "Kâr/Zarar görmek için Giriş veya Çıkış kaydında isteğe bağlı \"Koli Birim Fiyatı\" alanını doldurun.",
      "جمع ورود بازه": "Dönem Toplam Giriş",
      "جمع خروج / ضایعات بازه": "Dönem Toplam Çıkış / Fire",
      "بدون بدهی باز": "Açık borç yok",
      "چک یا سررسیدی در این بخش ثبت نشده است.": "Bu bölümde kayıtlı çek veya vade yok.",
      "بدهی دستی ثبت نشده است.": "Manuel borç kaydı yok.",
      "واریزی ثبت نشده است.": "Henüz ödeme kaydı yok.",
      "ثبتی در این بازه وجود ندارد.": "Bu tarih aralığında kayıt yok.",
      "هنوز رکوردی ثبت نشده است.": "Henüz kayıt eklenmedi.",
      "بار فعالی در صف نیست.": "Sırada aktif parti yok.",
      "موجودی فعالی ثبت نشده است.": "Aktif stok kaydı yok.",
      "ضایعاتی ثبت نشده است.": "Fire kaydı yok.",
      "باری ثبت نشده است.": "Yük kaydı yok.",
      "موردی ثبت نشده است": "Kayıt yok",
      "موردی ثبت نشده است.": "Kayıt yok.",
      "موردی در این بازه ثبت نشده است.": "Bu dönemde kayıt yok.",
      "موردی یافت نشد.": "Sonuç bulunamadı.",
      "داده‌ای ثبت نشده است": "Veri yok",
      "بار ورودی یا خروجی یافت نشد.": "Giriş veya çıkış yükü bulunamadı.",
      "بانکی با این نام یافت نشد": "Eşleşen banka bulunamadı",
      "کاربری در این بخش یافت نشد.": "Bu bölümde kullanıcı yok.",
      "تصویری برای این ثبت بارگذاری نشده است.": "Bu kayda fotoğraf eklenmemiş.",
      "هنوز حساب بانکی ثبت نشده است. دکمه «+ افزودن حساب» را بزنید.": "Henüz banka hesabı eklenmedi. \"+ Hesap Ekle\"ye dokunun.",
      "هنوز خریداری ثبت نشده است. از دکمه «افزودن خریدار ثابت» استفاده کنید.": "Henüz alıcı yok. \"Kayıtlı Alıcı Ekle\"yi kullanın.",
      "هنوز راننده‌ای ثبت نشده است. از دکمه «افزودن راننده ثابت» استفاده کنید.": "Henüz şoför yok. \"Kayıtlı Şoför Ekle\"yi kullanın.",
      "هنوز مرغداری در ثبت‌ها وارد نشده است.": "Kayıtlarda henüz çiftlik girilmemiş.",
      "شماره تماس ثبت نشده است.": "Telefon numarası kayıtlı değil.",
      "پروفایل کسب‌وکار اصلی": "Ana İşletme Profili",
      "مدیریت انبارها": "Depo Yönetimi",
      "پشتیبان‌گیری و پایگاه‌داده": "Yedekleme ve Veritabanı",
      "تنظیمات انبار، نرخ‌ها و هشدارها": "Depo, Ücretler ve Uyarılar",
      "امنیت و مدیریت کاربران ابری": "Güvenlik ve Bulut Kullanıcıları",
      "درباره اپلیکیشن و سازنده": "Uygulama ve Geliştirici Hakkında",
      "آموزش تصویری و راهنمای جامع": "Görsel Eğitim ve Kullanım Rehberi",
      "امانی و پالت": "Emanet / Palet",
      "دمای انبار": "Soğuk Zincir",
      "اسکن QR": "QR Tara",
      "رهگیری پارت": "Parti Takibi",
      "ماشین‌حساب": "Hesap Mak.",
      "محاسبه سریع": "Hızlı Hesap",
      "تاریخ انقضای پارت (اختیاری — جهت QR و کنترل ماندگاری)": "Parti Son Kullanma Tarihi (İsteğe bağlı — QR için)",
      "تاریخ انقضای پارت (اختیاری)": "Parti SKT (İsteğe bağlı)",
      "اختیاری (لمس برای انتخاب)": "İsteğe bağlı (Seçmek için dokunun)",
      "+۲۱ روز": "+21g",
      "+۳۰ روز": "+30g",
      "برچسب QR پارت": "Parti QR Etiketi",
      "تاریخچه تغییرات (Audit Log)": "İşlem Geçmişi (Denetim)",
      "سلامت حافظه دستگاه (Storage Health)": "Cihaz Depolama Sağlığı",
      "در حال محاسبه...": "Hesaplanıyor...",
      "بایگانی و سبک‌سازی عکس‌های قدیمی": "Eski Fotoğrafları Arşivle / Temizle",
      "همگام‌سازی خودکار پس‌زمینه (Auto-Sync)": "Otomatik Bulut Senkronizasyonu",
      "آماده": "Hazır",
      "مشاهده تاریخچه تغییرات تیم (Audit Log)": "Ekip İşlem Geçmişini Gör (Audit Log)",
      "مدیریت امانی‌ها (پالت، سبد و کارتن)": "Emanet Palet, Kasa ve Koli Yönetimi",
      "تحویل امانی (خروجی)": "Emanet Verilen (Çıkış)",
      "برگشت امانی (ورودی)": "Emanet İade (Giriş)",
      "پالت": "Palet",
      "سبد": "Kasa",
      "کارتن برگشتی": "İade Koli",
      "طرف حساب (خریدار / راننده)": "Taraf (Alıcı / Şoför)",
      "نام خریدار یا راننده...": "Alıcı veya şoför adı...",
      "مثلاً ۱۰": "örn. 10",
      "توضیح (اختیاری)": "Not (İsteğe bağlı)",
      "پالت چوبی / سبد سبز...": "Ahşap palet / yeşil kasa...",
      "ثبت امانی": "Emanet Kaydet",
      "مانده امانی نزد افراد (تسویه‌نشده)": "Kişilerdeki Açık Emanet Bakiyesi",
      "ارسال گزارش امانی": "Raporu Paylaş",
      "آخرین گردش‌های امانی": "Son Emanet Hareketleri",
      "پایش دمای سردخانه و انبار (Cold-Chain)": "Soğuk Zincir Sıcaklık ve Nem Takibi",
      "محدوده ایمن تخم‌مرغ: ۲°C تا ۱۴°C • رطوبت ۶۵٪ تا ۸۰٪": "İdeal Aralık: 2°C–14°C • Nem %65–%80",
      "دما (°C سانتی‌گراد)": "Sıcaklık (°C)",
      "رطوبت (% اختیاری)": "Nem (% İsteğe bağlı)",
      "مثلاً 8.5": "örn. 8.5",
      "مثلاً 70": "örn. 70",
      "توضیح / وضعیت سالن (اختیاری)": "Not / Depo Durumu (İsteğe bağlı)",
      "مثلاً چیلر نرمال، تهویه روشن...": "örn. Soğutucu normal, havalandırma açık...",
      "ثبت ۲ ثانیه‌ای دما": "Sıcaklığı Kaydet",
      "سوابق ثبت دما": "Sıcaklık Geçmişi",
      "ارسال گزارش بهداشتی": "HACCP Raporunu Paylaş",
      "برچسب QR رهگیری پارت بار": "Parti QR Takip Etiketi",
      "ارسال برچسب": "Etiketi Paylaş",
      "دانلود PNG": "PNG İndir",
      "اسکن QR و رهگیری پارت": "Parti QR Kodu Tara",
      "دوربین را روی برچسب QR پارت بگیرید یا تصویر آن را انتخاب کنید.": "Kamerayı parti QR etiketine tutun veya fotoğraf seçin.",
      "اسکن از عکس": "Fotoğraftan Tara",
      "راه‌اندازی دوربین": "Kamerayı Başlat",
      "یا کد پارت (مثلاً rec_... یا شماره حواله)...": "Veya Parti Kodu / Fiş No girin...",
      "جستجو": "Ara",
      "ماشین‌حساب سریع انبار": "Hızlı Depo Hesap Makinesi",
      "کپی عدد": "Kopyala",
      "درج در فیلد": "Alana Ekle",
      "این ابزار فقط فایل عکسِ ثبت‌های قدیمی‌تر از بازه انتخابی را حذف می‌کند؛": "Bu araç yalnızca seçilen süreden eski fotoğraf dosyalarını siler;",
      "۱۰۰٪ آمارها، مبالغ، تاریخچه و حساب‌ها دست‌نخورده باقی می‌مانند.": "Tüm kayıtlar, tutarlar ve hesaplar %100 korunur.",
      "قدیمی‌تر از ۳۰ روز": "30 Günden Eski",
      "قدیمی‌تر از ۹۰ روز": "90 Günden Eski",
      "قدیمی‌تر از ۱۸۰ روز": "180 Günden Eski",
      "۱. ابتدا دانلود بایگانی عکس‌های قدیمی (JSON)": "1. Önce Eski Fotoğraf Arşivini İndir (JSON)",
      "۲. پاک‌سازی عکس‌های قدیمی و آزادسازی فضا": "2. Eski Fotoğrafları Temizle ve Yer Aç",
      "تاریخچه تغییرات و حسابرسی (Audit Log)": "Ekip Değişiklik ve Denetim Kaydı",
      "ثبت‌ها": "Kayıtlar",
      "سیستم": "Sistem",
      "۹۶ قابلیت": "73 Özellik",
      "۱۲ فصل مصور": "12 Görsel Bölüm",
      "۶ فصل مصور": "6 Görsel Bölüm",
      "پاک‌سازی کامل اطلاعات انبار": "Tüm Depo Verilerini Temizle",
      "تکمیل نشده": "Tamamlanmadı",
      "شرکت پخش / بازرگانی": "Dağıtım / Ticaret Şirketi",
      "مرغداری (تولیدکننده)": "Yumurta Çiftliği (Üretici)",
      "بنکداری / عمده‌فروشی": "Toptancı / Bayi",
      "شرکت پخش": "Dağıtım Şirketi",
      "بنکداری": "Toptancı",
      "ویرایش پروفایل": "Profili Düzenle",
      "اشتراک‌گذاری کارت": "Kartı Paylaş",
      "افزودن انبار جدید": "Yeni Depo Ekle",
      "تم‌های دارک": "Koyu Temalar",
      "تم‌های اصلی": "Açık Temalar",
      "۸ تم دارک": "6 Koyu Tema",
      "۷ تم اصلی": "6 Açık Tema",
      "بلک دارک": "Tam Siyah",
      "مشکی مطلق": "Tam Siyah",
      "قرمز دارک یواش": "Yumuşak Koyu Gül",
      "رز دارک": "Koyu Gül",
      "بلک لایت": "Saf Beyaz",
      "سرمه‌ای سافت": "Yumuşak Lacivert",
      "ذغالی سافت": "Yumuşak Antrasit",
      "رز سافت": "Yumuşak Gül",
      "سبز سافت": "Yumuşak Adaçayı",
      "شنی سافت": "Yumuşak Kum",
      "موکا سافت": "Yumuşak Moka",
      "نیلی سافت": "Yumuşak İndigo",
      "یاسی سافت": "Yumuşak Erik",
      "۸ تم دارک": "8 Koyu Tema",
      "۸ تم دارک سافت (ملایم برای چشم)": "8 Yumuşak Koyu Tema (Göz Dostu)",
      "۷ تم روشن": "7 Açık Tema",
      "پک آیکون و استایل لوگو": "Uygulama Simge Paketi ve Logo Stili",
      "دیفالت": "Varsayılan",
      "لایت": "Açık",
      "دارک": "Koyu",
      "پیکسلی": "Piksel",
      "مینیمال": "Minimal",
      "فانتزی": "Fantastik",
      "ارزهای دیجیتال (دلار $)": "Kripto Paralar (USD $)",
      "سرمه‌ای مدرن": "Modern Lacivert",
      "ذغالی طلایی": "Altın Antrasit",
      "زرشکی دارک": "Koyu Bordo",
      "قرمز دارک": "Koyu Bordo",
      "زمردی دارک": "Koyu Zümrüt",
      "طلایی دارک": "Koyu Kehribar",
      "کهربایی دارک": "Koyu Bakır",
      "قرمز": "Kırmızı",
      "مشکی": "Siyah",
      "آبی": "Mavi",
      "سبز": "Yeşil",
      "زرد": "Sarı",
      "نارنجی": "Turuncu",
      "حالت رنگ لوگوی بالای صفحه": "Üst Logo Renk Modu",
      "تک‌رنگ هم‌تم": "Tek Renk",
      "گرادینت هم‌تم": "Tema Gradyan",
      "چندرنگ رسمی": "Orijinal Renk",
      "اندازه قلم و مقیاس نمایش (مناسب رزولوشن صفحه)": "Yazı Boyutu ve Ekran Ölçeği",
      "بزرگ‌نمایی و کوچک‌نمایی صفحه (Zoom In / Out)": "Sayfa Yakınlaştırma / Uzaklaştırma",
      "خیلی کوچک": "Çok Küçük",
      "کوچک": "Küçük",
      "استاندارد": "Standart",
      "بزرگ": "Büyük",
      "خیلی بزرگ": "Çok Büyük",
      "زوم دو انگشتی یا دوبار لمس": "İki parmakla yakınlaştır veya çift dokun",
      "بازنشانی زوم ۱۰۰٪": "Zumu Sıfırla %100",
      "کوچک‌نمایی (Zoom Out)": "Uzaklaştır",
      "بزرگ‌نمایی (Zoom In)": "Yakınlaştır",
      "امن": "Güvenli",
      "ثبت‌ها:": "Kayıtlar:",
      "تصاویر:": "Fotoğraflar:",
      "رانندگان:": "Şoförler:",
      "واریزی/بدهی:": "Ödemeler:",
      "آخرین بکاپ:": "Son Yedek:",
      "ثبت نشده": "Kayıtlı değil",
      "| تغییرات جدید:": "| Yeni değişiklik:",
      "ارسال مستقیم بکاپ به تلگرام / واتساپ (Share)": "Yedeği WhatsApp / Telegram ile Paylaş",
      "دانلود بکاپ JSON": "JSON Yedeği İndir",
      "بازیابی بکاپ JSON": "JSON Yedeği Geri Yükle",
      "فایل نمونه CSV": "Örnek CSV",
      "ورود از اکسل CSV": "Excel CSV İçe Aktar",
      "سطل زباله": "Çöp Kutusu",
      "سطل زباله و بازیابی (۷ روزه)": "Çöp Kutusu ve Kurtarma (7 Gün)",
      "تخلیه کامل": "Tamamen Boşalt",
      "نرخ‌ها و FIFO": "Ücretler & FIFO",
      "موجودی اولیه (کارتن)": "Başlangıç Stoku (Koli)",
      "نرخ کارگر وانت": "Kamyonet İşçilik Ücreti",
      "نرخ کارگر خاور": "Kamyon İşçilik Ücreti",
      "نرخ کارگر کامیون": "Tır İşçilik Ücreti",
      "سقف روز تازه (FIFO سبز)": "Taze Gün Sınırı (Yeşil)",
      "سقف هشدار (FIFO قرمز)": "Uyarı Gün Sınırı (Kırmızı)",
      "هشدار کمبود موجودی (کارتن)": "Düşük Stok Uyarısı (Koli)",
      "سقف هشدار بدهی (تومان)": "Borç Uyarı Limiti",
      "یادآور بکاپ (هر چند روز)": "Yedek Hatırlatma (Gün)",
      "یادآور بکاپ (هر چند ثبت)": "Yedek Hatırlatma (Kayıt)",
      "فعال‌سازی یادآور هوشمند پشتیبان‌گیری": "Akıllı yedekleme hatırlatıcısını etkinleştir",
      "درخواست رمز عبور در زمان باز کردن برنامه": "Uygulama açılışında şifre iste",
      "تنظیمات بین‌المللی و منطقه‌ای (FA / EN / TR)": "Bölgesel ve Uluslararası Ayarlar (FA / EN / TR)",
      "واحد پول": "Para Birimi",
      "تعداد در کارتن": "Koli İçi Adet",
      "فرمت پلاک": "Plaka Formatı",
      "خودکار (بر اساس زبان)": "Otomatik (Dile Göre)",
      "تومان (IRR)": "Tümen (IRR)",
      "دلار ($ USD)": "ABD Doları ($ USD)",
      "لیر ترکیه (₺ TRY)": "Türk Lirası (₺ TRY)",
      "یورو (€ EUR)": "Euro (€ EUR)",
      "۱۸۰ عددی (۶ شانه)": "180’li (6 Viyol)",
      "۳۶۰ عددی (30-Dozen US)": "360’lı (30 Düzine ABD)",
      "ایران (۴ بخشی)": "İran (4 Parçalı)",
      "ترکیه (TR)": "Türkiye (TR)",
      "بین‌المللی (Global)": "Uluslararası (Global)",
      "ذخیره تنظیمات": "Ayarları Kaydet",
      "غیرفعال": "Devre Dışı",
      "فعال": "Aktif",
      "اتصال سرور ابری ثبت‌نام (Supabase)": "Bulut Sunucu Bağlantısı (Supabase)",
      "راهنما و کد SQL": "Rehber & SQL",
      "آدرس پروژه (Project URL)": "Proje URL",
      "کلید عمومی (Anon Public Key)": "Anon Public Key",
      "ایمیل مدیر کل (Admin Email — دسترسی کامل به تأیید کاربران)": "Yönetici E-postası (Kullanıcı Onay Yetkisi)",
      "ذخیره و اتصال سرور": "Kaydet ve Bağlan",
      "بروزرسانی لیست کاربران": "Kullanıcıları Yenile",
      "همگام‌سازی ابری داده‌ها (Cloud Sync)": "Bulut Veri Senkronizasyonu",
      "انجام نشده": "Henüz yapılmadı",
      "ارسال به ابر (Push)": "Buluta Gönder (Push)",
      "دریافت از ابر (Pull)": "Buluttan Al (Pull)",
      "سطح دسترسی (نقش کاربری) و پلن": "Kullanıcı Rolü ve Plan",
      "مدیریت پلن Pro": "Pro Planı Yönet",
      "مدیر کل": "Yönetici / Sahip",
      "انباردار": "Depo Sorumlusu",
      "حسابدار": "Muhasebe",
      "مدیر داخلی": "İç Yönetici",
      "ناظر": "İzleyici",
      "انتخاب واحد پول": "Para Birimi Seçin",
      "تعداد تخم‌مرغ در کارتن": "Koli İçi Yumurta Adedi",
      "انتخاب فرمت پلاک": "Plaka Formatı Seçin",
      "انتخاب نقش همکار تیمی": "Ekip Rolü Seçin",
      "دسترسی کامل به انبار، قیمت‌ها، سود و زیان و تنظیمات.": "Depo, fiyatlar, kâr/zarar ve ayarlara tam erişim.",
      "پنل مدیریت و تأیید کاربران": "Kullanıcı Onay Paneli",
      "بروزرسانی": "Yenile",
      "کل ثبت‌نامی‌ها": "Toplam Kullanıcı",
      "فعال (تأییدشده)": "Aktif (Onaylı)",
      "غیرفعال / منتظر": "Bekleyen / Pasif",
      "منتظر / غیرفعال": "Bekleyen",
      "فعال‌ها": "Aktifler",
      "قفل محلی دستگاه (پشتیبان)": "Yerel Cihaz Kilidi (Yedek)",
      "نام کاربری محلی": "Yerel Kullanıcı Adı",
      "رمز عبور محلی": "Yerel Şifre",
      "ذخیره رمز محلی": "Yerel Kilidi Kaydet",
      "خروج و قفل برنامه": "Çıkış ve Kilitle",
      "ایده‌پرداز و سازنده:": "Fikir ve Geliştirici:",
      "کانال یوتیوب": "YouTube Kanalı",
      "تلگرام": "Telegram",
      "اینستاگرام": "Instagram",
      "ایمیل": "E-posta",
      "امکانات و قابلیت‌های CoopStock": "CoopStock Özellikleri ve Yetenekleri",
      "۹۶ قابلیت": "96 Özellik",
      "پاک‌سازی کامل اطلاعات": "Tüm Verileri Temizle",
      "آیا مطمئن هستید که می‌خواهید تمام ثبت‌ها، تصاویر، واریزی‌ها، بدهی‌های دستی و لیست رانندگان را حذف کنید؟ پیشنهاد می‌شود پیش از حذف، یک فایل بکاپ JSON دریافت کنید.": "Tüm kayıtları, fotoğrafları, ödemeleri, borçları ve şoförleri silmek istediğinize emin misiniz? Önce JSON yedeği almanız önerilir.",
      "نسخه رایگان (Free)": "Ücretsiz Plan (Free)",
      "نسخه حرفه‌ای (Pro)": "Profesyonel Plan (Pro)",
      "وضعیت فعلی: نسخه حرفه‌ای Pro فعال است": "Mevcut Durum: Pro Plan Aktif",
      "تغییر حالت نمایشی (Free / Pro)": "Önizleme Değiştir (Free / Pro)",
      "جهت دریافت لایسنس تجاری یا فعال‌سازی سازمانی:": "Ticari lisans veya kurumsal aktivasyon için:",
      "• ۱ انبار آفلاین": "• 1 Çevrimdışı Depo",
      "• ثبت ورود/خروج/ضایعات": "• Giriş / Çıkış / Fire Kaydı",
      "• صف FIFO و تاریخچه": "• FIFO Sırası ve Geçmiş",
      "• بکاپ محلی JSON": "• Yerel JSON Yedekleme",
      "• چندانباره نامحدود": "• Sınırsız Çoklu Depo",
      "• همگام‌سازی ابری Supabase": "• Supabase Bulut Senkronizasyonu",
      "• نقش‌های کاربری تیمی": "• Ekip Erişim Rolleri",
      "• گزارش‌های PNG 3x و مطالبات": "• 3x PNG Raporlar ve Alacaklar",
      "انتخاب تاریخ شمسی": "Tarih Seç",
      "همه / پاک کردن": "Tümü / Temizle",
      "انتخاب حرف پلاک ایران": "İran Plaka Harfi Seç",
      "حرف «ع» مخصوص خودروهای باری و عمومی در ابتدای لیست قرار دارد.": "Ticari araçlar için \"ع\" harfi ilk sıradadır.",
      "مشاهده تصویر": "Fotoğrafı Görüntüle",
      "ثبت خروج از قدیمی‌ترین پارت": "En Eski Partiden Çıkış Yap",
      "به کارگران": "Ekibe",
      "به راننده مشخص": "Belirli Şoföre",
      "پیمانکار / کارگر": "Taşeron / Ekip",
      "انتخاب راننده": "Şoför Seç",
      "مبلغ واریزی (تومان)": "Ödeme Tutarı",
      "پر کردن کل مانده بدهی": "Tüm Bakiyeyi Doldur",
      "روش پرداخت": "Ödeme Yöntemi",
      "کارت‌به‌کارت": "Kart / Havale",
      "نقدی": "Nakit",
      "شبا": "EFT / IBAN",
      "چک": "Çek",
      "عکس فیش واریزی": "Ödeme Dekontu Fotoğrafı",
      "ذخیره واریزی": "Ödemeyi Kaydet",
      "بابت کارگران": "Ekip İçin",
      "بابت راننده مشخص": "Şoför İçin",
      "مبلغ بدهی (تومان)": "Borç Tutarı",
      "بابت / دسته‌بندی": "Kategori",
      "مانده قبلی": "Devir Bakiyesi",
      "بارچینی/جابه‌جایی": "İstifleme / Taşıma",
      "پاداش / اضافه‌کار": "Prim / Mesai",
      "کسر خسارت / جریمه": "Kesinti / Ceza",
      "ذخیره بدهی دستی": "Manuel Borcu Kaydet",
      "نام و نام خانوادگی راننده": "Şoför Adı Soyadı",
      "نوع ماشین پیش‌فرض": "Varsayılan Araç Tipi",
      "مدل ماشین پیش‌فرض": "Varsayılan Araç Modeli",
      "اطلاعات حساب بانکی راننده (جهت پرداخت کرایه)": "Şoför Banka Bilgileri (Nakliye Ödemesi)",
      "نام بانک": "Banka Adı",
      "نام صاحب حساب (اختیاری — پیش‌فرض نام راننده)": "Hesap Sahibi (İsteğe bağlı)",
      "شماره کارت (۱۶ رقمی)": "Kart Numarası",
      "شماره حساب": "Hesap Numarası",
      "شماره شبا (IR)": "TR IBAN",
      "ذخیره اطلاعات راننده": "Şoförü Kaydet",
      "پرونده راننده": "Şoför Profili",
      "ویرایش راننده": "Şoförü Düzenle",
      "ویرایش کامل رکورد": "Kaydı Düzenle",
      "تاریخ گزارش (شمسی)": "Rapor Tarihi",
      "ساعت گزارش": "Rapor Saati",
      "الان": "Şimdi",
      "توضیح تکمیلی اختیاری": "İsteğe Bağlı Not",
      "نمایش لیست و عکس‌های ثبت‌های امروز در تصویر گزارش": "Bugünün kayıt ve fotoğraflarını PNG’ye ekle",
      "پیش‌نمایش کارت تصویری رسمی (PNG)": "Resmi Rapor Kartı Önizleme (PNG)",
      "متن رسمی گزارش (قابل ویرایش قبل از ارسال)": "Resmi Rapor Metni (Düzenlenebilir)",
      "ارسال در شبکه‌های اجتماعی": "Sosyal Medyada Paylaş",
      "ذخیره عکس (PNG)": "Görseli Kaydet (PNG)",
      "کپی متن گزارش": "Rapor Metnini Kopyala",
      "کپی متن": "Metni Kopyala",
      "ویرایش و برش تصویر": "Fotoğrafı Kırp ve Döndür",
      "چرخش چپ": "Sola Döndür",
      "چرخش راست": "Sağa Döndür",
      "آزاد": "Serbest",
      "۴:۳": "4:3",
      "۳:۴ (برگه)": "3:4 (Belge)",
      "۱:۱ (مربع)": "1:1 (Kare)",
      "جزئیات کامل ثبت": "Kayıt Detayları",
      "ارسال گزارش این بار": "Bu Yükün Raporunu Paylaş",
      "رسید تحویل با امضا": "İmzalı Teslim Makbuzu",
      "ویرایش این ثبت": "Bu Kaydı Düzenle",
      "انتخاب گزینه": "Seçenek Belirle",
      "نام خریدار / شرکت": "Alıcı / Firma Adı",
      "شماره تماس": "Telefon Numarası",
      "ذخیره اطلاعات خریدار": "Alıcıyı Kaydet",
      "پرونده خریدار": "Alıcı Profili",
      "پرونده مرغداری": "Çiftlik Profili",
      "هشدار موجودی منفی": "Eksi Stok Uyarısı",
      "انتخاب بار مرتبط با ضایعات": "Fire İçin İlgili Yükü Seç",
      "همه بارها": "Tüm Yükler",
      "ورودی‌ها": "Girişler",
      "خروجی‌ها": "Çıkışlar",
      "انتخاب انبار فعال": "Aktif Depoyu Seç",
      "انبار جدید": "Yeni Depo",
      "پروفایل شرکت": "İşletme Profili",
      "لوگو یا تصویر کسب‌وکار": "İşletme Logosu",
      "انتخاب لوگو": "Logo Seç",
      "نام رسمی شرکت": "Resmi Şirket Adı",
      "مدیرعامل / صاحب امضای مجاز": "Yetkili / Müdür",
      "نوع شرکت": "Şirket Türü",
      "شناسه ملی": "Vergi / Kimlik No",
      "شماره ثبت": "Ticaret Sicil No",
      "کد اقتصادی (اختیاری)": "Ekonomik Kod (İsteğe bağlı)",
      "تلفن ثابت": "Sabit Telefon",
      "آدرس کامل": "Tam Adres",
      "لینک لوکیشن (گوگل‌مپ / نشان / بلد)": "Konum Linki (Google Haritalar)",
      "ایمیل (اختیاری)": "E-posta (İsteğe bağlı)",
      "وب‌سایت (اختیاری)": "Web Sitesi (İsteğe bağlı)",
      "شبکه اجتماعی (اینستاگرام/تلگرام)": "Sosyal Medya (@kullanici)",
      "شماره شبا / حساب (اختیاری)": "IBAN / Hesap No (İsteğe bağlı)",
      "ذخیره پروفایل کسب‌وکار": "İşletme Profilini Kaydet",
      "عکس پروفایل یا درب انبار (برای راهنمایی راننده)": "Depo Giriş Fotoğrafı (Şoför Rehberi)",
      "انتخاب عکس": "Fotoğraf Seç",
      "ظرفیت (کارتن)": "Kapasite (Koli)",
      "نوع انبار / شرایط نگهداری": "Depo Tipi / Saklama",
      "سردخانه بالای صفر": "Soğuk Hava Deposu",
      "انبار خنک": "Serin Depo",
      "انبار معمولی": "Standart Depo",
      "تردد آزاد": "Tüm Araçlar",
      "فقط خاور/وانت": "Sadece Kamyon/Kamyonet",
      "نام مسئول انبار": "Depo Sorumlusu",
      "شماره انباردار": "Sorumlu Telefonu",
      "شماره ثابت انبار": "Depo Sabit Telefonu",
      "کد پستی انبار": "Posta Kodu",
      "ساعات پذیرش و تخلیه": "Kabul / Boşaltma Saatleri",
      "محدودیت تردد ماشین": "Araç Giriş Kısıtı",
      "دارای باسکول در محل انبار": "Depoda kantar mevcut",
      "آدرس دقیق انبار": "Tam Depo Adresi",
      "لینک لوکیشن دقیق (گوگل‌مپ / نشان / بلد)": "Tam Konum Linki (Google Haritalar)",
      "ذخیره اطلاعات انبار": "Depo Bilgilerini Kaydet",
      "اشتراک‌گذاری پروفایل": "Profili Paylaş",
      "متن آماده ارسال (شامل لینک قابل کلیک لوکیشن)": "Paylaşıma Hazır Metin (Konum Linkli)",
      "چک دریافتی (طلب)": "Alınan Çek (Alacak)",
      "چک پرداختی (بدهی)": "Verilen Çek (Borç)",
      "طرف حساب (شخص/شرکت)": "Karşı Taraf (Kişi/Firma)",
      "مبلغ (تومان)": "Tutar",
      "تاریخ سررسید (شمسی)": "Vade Tarihi",
      "شناسه صیادی (اختیاری)": "Çek No / Referans (İsteğe bağlı)",
      "توضیحات / بانک": "Banka / Açıklama",
      "ذخیره چک / سررسید": "Çeki Kaydet",
      "رسید تحویل / حواله دیجیتال": "Dijital Teslim Makbuzu",
      "امضای انباردار": "Depo Sorumlusu İmzası",
      "امضای راننده / خریدار": "Şoför / Alıcı İmzası",
      "امضای کارگر ارشد": "Ekip Başı İmzası",
      "متن خلاصه رسید": "Makbuz Özet Metni",
      "ثبت امضای لمسی": "Dokunmatik İmza",
      "با انگشت دست در این کادر امضا بزنید": "Parmağınızla bu kutuya imza atın",
      "ذخیره به‌عنوان امضای پیش‌فرض من (انباردار)": "Varsayılan imzam olarak kaydet",
      "حذف امضا": "İmzayı Sil",
      "تأیید امضا": "İmzayı Onayla",
      "انبارگردانی سریع و تطبیق موجودی": "Hızlı Stok Sayımı ve Eşitleme",
      "موجودی ثبت‌شده در سیستم": "Sistemdeki Kayıtlı Stok",
      "موجودی واقعی شمارش‌شده کف انبار (کارتن)": "Depoda Sayılan Gerçek Stok (Koli)",
      "توضیح انبارگردانی (اختیاری)": "Sayım Notu (İsteğe bağlı)",
      "ثبت تطبیق و تراز موجودی": "Stok Farkını Eşitle",
      "تنظیم دستی نرخ ارز (تومان)": "Manuel Döviz Kuru Ayarı",
      "قیمت دلار آمریکا (تومان)": "ABD Doları Kuru",
      "قیمت یورو (تومان)": "Euro Kuru",
      "قیمت لیر ترکیه (تومان)": "Türk Lirası Kuru",
      "دریافت آنلاین": "Çevrimiçi Güncelle",
      "ذخیره نرخ‌ها": "Kurları Kaydet",
      "مشخصات کارگر ارشد / پیمانکار": "Ekip Başı / Taşeron Bilgileri",
      "نام و نام خانوادگی پیمانکار": "Taşeron Adı Soyadı",
      "پیمانکار پیش‌فرض (کل بارها خودکار به حساب این نفر منظور شود)": "Varsayılan taşeron (yükler otomatik atanır)",
      "حساب‌های بانکی پیمانکار": "Taşeron Banka Hesapları",
      "افزودن حساب": "Hesap Ekle",
      "ذخیره مشخصات پیمانکار": "Taşeronu Kaydet",
      "ثبت اطلاعات حساب بانکی": "Banka Hesabı Ekle",
      "نام بانک (بانک‌های ایران)": "Banka Adı",
      "نام صاحب حساب (اختیاری — پیش‌فرض نام پیمانکار)": "Hesap Sahibi (İsteğe bağlı)",
      "شماره شبا (۲۴ رقمی با IR)": "TR IBAN",
      "ثبت این حساب بانکی": "Banka Hesabını Kaydet",
      "انتخاب بانک": "Banka Seç",
      "کارگران (تیم انبار)": "Depo Ekibi",
      "پیمانکار پیش‌فرض انبار": "Varsayılan Depo Ekibi",
      "مشخصات کارگر ارشد": "Ekip Bilgileri",
      "ثبت واریزی / تسویه": "Ödeme / Hesap Kapat",
      "پاداش / کسر خسارت": "Prim / Kesinti",
      "ریز ماشین‌ها و واریزی‌های این دوره": "Bu Dönemdeki Araçlar ve Ödemeler",
      "پیش‌نمایش صورت‌حساب تصویری رسمی (PNG)": "Resmi Ekstre Önizleme (PNG)",
      "متن خلاصه صورت‌حساب (قابل ویرایش قبل از ارسال)": "Ekstre Özeti (Düzenlenebilir)",
      "ارسال صورت‌حساب در شبکه‌های اجتماعی": "Ekstreyi Paylaş",
      "عکس PNG": "PNG Kaydet",
      "نمایش جزئیات مالی و هزینه‌ها (مخصوص مدیر و حسابدار)": "Finansal detayları ve maliyetleri göster (Yönetici/Muhasebe)",
      "نمایش عکس‌های مستندات در کارت تصویری": "Belge fotoğraflarını PNG kartında göster",
      "پیش‌نمایش کارت تصویری گزارش (PNG)": "Rapor Kartı Önizleme (PNG)",
      "متن خلاصه گزارش (قابل ویرایش قبل از ارسال)": "Rapor Özeti (Düzenlenebilir)",
      "ارسال کارت تصویری + متن": "PNG Kart + Metin Paylaş",
      "ارسال متن + فایل اصلی عکس‌ها (کیفیت کامل)": "Metin + Orijinal Fotoğrafları Paylaş",
      "گزارش تسویه رانندگان": "Şoför Hesap Raporu",
      "ثبت دریافتی از خریدار": "Alıcı Tahsilatı Kaydet",
      "ثبت دریافتی": "Tahsilat Ekle",
      "مبلغ دریافتی": "Alınan Tutar",
      "پر کردن کل مانده طلب": "Tüm Alacağı Doldur",
      "روش دریافت": "Tahsilat Yöntemi",
      "ذخیره دریافتی خریدار": "Tahsilatı Kaydet",
      "ارسال اطلاعات پرداخت کرایه (حسابدار)": "Şoför Nakliye Ödeme Emri (Muhasebe)",
      "اطلاعات حساب بانکی این راننده هنوز ثبت نشده است.": "Bu şoförün banka hesabı henüz kayıtlı değil.",
      "ثبت حساب راننده": "Şoför Hesabı Ekle",
      "مبلغ کرایه جهت پرداخت": "Ödenecek Nakliye Tutarı",
      "توضیح برای حسابدار (اختیاری)": "Muhasebe İçin Not (İsteğe bağlı)",
      "پیش‌نمایش حواله تصویری پرداخت کرایه (PNG)": "Ödeme Emri Önizleme (PNG)",
      "متن رسمی ارسال به حسابدار (قابل ویرایش)": "Muhasebeye Resmi Metin (Düzenlenebilir)",
      "ارسال مستقیم برای حسابدار": "Muhasebeye Direkt Gönder",
      "کپی متن حواله": "Ödeme Metnini Kopyala",
      "راه‌اندازی ثبت‌نام ابری رایگان (Supabase)": "Ücretsiz Bulut Kurulumu (Supabase)",
      "کپی کد SQL": "SQL Kodunu Kopyala",
      "برش و چرخش": "Kırp ve Döndür",
      "باسکول اختصاصی": "Özel Kantar",
      "سردخانه دارد": "Soğuk Hava Var",
      "کد یکتا / پروانه بهره‌برداری": "Çiftlik Ruhsat No",
      "ظرفیت گله (قطعه)": "Sürü Kapasitesi",
      "تعداد سالن‌ها": "Kümes Sayısı",
      "تولید روزانه (کارتن)": "Günlük Üretim (Koli)",
      "شماره پروانه کسب": "İşletme Ruhsat No",
      "ساعات کاری حجره": "Çalışma Saatleri",
      "از سوابق": "Geçmişten",
      "پیمانکار پیش‌فرض": "Varsayılan Taşeron",
      "ثبت ثابت": "Kişiyi Kaydet",
      "ثبت واریزی به راننده": "Şoföre Ödeme Yap",
      "ثبت بدهی دستی": "Manuel Borç Ekle",
      "ارسال پروفایل": "Profili Paylaş",
      "حذف از دیتابیس": "Listeden Sil",
      "حذف اتصال": "Bağlantıyı Kaldır",
      "صدور صورت‌حساب راننده (PNG)": "Şoför Ekstresi (PNG)",
      "صدور فاکتور / صورت‌حساب خریدار (PNG)": "Alıcı Fatura / Ekstresi (PNG)",
      "تأیید و فعال‌سازی حساب": "Hesabı Onayla ve Etkinleştir",
      "غیرفعال کردن دسترسی": "Erişimi Kapat",
      "تاریخ": "Tarih",
      "تاریخ / ساعت": "Tarih / Saat",
      "تعداد": "Miktar",
      "ماشین": "Araç",
      "عملیات": "İşlem",
      "وضعیت": "Durum",
      "طرف حساب": "Karşı Taraf",
      "مرغداری / فروشنده": "Çiftlik / Satıcı",
      "راننده و پلاک": "Şoför ve Plaka",
      "واریزی": "Ödeme",
      "مورد": "Kayıt",
      "لیست بانک‌ها": "Banka Listesi",
      "جستجو در کل اپ (راننده، پلاک، کارتن، حواله، مالی...)": "Her şeyde ara (şoför, plaka, koli, fiş, finans...)",
      "فیلتر سریع در راننده، پلاک، خریدار، مرغداری، حواله، تاریخ...": "Şoför, plaka, alıcı, çiftlik, fiş, tarih filtrele...",
      "جستجوی نام، موبایل یا پلاک راننده...": "Şoför adı, telefon veya plaka ara...",
      "جستجوی نام یا موبایل خریدار...": "Alıcı adı veya telefon ara...",
      "جستجوی نام مرغداری...": "Çiftlik adı ara...",
      "جستجوی نام، ایمیل یا موبایل کاربر...": "Kullanıcı adı, e-posta veya telefon ara...",
      "جستجو در راننده، پلاک، مرغداری، خریدار، تاریخ...": "Şoför, plaka, çiftlik, alıcı, tarih ara...",
      "جستجوی نام بانک (مثلاً ملت، ملی، سامان، بلو...)": "Banka adı ara (Ziraat, İş Bankası, Garanti...)",
      "انتخاب یا تایپ نام بانک...": "Banka seçin veya yazın...",
      "نام راننده...": "Şoför adı...",
      "نام انباردار": "Depo sorumlusu",
      "توضیحات تکمیلی...": "Ek notlar...",
      "شماره پیگیری یا توضیح...": "Dekont no veya açıklama...",
      "شماره پیگیری یا چک...": "Referans no veya çek...",
      "نام بانک یا بابت...": "Banka veya açıklama...",
      "آدرس کامل برای ارسال به رانندگان...": "Şoförlere gönderilecek tam adres...",
      "آدرس، شرایط تسویه یا یادداشت...": "Adres, ödeme koşulları veya not...",
      "استان، شهر، خیابان، پلاک...": "İl, ilçe, cadde, kapı no...",
      "توضیحات قرارداد، تعداد نفرات معمول یا یادداشت...": "Sözleşme notu, ekip sayısı...",
      "توضیحات مانده قبلی یا کار انجام‌شده...": "Devir bakiyesi veya iş açıklaması...",
      "توضیحات مسیر، شماره دوم یا یادداشت...": "Rota notu, ikinci telefon...",
      "در صورت تفاوت با نام راننده وارد کنید": "Şoför adından farklıysa girin",
      "در صورت تفاوت با نام پیمانکار وارد کنید": "Taşeron adından farklıysa girin",
      "ابتدا": "Başlangıç",
      "۰ = غیرفعال": "0 = Kapalı",
      "مثلاً ۱۷۱": "örn. 171",
      "مثلاً ۱۱.۵": "örn. 11.5",
      "مثلاً ۱,۲۵۰,۰۰۰": "örn. 450",
      "مثلاً نطنزی": "örn. Anadolu Çiftliği",
      "مثلاً آقای صادقی یا شرکت مرغک": "örn. Yıldız Gıda Ltd.",
      "مثلاً ۱۴۰۵-۱۲۸": "örn. 2026-128",
      "مثلاً علی رضایی": "örn. Mehmet Yılmaz",
      "مثلاً انبار تهران": "örn. İstanbul Merkez Depo",
      "مثلاً ۵,۰۰۰": "örn. 5.000",
      "مثلاً ۱۲۴۰": "örn. 1240",
      "مثلاً انبارگردانی پایان هفته": "örn. Hafta sonu stok sayımı",
      "مثلاً: کل بار فردا صبح بارگیری می‌شود...": "örn. Kalan yük yarın sabah yüklenecek...",
      "مثلاً فوری تسویه شود...": "örn. Acil ödeme yapılsın...",
      "مثلاً ۲۵,۰۰۰,۰۰۰": "örn. 25.000",
      "مثلاً ۱۵,۰۰۰,۰۰۰": "örn. 15.000",
      "مثلاً ۴۰,۰۰۰,۰۰۰": "örn. 40.000",
      "مثلاً ۵۰,۰۰۰,۰۰۰": "örn. 50.000",
      "۰۹۱۲...": "0532...",
      "۰۲۱...": "0212...",
      "۰۹۱۲۳۴۵۶۷۸۹": "0532 123 45 67",
      "تنظیمات ذخیره شد": "Ayarlar kaydedildi",
      "ذخیره شد": "Kaydedildi",
      "کپی شد": "Panoya kopyalandı",
      "حذف شد": "Silindi",
      "با موفقیت ثبت شد": "Başarıyla kaydedildi",
      "تغییرات ذخیره شد": "Değişiklikler kaydedildi",
      "رکورد با موفقیت ثبت شد": "Kayıt başarıyla eklendi",
      "رکورد به سطل زباله منتقل شد (قابل بازیابی تا ۷ روز)": "Çöp kutusuna taşındı (7 gün içinde kurtarılabilir)",
      "تمام تغییرات رکورد ذخیره شد": "Tüm kayıt değişiklikleri kaydedildi",
      "واریزی ذخیره شد": "Ödeme kaydedildi",
      "واریزی به سطل زباله منتقل شد": "Ödeme çöp kutusuna taşındı",
      "بدهی دستی به سطل زباله منتقل شد": "Manuel borç çöp kutusuna taşındı",
      "چک / سررسید ذخیره شد": "Çek / vade kaydedildi",
      "چک به سطل زباله منتقل شد": "Çek çöp kutusuna taşındı",
      "اطلاعات راننده ذخیره شد": "Şoför bilgileri kaydedildi",
      "راننده از دیتابیس حذف شد": "Şoför silindi",
      "اطلاعات خریدار ذخیره شد": "Alıcı bilgileri kaydedildi",
      "خریدار از دیتابیس حذف شد": "Alıcı silindi",
      "مشخصات کارگر ارشد و حساب‌ها ذخیره شد": "Taşeron ve banka hesapları kaydedildi",
      "پروفایل انبار ذخیره شد": "Depo profili kaydedildi",
      "پروفایل کسب‌وکار ذخیره شد": "İşletme profili kaydedildi",
      "تمام اطلاعات انبار پاک‌سازی شد": "Tüm depo verileri temizlendi",
      "پلاک و مشخصات ماشین راننده خودکار تکمیل شد": "Şoför plaka ve araç bilgileri otomatik doldu",
      "تصویر با فرمت JPG دانلود شد": "Fotoğraf JPG olarak indirildi",
      "تصویر با موفقیت برش و ذخیره شد": "Fotoğraf kırpıldı ve kaydedildi",
      "کارت تصویری ذخیره شد": "PNG kartı kaydedildi",
      "کارت تصویری گزارش ذخیره شد": "Rapor PNG kaydedildi",
      "متن گزارش کپی شد": "Rapor metni kopyalandı",
      "متن رسید کپی شد": "Makbuz metni kopyalandı",
      "متن صورت‌حساب کپی شد": "Ekstre metni kopyalandı",
      "متن پروفایل کپی شد": "Profil metni kopyalandı",
      "فایل اکسل دانلود شد": "Excel CSV indirildi",
      "نرخ لحظه‌ای ارز بروزرسانی شد": "Canlı döviz kurları güncellendi",
      "نرخ‌های ارز ذخیره شد": "Döviz kurları kaydedildi",
      "امضای لمسی روی رسید ثبت شد": "Dokunmatik imza makbuza eklendi",
      "امضای لمسی روی صورت‌حساب ثبت شد": "Dokunmatik imza ekstreye eklendi",
      "خوش آمدید به CoopStock نسخه ۸.۱۰.۱۰": "CoopStock v8.10.10 sürümüne hoş geldiniz",
      "تفاوت: ۰ کارتن": "Fark: 0 Koli",
      "معادل کل: ۰ کارتن": "Toplam Eşdeğer: 0 Koli",
      "نرخ: ۰٪": "Oran: %0",
      "۱ انبار": "1 Depo",
      "ماه قبل": "Önceki Ay",
      "ماه بعد": "Sonraki Ay",
      "سال قبل": "Önceki Yıl",
      "سال بعد": "Sonraki Yıl",
    
        // --- Simplified UI Copy (v8.10.10) ---
        'پیمانکار پیش‌فرض انبار': 'Varsayılan Taşeron',
        'نام کاربری': 'Kullanıcı Adı',
        'ایمیل حساب کاربری': 'Hesap E-postası',
        'نمایش رمز عبور': 'Şifreyi göster',
        'مخفی کردن رمز عبور': 'Şifreyi gizle',
        'متصل به پارت': 'Bağlı Parti',
        'پارت ورودی انبار': 'Depo Giriş Partisi',
        'ثبت ورودی مستقیم': 'Doğrudan Giriş Kaydı',
        'بدون نام مرغداری': 'Çiftlik belirtilmedi',
        'انتخاب بار ورودی مرجع': 'Referans Giriş Partisi Seç',
        'با انتخاب بار ورودی، تعداد کارتن، وزن کارتن، نوع بار و عکس‌های بار و باسکول به‌صورت خودکار پر می‌شوند (راننده، ماشین و پلاک مستقل می‌مانند).': 'Bir giriş partisi seçildiğinde koli adedi, koli ağırlığı, yük türü ve yük/kantar fotoğrafları otomatik doldurulur (sürücü, araç ve plaka bağımsız kalır).',
        'جستجو بر اساس مرغداری، تاریخ، نوع بار، راننده یا تعداد...': 'Çiftlik, tarih, yük türü, şoför veya adede göre ara...',
        'موجودی‌دار (باقی‌مانده)': 'Stokta Olan (Kalan)',
        'همه بارهای ورودی': 'Tüm Giriş Partileri',
        'جابجایی در انبار: بدون تغییر در موجودی انبار، فقط زحمت و هزینه کارگران (بر اساس تفکیک وانت، خاور یا کامیون) در حساب مالی و گزارش‌ها ثبت می‌شود.': 'Depo İçi Taşıma: Depo stok miktarını değiştirmez; yalnızca araç türüne göre (Kamyonet, Kamyon, Tır) ekip işçilik ücretini mali hesaba ve raporlara işler.',
        'در حال آماده‌سازی انبار...': 'Depo hazırlanıyor...',
        'کارفرمای کارگران': 'Ekip İşvereni',
        'مدیریت و حسابداری': 'Yönetim ve Muhasebe',
        'مدیر و حسابداری': 'Yönetim ve Muhasebe',
        'حسابداری و تسویه': 'Muhasebe ve Ödeme',
        'لیست کارکرد و طلب': 'Çalışma ve Bakiye Listesi',
        'ثبت و گرفتن رسید امضادار راننده': 'Kaydet ve İmzalı Şoför Fişi Al',
        'ثبت بار و باز شدن فوری رسید امضادار برای راننده': 'Yükü kaydet ve şoför için imzalı teslim fişini hemen aç',
        'فیلتر': 'Filtre',
        'فیلترهای تاریخچه': 'Geçmiş Filtreleri',
        'اجاره و هزینه‌های ثابت': 'Kira ve Sabit Giderler',
        'ثبت هزینه': 'Gider Ekle',
        '☑ انتخاب': '☑ Seç',
        'ارسال لیست': 'Listeyi Paylaş',
        'انتخاب چندتایی': 'Çoklu Seçim',
        'انتخاب چندتایی برای گزارش': 'Rapor İçin Çoklu Seçim',
        'وضعیت ملک': 'Mülkiyet Durumu',
        'ملکی': 'Mülk',
        'استیجاری': 'Kiralık',
        'نام موجر': 'Ev Sahibi Adı',
        'نام مالک': 'Mülk Sahibi Adı',
        'موبایل موجر': 'Ev Sahibi Telefonu',
        'اجاره ماهانه': 'Aylık Kira',
        'روز سررسید (۱ تا ۳۰)': 'Ödeme Günü (1–30)',
        'رهن / پول پیش': 'Depozito / Teminat',
        '۱× اجاره': '1× Kira',
        '۲× اجاره': '2× Kira',
        'شروع قرارداد': 'Sözleşme Başlangıcı',
        'پایان قرارداد': 'Sözleşme Bitişi',
        'انتخاب تاریخ': 'Tarih Seçin',
        'بانک موجر': 'Ev Sahibi Bankası',
        'کارت / حساب': 'Kart / Hesap',
        'شماره کارت یا حساب': 'Kart veya hesap numarası',
        'شبا / IBAN': 'IBAN',
        'عکس قرارداد (اختیاری)': 'Sözleşme Fotoğrafı (İsteğe Bağlı)',
        'انتخاب': 'Seç',
        'رسید رسمی تحویل / دریافت بار': 'Resmi Yük Teslim / Tesellüm Fişi',
        'امضای راننده / تحویل‌گیرنده': 'Şoför / Teslim Alan İmzası',
        'عکس جلوی ماشین و راننده (پایین رسید)': 'Araç Önü ve Şoför Fotoğrafı (Fiş Altı)',
        'یک عکس جداگانه از جلوی ماشین (پلاک) و راننده بگیرید تا با کیفیت بالا در پایین رسید ثبت شود.': 'Fişin altına yüksek kalitede eklemek için aracın önünün (plaka) ve şoförün ayrı bir fotoğrafını çekin.',
        'متن رسمی رسید (تولید خودکار از اطلاعات ثبت)': 'Resmi Fiş Metni (Kayıttan Otomatik)',
        'بازسازی خودکار': 'Yeniden Oluştur',
        'پیش‌نمایش کارت رسید (PNG)': 'Fiş Kartı Önizlemesi (PNG)',
        'متن آماده ارسال برای راننده و مدیریت': 'Şoför ve Yönetim İçin Hazır Metin',
        'ارسال رسید (عکس + متن) برای راننده / مدیریت': 'Fişi Paylaş (Görsel + Metin)',
        'ارسال مستقیم واتساپ به راننده': 'Şoföre Doğrudan WhatsApp Gönder',
        'کپی متن رسید': 'Fiş Metnini Kopyala',
        'تایید عملیات': 'İşlemi Onayla',
        'تایید': 'Onayla',
        'گزارش کارفرمای کارگران': 'Ekip İşvereni Raporu',
        'پیش‌نمایش کارت تصویری (PNG)': 'Görsel Kart Önizlemesi (PNG)',
        'متن گزارش (آماده ارسال)': 'Rapor Metni (Paylaşıma Hazır)',
        'ارسال برای کارفرمای کارگران': 'Ekip İşverenine Gönder',
        'ارسال هوشمند گالری': 'Akıllı Galeri Paylaşımı',
        'خروجی PDF یکپارچه کل عکس‌ها': 'Tüm Fotoğrafları Tek PDF Olarak Dışa Aktar',
        'ارسال مستقیم دسته‌ای (۸تایی — سازگار با اندروید و تلگرام/واتساپ):': 'Toplu Doğrudan Paylaşım (8’li — Android ve WhatsApp/Telegram uyumlu):',
        'ثبت اجاره / هزینه ثابت': 'Kira / Sabit Gider Kaydet',
        'نوع هزینه': 'Gider Türü',
        'تاریخ پرداخت': 'Ödeme Tarihi',
        'عکس فیش / قبض': 'Dekont / Fatura Fotoğrafı',
        'ذخیره پرداخت': 'Ödemeyi Kaydet',
        'مثلاً اجاره آذر یا برق سردخانه': 'Örn. Aylık kira veya soğuk hava elektriği',
        'گزارش لیست سرویس‌های کارگران': 'Ekip Sefer Listesi Raporu',
        'متن لیست‌وار (آماده ارسال)': 'Liste Metni (Paylaşıma Hazır)',
        'ذخیره PNG': 'PNG Kaydet',
        'حواله اجاره انبار': 'Depo Kira Ödeme Fişi',
        'مبلغ اجاره': 'Kira Tutarı',
        'بابت ماه / توضیح': 'Ay / Açıklama',
        'مثلاً اجاره آذرماه': 'Örn. Aralık Kirası',
        'گزارش دوره‌ای طرف‌حساب': 'Cari Dönemsel Ekstre',
        'نمایش مبالغ و مانده حساب (برای مدیر)': 'Tutarları ve Hesap Bakiyesini Göster (Yönetici)',
        'روز و تاریخ': 'Gün ve Tarih',
        'متن گزارش (قابل ویرایش)': 'Rapor Metni (Düzenlenebilir)',
        'ارسال گزارش (PNG + متن)': 'Raporu Paylaş (PNG + Metin)',
        'ارسال گزارش (عکس + متن)': 'Raporu Paylaş (Görsel + Metin)',
        'دوربین را روی برچسب QR بگیرید یا تصویر آن را انتخاب کنید.': 'Kamerayı QR etiketine doğrultun veya görselini seçin.',
        'موارد دلخواه را تیک بزنید': 'İstediğiniz kayıtları işaretleyin',
        'گزارش اطلاع‌رسانی': 'Bilgilendirme Raporu',
        'گزارش انتخابی': 'Seçili Kayıtlar Raporu',
        'اطلاع‌رسانی (بدون حساب)': 'Bilgilendirme (Hesapsız)',
        'حواله حسابدار (با حساب)': 'Muhasebe Fişi (Bakiyeli)',
        'توضیح / عنوان دلخواه (اختیاری)': 'Özel Başlık / Not (İsteğe Bağlı)',
        'متن رسمی گزارش (مرتب‌شده بر اساس تاریخ)': 'Resmi Rapor Metni (Tarihe Göre Sıralı)',
        'بکاپ سریع پایان شیفت (JSON)': 'Vardiya Sonu Hızlı Yedek (JSON)',
        'بیت‌کوین (BTC) به دلار': 'Bitcoin (BTC) / USD',
        'اتریوم (ETH) به دلار': 'Ethereum (ETH) / USD',
        'ریپل (XRP) به دلار': 'Ripple (XRP) / USD',
        'ش': 'C',
        'ی': 'P',
        'د': 'P',
        'س': 'S',
        'چ': 'Ç',
        'پ': 'P',
        'ج': 'C',
        'خطای جزئی رخ داد.': 'Küçük bir hata oluştu.',
        'کاربر': 'Kullanıcı',
        'فروردین': 'Ocak',
        'اتصال به بار ورودی انبار': 'Depo Giriş Partisine Bağla',
        'اتصال به بار ورودی انبار مبدأ': 'Kaynak Depo Girişine Bağla',
        'اتصال جابجایی به بار ورودی انبار': 'Taşımayı Giriş Partisine Bağla',
        'اختیاری • کپی خودکار تعداد، وزن و عکس‌ها': 'İsteğe bağlı • Adet, ağırlık ve fotoğrafları kopyalar',
        'پارت مرجع متصل شد • راننده و پلاک مستقل می‌مانند': 'Referans parti bağlandı • Sürücü ve plaka bağımsız kalır',
        'فهرست پارت‌ها': 'Partileri Gör',
        'قطع اتصال': 'Bağlantıyı Kes',
        'مبدأ / تأمین‌کننده': 'Kaynak / Tedarikçi',
        'نوع بار و وزن کارتن': 'Yük Türü ve Koli Ağırlığı',
        'باقی‌مانده پارت': 'Kalan Parti Stoku',
        'پیوست‌های خودکار': 'Otomatik Eklenen Medya',
        'بدون عکس پیوست': 'Ekli fotoğraf yok',
        'دارای عکس بار/باسکول': 'Yük/kantar fotoğrafı mevcut',
        'پیمانکار پیش‌فرض (کل بارها خودکار به حساب این نفر منظور شود)': 'Varsayılan Taşeron',
        'جستجو در تاریخچه...': 'Geçmişte ara...',
        'فیلتر سریع در راننده، پلاک، خریدار، مرغداری، حواله، تاریخ...': 'Geçmişte ara...',
        'قیمت هر کارتن (اختیاری)': 'Birim Fiyat (Ops.)',
        'قیمت فی هر کارتن (تومان — اختیاری جهت محاسبه سود و فاکتور)': 'Birim Fiyat (Ops.)',
        'ایمیل مدیر کل': 'Yönetici E-posta',
        'ایمیل مدیر کل (Admin Email — دسترسی کامل به تأیید کاربران)': 'Yönetici E-posta',
        'تاریخ انقضا (اختیاری)': 'SKT (Ops.)',
        'تاریخ انقضای پارت (اختیاری — جهت QR و کنترل ماندگاری)': 'SKT (Ops.)',
        'جستجو در کل اپ...': 'Uygulamada ara...',
        'جستجو در کل اپ (راننده، پلاک، کارتن، حواله، مالی...)': 'Uygulamada ara...',
        'نمایش هزینه‌ها و مالی': 'Finansı Göster',
        'نمایش جزئیات مالی و هزینه‌ها (مخصوص مدیر و حسابدار)': 'Finansı Göster',
        'نمایش عکس‌ها در گزارش': 'Fotoğrafları Ekle',
        'نمایش لیست و عکس‌های ثبت‌های امروز در تصویر گزارش': 'Fotoğrafları Ekle',
        'جستجوی بار...': 'Yük ara...',
        'جستجو در راننده، پلاک، مرغداری، خریدار، تاریخ...': 'Yük ara...',
        'عکس درب انبار': 'Depo Fotoğrafı',
        'عکس پروفایل یا درب انبار (برای راهنمایی راننده)': 'Depo Fotoğrafı',
        'جستجوی بانک...': 'Banka ara...',
        'جستجوی نام بانک (مثلاً ملت، ملی، سامان، بلو...)': 'Banka ara...',
        'صاحب حساب (اختیاری)': 'Hesap Sahibi',
        'نام صاحب حساب (اختیاری — پیش‌فرض نام پیمانکار)': 'Hesap Sahibi',
        'متن صورت‌حساب': 'Ekstre Metni',
        'متن خلاصه صورت‌حساب (قابل ویرایش قبل از ارسال)': 'Ekstre Metni',
        'اندازه قلم': 'Yazı Boyutu',
        'اندازه قلم و مقیاس نمایش (مناسب رزولوشن صفحه)': 'Yazı Boyutu',
        'حساب بانکی راننده': 'Şoför Banka Bilgisi',
        'اطلاعات حساب بانکی راننده (جهت پرداخت کرایه)': 'Şoför Banka Bilgisi',
        'نام صاحب حساب (اختیاری — پیش‌فرض نام راننده)': 'Hesap Sahibi',
        'زوم صفحه': 'Sayfa Yakınlaştırma',
        'بزرگ‌نمایی و کوچک‌نمایی صفحه (Zoom In / Out)': 'Sayfa Yakınlaştırma',
        'ارسال بکاپ': 'Yedek Paylaş',
        'ارسال مستقیم بکاپ به تلگرام / واتساپ (Share)': 'Yedek Paylaş',
        'تنظیمات منطقه‌ای': 'Bölgesel Ayarlar',
        'تنظیمات بین‌المللی و منطقه‌ای (FA / EN / TR)': 'Bölgesel Ayarlar',
        'متن اشتراک‌گذاری': 'Paylaşım Metni',
        'متن آماده ارسال (شامل لینک قابل کلیک لوکیشن)': 'Paylaşım Metni',
        'ورود به پنل انبار': 'CoopStock Giriş',
        'ورود یا ثبت‌نام برای دسترسی به پنل انبارداری': 'CoopStock Giriş',
        'تراز مالی کل': 'Genel Bakiye',
        'تراز مالی کل (با احتساب بدهی دستی و واریزی)': 'Genel Bakiye',
        'متن گزارش': 'Rapor Metni',
        'متن خلاصه گزارش (قابل ویرایش قبل از ارسال)': 'Rapor Metni',
        'ذخیره به عنوان امضای پیش‌فرض': 'Varsayılan imza yap',
        'ذخیره به‌عنوان امضای پیش‌فرض من (انباردار)': 'Varsayılan imza yap',
        'پیش‌نمایش حواله': 'Ödeme Önizleme',
        'پیش‌نمایش حواله تصویری پرداخت کرایه (PNG)': 'Ödeme Önizleme',
        'متن رسمی گزارش (قابل ویرایش قبل از ارسال)': 'Rapor Metni',
        'ارسال با عکس‌های اصلی': 'Orijinal Fotoğrafları Paylaş',
        'ارسال متن + فایل اصلی عکس‌ها (کیفیت کامل)': 'Orijinal Fotoğrafları Paylaş',
        'قفل هنگام ورود': 'Açılışta Kilit',
        'درخواست رمز عبور در زمان باز کردن برنامه': 'Açılışta Kilit',
        'شمارش واقعی (کارتن)': 'Gerçek Sayım',
        'موجودی واقعی شمارش‌شده کف انبار (کارتن)': 'Gerçek Sayım',
        'متن حواله': 'Ödeme Metni',
        'متن رسمی ارسال به حسابدار (قابل ویرایش)': 'Ödeme Metni',
        'لینک لوکیشن': 'Konum Linki',
        'لینک لوکیشن دقیق (گوگل‌مپ / نشان / بلد)': 'Konum Linki',
        'انتقال بین انبارها': 'Transfer',
        'انتقال بار بین انبارها (حواله انتقالی)': 'Transfer',
        'دمای سردخانه': 'Soğuk Zincir',
        'پایش دمای سردخانه و انبار (Cold-Chain)': 'Soğuk Zincir',
        'همگام‌سازی خودکار': 'Oto Senkron',
        'همگام‌سازی خودکار پس‌زمینه (Auto-Sync)': 'Oto Senkron',
        'تاریخچه تغییرات': 'İşlem Geçmişi',
        'مشاهده تاریخچه تغییرات تیم (Audit Log)': 'İşlem Geçmişi',
        'پیش‌نمایش صورت‌حساب': 'Ekstre Önizleme',
        'پیش‌نمایش صورت‌حساب تصویری رسمی (PNG)': 'Ekstre Önizleme',
        'تاریخچه تغییرات و حسابرسی (Audit Log)': 'İşlem Geçmişi',
        'حواله کرایه راننده': 'Şoför Ödeme Emri',
        'ارسال اطلاعات پرداخت کرایه (حسابدار)': 'Şoför Ödeme Emri',
        'یادآور بکاپ': 'Yedek Hatırlatıcı',
        'فعال‌سازی یادآور هوشمند پشتیبان‌گیری': 'Yedek Hatırlatıcı',
        'همگام‌سازی ابری': 'Bulut Senkron',
        'همگام‌سازی ابری داده‌ها (Cloud Sync)': 'Bulut Senkron',
        'نمایش عکس‌ها در کارت': 'Fotoğrafları Ekle',
        'نمایش عکس‌های مستندات در کارت تصویری': 'Fotoğrafları Ekle',
        'جستجوی راننده...': 'Şoför ara...',
        'جستجوی نام، موبایل یا پلاک راننده...': 'Şoför ara...',
        'جستجوی کاربر...': 'Kullanıcı ara...',
        'جستجوی نام، ایمیل یا موبایل کاربر...': 'Kullanıcı ara...',
        'جابجایی': 'Taşıma',
        'جابه‌جایی داخلی انبار (هزینه کارگر)': 'Taşıma',
        'شماره پلاک': 'Plaka',
        'شماره پلاک (استاندارد ۴ بخشی ایران)': 'Plaka',
        'امانی و پالت': 'Emanet ve Palet',
        'مدیریت امانی‌ها (پالت، سبد و کارتن)': 'Emanet ve Palet',
        'سود و زیان': 'Kâr / Zarar',
        'تحلیل سود و زیان (ثبت‌های قیمت‌دار)': 'Kâr / Zarar',
        'بدهی‌های دستی': 'Manuel Borçlar',
        'لیست بدهی‌های دستی و مانده‌های قبلی': 'Manuel Borçlar',
        'ارسال صورت‌حساب': 'Ekstreyi Paylaş',
        'ارسال صورت‌حساب در شبکه‌های اجتماعی': 'Ekstreyi Paylaş',
        'سلامت حافظه': 'Depolama Sağlığı',
        'سلامت حافظه دستگاه (Storage Health)': 'Depolama Sağlığı',
        'دانلود همه عکس‌ها': 'Tüm Fotoğrafları İndir',
        'دانلود یکجای فایل اصلی عکس‌ها (JPG)': 'Tüm Fotoğrafları İndir',
        'اینجا امضا بزنید': 'Buraya imzalayın',
        'با انگشت دست در این کادر امضا بزنید': 'Buraya imzalayın',
        'مرا به خاطر بسپار': 'Beni hatırla',
        'ماندن در حساب (فعال در حالت آفلاین)': 'Beni hatırla',
        'قیمت فی هر کارتن (تومان — اختیاری)': 'Birim Fiyat (Ops.)',
        'تراز مالی': 'Finansal Bakiye',
        'تراز مالی واقعی (کارگر و رانندگان)': 'Finansal Bakiye',
        'امانی‌های باز': 'Açık Emanetler',
        'مانده امانی نزد افراد (تسویه‌نشده)': 'Açık Emanetler',
        'ریز کارکرد دوره': 'Dönem Detayları',
        'ریز ماشین‌ها و واریزی‌های این دوره': 'Dönem Detayları',
        'سرور ابری (Supabase)': 'Bulut Sunucu',
        'اتصال سرور ابری ثبت‌نام (Supabase)': 'Bulut Sunucu',
        'لینک لوکیشن (گوگل‌مپ / نشان / بلد)': 'Konum Linki',
        'ثبت جابجایی': 'Taşıma Kaydet',
        'ثبت جابه‌جایی داخلی و هزینه کارگر': 'Taşıma Kaydet',
        'شماره حواله': 'Fiş No',
        'شماره حواله / برگه خروج (اختیاری)': 'Fiş No',
        'پیش‌نمایش گزارش': 'Rapor Önizleme',
        'پیش‌نمایش کارت تصویری گزارش (PNG)': 'Rapor Önizleme',
        'واریزی‌ها': 'Ödemeler',
        'دفترچه واریزی‌ها و علی‌الحساب‌ها': 'Ödemeler',
        'سبک‌سازی عکس‌ها': 'Eski Fotoğrafları Temizle',
        'بایگانی و سبک‌سازی عکس‌های قدیمی': 'Eski Fotoğrafları Temizle',
        'پیش‌نمایش کارت تصویری رسمی (PNG)': 'Rapor Önizleme',
        'نوع ماشین': 'Araç Tipi',
        'نوع ماشین (محاسبه خودکار کارگر)': 'Araç Tipi',
        'انبارگردانی': 'Stok Sayımı',
        'انبارگردانی سریع و تطبیق موجودی': 'Stok Sayımı',
        'نرخ‌ها و هشدارها': 'Ücretler ve Uyarılar',
        'تنظیمات انبار، نرخ‌ها و هشدارها': 'Ücretler ve Uyarılar',
        'تعداد کارتن (اختیاری)': 'Koli (Ops.)',
        'تعداد کارتن جابجاشده (اختیاری)': 'Koli (Ops.)',
        'کارگر مسئول': 'Sorumlu Ekip',
        'پیمانکار / کارگر مسئول این بار': 'Sorumlu Ekip',
        'انتخاب بار مرتبط': 'Yük Seç',
        'انتخاب بار ورودی / خروجی مرتبط': 'Yük Seç',
        'جستجوی خریدار...': 'Alıcı ara...',
        'جستجوی نام یا موبایل خریدار...': 'Alıcı ara...',
        'کارگران و پیمانکاران': 'Ekip / Taşeron',
        'کارگر ارشد / پیمانکاران انبار': 'Ekip / Taşeron',
        'مرغداری‌ها': 'Çiftlikler',
        'پرونده مرغداری‌ها و کیفیت بار': 'Çiftlikler',
        'ضایعات به مسئول': 'Sorumluya Göre Fire',
        'تحلیل ضایعات به تفکیک مسئولیت': 'Sorumluya Göre Fire',
        'نقش کاربری و پلن': 'Rol ve Plan',
        'سطح دسترسی (نقش کاربری) و پلن': 'Rol ve Plan',
        'ثبت‌نام': 'Kayıt Ol',
        'ثبت‌نام و ارسال درخواست تأیید': 'Kayıt Ol',
        'بدون تغییر (جابجایی)': 'Değişiklik Yok (Taşıma)',
        'بدون تغییر (جابه‌جایی داخلی)': 'Değişiklik Yok (Taşıma)',
        'توضیح (اختیاری)': 'Not (Ops.)',
        'توضیح برای حسابدار (اختیاری)': 'Not (Ops.)',
        'وضعیت سالن': 'Salon Notu',
        'توضیح / وضعیت سالن (اختیاری)': 'Salon Notu',
        'مشخصات پیمانکار': 'Taşeron Bilgisi',
        'مشخصات کارگر ارشد / پیمانکار': 'Taşeron Bilgisi',
        'سطل زباله (۷ روزه)': 'Çöp Kutusu (7 Gün)',
        'سطل زباله و بازیابی (۷ روزه)': 'Çöp Kutusu (7 Gün)',
        'متن رسمی گزارش (قابل ویرایش)': 'Rapor Metni',
        'عکس بارنامه': 'İrsaliye Fotoğrafı',
        'عکس حواله انتقالی / بارنامه': 'İrsaliye Fotoğrafı',
        'پلاک استاندارد ۴ بخشی ایران': 'Plaka',
        'تاریخ انقضای پارت (اختیاری)': 'SKT (Ops.)',
        'توضیح انبارگردانی (اختیاری)': 'Not (Ops.)',
        'صف خروج (FIFO)': 'FIFO Sırası',
        'صف خروج بارهای موجود (FIFO)': 'FIFO Sırası',
        'با عکس در PDF': 'PDF Fotoğraflı',
        'شامل عکس‌های مستندات در PDF': 'PDF Fotoğraflı',
        'نام پیمانکار': 'Taşeron Adı',
        'نام و نام خانوادگی پیمانکار': 'Taşeron Adı',
        'امنیت و ابر': 'Güvenlik ve Bulut',
        'امنیت و مدیریت کاربران ابری': 'Güvenlik ve Bulut',
        'راهنمای تصویری': 'Görsel Rehber',
        'آموزش تصویری و راهنمای جامع': 'Görsel Rehber',
        'پاک‌سازی کل داده‌ها': 'Tüm Verileri Sil',
        'پاک‌سازی کامل اطلاعات انبار': 'Tüm Verileri Sil',
        'ثبت انتقال': 'Transfer Kaydet',
        'ثبت انتقال بار بین انبارها': 'Transfer Kaydet',
        'بار مرتبط': 'İlgili Yük',
        'انتخاب بار مرتبط با ضایعات': 'İlgili Yük',
        'کسر از موجودی': 'Stoktan Düş',
        'کسر خودکار از موجودی انبار': 'Stoktan Düş',
        'بدهی دستی': 'Manuel Borç',
        'ثبت بدهی دستی / مانده قبلی': 'Manuel Borç',
        'همه انبارها': 'Tüm Depolar',
        'همه انبارها (نمای کل شرکت)': 'Tüm Depolar',
        'طرف حساب': 'Cari / Kişi',
        'طرف حساب (خریدار / راننده)': 'Cari / Kişi',
        'خریداران و مطالبات': 'Alıcılar ve Alacak',
        'دیتابیس و مطالبات خریداران': 'Alıcılar ve Alacak',
        'پشتیبان‌گیری و دیتا': 'Yedek ve Veri',
        'پشتیبان‌گیری و پایگاه‌داده': 'Yedek ve Veri',
        'تأیید کاربران': 'Kullanıcı Onayı',
        'پنل مدیریت و تأیید کاربران': 'Kullanıcı Onayı',
        'رسید دیجیتال': 'Dijital Makbuz',
        'رسید تحویل / حواله دیجیتال': 'Dijital Makbuz',
        'رمز عبور (حداقل ۶ رقم)': 'Şifre (en az 6)',
        'رمز عبور (حداقل ۶ کاراکتر)': 'Şifre (en az 6)',
        'انبار مقصد': 'Varış Deposu',
        'انبار مقصد (دریافت‌کننده)': 'Varış Deposu',
        'گزارش پایان روز': 'Gün Sonu Raporu',
        'گزارش پایان روز (کارفرما)': 'Gün Sonu Raporu',
        'گزارش کارگران': 'Ekip Raporu',
        'گزارش و صورت‌حساب کارگران': 'Ekip Raporu',
        'مقایسه انبارها': 'Depo Karşılaştırma',
        'جدول مقایسه‌ای کل انبارها': 'Depo Karşılaştırma',
        'رانندگان': 'Şoförler',
        'دیتابیس و پرونده رانندگان': 'Şoförler',
        'ضایعات به علت': 'Nedene Göre Fire',
        'تحلیل ضایعات به تفکیک علت': 'Nedene Göre Fire',
        'ارسال به حسابدار': 'Muhasebeye Gönder',
        'ارسال مستقیم برای حسابدار': 'Muhasebeye Gönder',
        'نام بانک': 'Banka Adı',
        'نام بانک (بانک‌های ایران)': 'Banka Adı',
        'شماره شبا (IBAN)': 'IBAN',
        'شماره شبا (۲۴ رقمی با IR)': 'IBAN',
        'رنگ لوگو': 'Logo Stili',
        'حالت رنگ لوگوی بالای صفحه': 'Logo Stili',
        'قفل محلی': 'Yerel Kilit',
        'قفل محلی دستگاه (پشتیبان)': 'Yerel Kilit',
        'ارسال گزارش': 'Paylaş',
        'ارسال در شبکه‌های اجتماعی': 'Paylaş',
        'نام راننده': 'Şoför Adı',
        'نام و نام خانوادگی راننده': 'Şoför Adı',
        'باسکول دارد': 'Kantar Var',
        'دارای باسکول در محل انبار': 'Kantar Var',
        'انبار مبدأ': 'Çıkış Deposu',
        'انبار مبدأ (ارسال‌کننده)': 'Çıkış Deposu',
        'برچسب QR': 'Parti QR',
        'برچسب QR رهگیری پارت بار': 'Parti QR',
        'گردش انبار': 'Stok Dağılımı',
        'تفکیک موجودی و گردش دوره': 'Stok Dağılımı',
        'پیمانکار جدید': 'Taşeron Ekle',
        'افزودن / ویرایش پیمانکار': 'Taşeron Ekle',
        'درباره CoopStock': 'Hakkında',
        'درباره اپلیکیشن و سازنده': 'Hakkında',
        'شماره حواله / برگه خروج': 'Fiş No',
        'ثبت واریزی': 'Ödeme Ekle',
        'ثبت واریزی / علی‌الحساب': 'Ödeme Ekle',
        'موجودی سیستم': 'Sistem Stoğu',
        'موجودی ثبت‌شده در سیستم': 'Sistem Stoğu',
        'ثبت انبارگردانی': 'Sayımı Uygula',
        'ثبت تطبیق و تراز موجودی': 'Sayımı Uygula',
        'روند ورود و خروج': 'Giriş/Çıkış Trendi',
        'نمودار روند ورود و خروج': 'Giriş/Çıkış Trendi',
        'ارسال کارت و متن': 'Kart + Metin Paylaş',
        'ارسال کارت تصویری + متن': 'Kart + Metin Paylaş',
        'ایمیل': 'E-posta',
        'ایمیل (نام کاربری ورود)': 'E-posta',
        'ماشین و بار': 'Araç ve Yük',
        'مشخصات ماشین و نوع بار': 'Araç ve Yük',
        'وزن کارتن (کیلو)': 'Koli Ağırlığı (kg)',
        'وزن هر کارتن (کیلوگرم)': 'Koli Ağırlığı (kg)',
        'توضیحات تکمیلی اختیاری': 'Not (Ops.)',
        'مقایسه لحظه‌ای انبارها': 'Depo Karşılaştırma',
        'حساب بانکی جدید': 'Banka Hesabı Ekle',
        'ثبت اطلاعات حساب بانکی': 'Banka Hesabı Ekle',
        'تم و ظاهر': 'Tema ve Görünüm',
        'انتخاب تم رنگی (۱۲ تم)': 'Tema ve Görünüm',
        'ذخیره پروفایل': 'Profili Kaydet',
        'ذخیره پروفایل کسب‌وکار': 'Profili Kaydet',
        'ثبت ورود': 'Giriş Kaydet',
        'ثبت ورود بار به انبار': 'Giriş Kaydet',
        'ثبت خروج': 'Çıkış Kaydet',
        'ثبت خروج بار از انبار': 'Çıkış Kaydet',
        'نوع بار': 'Yumurta Tipi',
        'نوع بار (نوع تخم‌مرغ)': 'Yumurta Tipi',
        'مالی و طرف‌حساب': 'Cari ve Finans',
        'اطلاعات تکمیلی و مالی': 'Cari ve Finans',
        'کارکرد و مانده': 'Hakediş ve Bakiye',
        'کارکرد، مبالغ و مانده': 'Hakediş ve Bakiye',
        'اسکن QR': 'QR Tara',
        'اسکن QR و رهگیری پارت': 'QR Tara',
        'ماشین‌حساب': 'Hesap Makinesi',
        'ماشین‌حساب سریع انبار': 'Hesap Makinesi',
        'مبلغ پرداختی': 'Ödeme Tutarı',
        'مبلغ کرایه جهت پرداخت': 'Ödeme Tutarı',
        'ذخیره پیمانکار': 'Kaydet',
        'ذخیره مشخصات پیمانکار': 'Kaydet',
        'پروفایل کسب‌وکار': 'İşletme Profili',
        'پروفایل کسب‌وکار اصلی': 'İşletme Profili',
        'کل مانده': 'Tüm Bakiye',
        'پر کردن کل مانده بدهی': 'Tüm Bakiye',
        'ثبت دریافتی': 'Tahsilat Ekle',
        'ثبت دریافتی از خریدار': 'Tahsilat Ekle',
        'جستجوی مرغداری...': 'Çiftlik ara...',
        'جستجوی نام مرغداری...': 'Çiftlik ara...',
        'توضیح تکمیلی اختیاری': 'Not (Ops.)',
        'آمار ضایعات': 'Fire Özeti',
        'آمار شکستگی و ضایعات': 'Fire Özeti',
        'گردش امانی‌ها': 'Son Hareketler',
        'آخرین گردش‌های امانی': 'Son Hareketler',
        'شماره کارت': 'Kart No',
        'شماره کارت (۱۶ رقمی)': 'Kart No',
        'ذخیره راننده': 'Şoförü Kaydet',
        'ذخیره اطلاعات راننده': 'Şoförü Kaydet',
        'ذخیره خریدار': 'Alıcıyı Kaydet',
        'ذخیره اطلاعات خریدار': 'Alıcıyı Kaydet',
        'پر کردن کل مانده طلب': 'Tüm Bakiye',
        'ذخیره دریافتی': 'Tahsilatı Kaydet',
        'ذخیره دریافتی خریدار': 'Tahsilatı Kaydet',
        'ثبت ضایعات': 'Fire Kaydet',
        'ثبت شکستگی و ضایعات': 'Fire Kaydet',
        'وزن هر کارتن (کیلو)': 'Koli Ağırlığı (kg)',
        'موجودی انبار': 'Depo Stoğu',
        'وضعیت لحظه‌ای انبار': 'Depo Stoğu',
        'دما (°C)': 'Sıcaklık (°C)',
        'دما (°C سانتی‌گراد)': 'Sıcaklık (°C)',
        'تحویل امانی': 'Verilen',
        'تحویل امانی (خروجی)': 'Verilen',
        'برگشت امانی': 'İade',
        'برگشت امانی (ورودی)': 'İade',
        'ارسال گزارش این بار': 'Yükü Paylaş',
        'ذخیره انبار': 'Depoyu Kaydet',
        'ذخیره اطلاعات انبار': 'Depoyu Kaydet',
        'عکس ضایعات': 'Fire Fotoğrafı',
        'عکس مستندات ضایعات': 'Fire Fotoğrafı',
        'ضایعات عمومی': 'Genel Fire',
        'ضایعات عمومی انبار': 'Genel Fire',
        'گزارش کارفرما': 'Yönetici Raporu',
        'ارسال برای کارفرما': 'Yönetici Raporu',
        'ثبت دما': 'Sıcaklık Kaydet',
        'ثبت ۲ ثانیه‌ای دما': 'Sıcaklık Kaydet',
        'راننده جدید': 'Şoför Ekle',
        'افزودن راننده ثابت': 'Şoför Ekle',
        'خریدار جدید': 'Alıcı Ekle',
        'افزودن خریدار ثابت': 'Alıcı Ekle',
        'ذخیره حساب': 'Hesabı Kaydet',
        'ثبت این حساب بانکی': 'Hesabı Kaydet',
        'رسید امضادار': 'İmzalı Makbuz',
        'رسید تحویل با امضا': 'İmzalı Makbuz',
        'ثبت‌نام کاربر جدید': 'Kayıt Ol',
        'پلاک ۴ بخشی ایران': 'Plaka',
        'موبایل راننده': 'Şoför Tel',
        'شماره تماس راننده': 'Şoför Tel',
        'توضیحات...': 'Notlar...',
        'توضیحات تکمیلی...': 'Notlar...',
        'رطوبت (٪)': 'Nem (%)',
        'رطوبت (% اختیاری)': 'Nem (%)',
        'بازیابی بکاپ': 'Yedek Yükle',
        'بازیابی بکاپ JSON': 'Yedek Yükle',
        'ویرایش ثبت': 'Kaydı Düzenle',
        'ویرایش کامل رکورد': 'Kaydı Düzenle',
        'پلاک': 'Plaka',
        'شماره پلاک راننده': 'Plaka',
        'عکس‌ها': 'Fotoğraflar',
        'تصاویر و مستندات': 'Fotoğraflar',
        'انبار': 'Depo',
        'انبار ثبت عملیات': 'Depo',
        'دانلود بکاپ': 'Yedek İndir',
        'دانلود بکاپ JSON': 'Yedek İndir',
        'ورود': 'Giriş Yap',
        'ورود به اپلیکیشن': 'Giriş Yap',
        'جابه‌جایی داخلی': 'Taşıma',
        'مرتبط با بار': 'Yüke Bağlı',
        'مرتبط با یک بار': 'Yüke Bağlı',
        'فروشنده': 'Satıcı',
        'فروشنده / واسطه': 'Satıcı',
        'ماهانه': '30 Gün',
        'ماهانه (۳۰ روز)': '30 Gün',
        'جزئیات ثبت': 'Detaylar',
        'جزئیات کامل ثبت': 'Detaylar',
        'مستندات ضایعات': 'Fire Fotoğrafı',
        'عکس فیش': 'Dekont Fotoğrafı',
        'عکس فیش واریزی': 'Dekont Fotoğrafı',
        'خروجی CSV': 'CSV İndir',
        'خروجی اکسل CSV': 'CSV İndir',
        'ویرایش': 'Düzenle',
        'ویرایش این ثبت': 'Düzenle',
        'برگه خروج': 'Çıkış Fişi',
        'عکس برگه خروج': 'Çıkış Fişi',
        'برچسب QR پارت': 'Parti QR',
        'هفتگی': '7 Gün',
        'هفتگی (۷ روز)': '7 Gün',
        'عکس بار': 'Yük Fotoğrafı',
        'عکس خود بار': 'Yük Fotoğrafı',
        'بارنامه': 'İrsaliye',
        'باسکول': 'Kantar Fişi',
        'عکس باسکول': 'Kantar Fişi',
        'جستجوی پیمانکار یا موبایل...': 'Taşeron veya telefon ara...',
        'همه سرویس‌ها': 'Tüm İşler',
        'تسویه یکجای بازه': 'Dönemi Toplu Kapat',
        'عملکرد روزانه (۰ روز)': 'Günlük Performans (0 gün)',
        'حواله دستمزد کارگران': 'Ekip Ödeme Emri',
        'حساب بانکی این پیمانکار هنوز ثبت نشده است.': 'Bu taşeron için banka hesabı kayıtlı değil.',
        'ثبت حساب پیمانکار': 'Banka Hesabı Ekle',
        'انتخاب حساب بانکی واریز': 'Banka Hesabı Seçin',
        'مثلاً تسویه هفته جاری...': 'örn. Haftalık ödeme...',
        'سرویس‌ها و بارهای کارگران': 'Ekip İşleri ve Yükler',
        'جستجو در نوع ماشین، نوع بار، تاریخ یا پیمانکار...': 'Araç, yumurta tipi, tarih veya taşeron ara...',
        'جزئیات سرویس کارگر': 'Ekip İş Detayı',
        'ارسال گزارش کارگری': 'Ekip Raporu Paylaş',
        'تغییر وضعیت تسویه': 'Ödeme Durumu Değiştir',
        'ارسال گزارش سرویس کارگر': 'Ekip İş Raporu Paylaş',
        'نمایش دستمزد و وضعیت تسویه کارگر': 'Ekip ücretini ve durumunu göster',
        'نمایش عکس بار در کارت': 'Kartta yük fotoğrafını göster',
      };

    const TR_PATTERNS = [
      ['عکس جلوی ماشین و راننده (پایین رسید)', 'Araç Önü ve Şoför Fotoğrafı (Makbuz Altı)'],
      ['مدرک تصویری جلوی خودرو و راننده', 'Araç Önü ve Şoför Fotoğraf Kanıtı'],
      ['برش عکس جلوی ماشین و راننده (رسید)', 'Araç ve Şoför Fotoğrafını Kırp'],
      ['یک عکس جداگانه از جلوی ماشین (پلاک) و راننده بگیرید تا با کیفیت بالا در پایین رسید ثبت شود.', 'Makbuzun altına yüksek kalitede eklemek için aracın önünü (plaka) ve şoförü çekin.'],
      ['عکس جلوی ماشین و راننده آماده نمایش با کیفیت بالا در پایین رسید است.', 'Araç önü ve şoför fotoğrafı makbuzun altında gösterilmeye hazır.'],
      ['یک عکس جداگانه از جلوی ماشین (پلاک) و راننده بگیرید تا در پایین رسید ثبت شود.', 'Makbuzun altına eklemek için araç önü (plaka) ve şoför fotoğrafı çekin.'],
      [/^امروز:\s*(.+)$/, (_, d) => 'Bugün: ' + jalaliStrToGregStr(d)],
      [/^نرخ:\s*(.+)$/, (_, r) => 'Oran: %' + toEnDigits(r).replace('٪', '')],
      [/^نرخ ضایعات:\s*(.+)$/, (_, r) => 'Fire Oranı: %' + toEnDigits(r).replace('٪', '')],
      [/^تفاوت:\s*(.+)$/, (_, r) => 'Fark: ' + CoopI18n.translateText(r)],
      [/^معادل کل:\s*(.+)$/, (_, r) => 'Toplam Eşdeğer: ' + CoopI18n.translateText(r)],
      [/^انتخاب مدل\s+(.+):$/, (_, v) => CoopI18n.translateText(v) + ' Modeli Seçin:'],
      [/^(\d+|[۰-۹]+)\s*انبار$/, (_, n) => toEnDigits(n) + ' Depo'],
      [/^(\d+|[۰-۹]+)\s*ثبت$/, (_, n) => toEnDigits(n) + ' Kayıt'],
      [/^(\d+|[۰-۹]+)\s*سرویس$/, (_, n) => toEnDigits(n) + ' Sefer'],
      [/^(\d+|[۰-۹]+)\s*بار$/, (_, n) => toEnDigits(n) + ' Yük'],
      [/^(\d+|[۰-۹]+)\s*روزه?$/, (_, n) => toEnDigits(n) + ' gün'],
      [/^حساب بانکی\s*(\d+|[۰-۹]+)$/, (_, n) => 'Banka Hesabı ' + toEnDigits(n)],
      [/^به نام:\s*(.+)$/, (_, name) => 'Hesap Sahibi: ' + name],
      [/^طلب:\s*(.+)$/, (_, amt) => 'Alacak: ' + CoopI18n.translateText(amt)],
      [/^بدهی:\s*(.+)$/, (_, amt) => 'Borç: ' + CoopI18n.translateText(amt)],
      [/^نتیجه:\s*(.+)$/, (_, rest) => 'Sonuç: ' + CoopI18n.translateText(rest)],
      [/^بروزرسانی\s+(.+)$/, (_, tm) => 'Güncellendi ' + toEnDigits(tm)],
      [/^دستی\s+(.+)$/, (_, tm) => 'Manuel ' + toEnDigits(tm)],
      [/^کش آفلاین\s+(.+)$/, (_, tm) => 'Çevrimdışı Önbellek ' + toEnDigits(tm)],
      [/^قدیمی‌ترین بار \(FIFO\):\s*(.+)$/, (_, rest) => 'En Eski Parti (FIFO): ' + CoopI18n.translateText(rest)],
      [/^مستندات تصویری\s*\((.+)\)$/, (_, n) => `Ekli Fotoğraflar (${toEnDigits(n)})`],
      [/^دانلود عکس\s*\((.+)\)$/, (_, n) => `Fotoğrafları İndir (${toEnDigits(n)})`],
      [/^ارسال عکس‌ها\s*\((.+)\)$/, (_, n) => `Fotoğrafları Paylaş (${toEnDigits(n)})`],
      [/^تطبیق انبارگردانی \(اضافه\)(.*)$/, (_, rest) => 'Stok Sayım Farkı (Fazla)' + CoopI18n.translateText(rest)],
      [/^تطبیق انبارگردانی \(کسری\)(.*)$/, (_, rest) => 'Stok Sayım Farkı (Eksik)' + CoopI18n.translateText(rest)],
      [/^برش و چرخش\s*—\s*(.+)$/, (_, rest) => 'Kırp ve Döndür — ' + CoopI18n.translateText(rest)],
      [/^حواله\s+(.+)$/, (_, num) => 'Fiş ' + toEnDigits(num)]
    ];

    const TR_BOUNDED = [
      ['ورود بار به انبار', 'Mal Girişi'],
      ['خروج بار از انبار', 'Mal Çıkışı'],
      ['ثبت شکستگی و ضایعات', 'Fire / Kırık'],
      ['تطبیق انبارگردانی (اضافه)', 'Stok Sayımı (Fazla)'],
      ['تطبیق انبارگردانی (کسری)', 'Stok Sayımı (Eksik)'],
      ['قدیمی‌ترین بار (FIFO):', 'En Eski Parti (FIFO):'],
      ['فروشنده / واسطه:', 'Satıcı / Aracı:'],
      ['ک/کارتن', 'kg/koli'],
      ['کیلو / کارتن', 'kg/koli'],
      ['دانلود عکس', 'Fotoğrafları İndir'],
      ['مستندات تصویری', 'Ekli Fotoğraflar'],
      ['ثبت نشده', 'Kayıtlı değil'],
      ['(داخلی)', '(İç)'],
      ['تراز کارگران', 'Ekip Bakiyesi'],
      ['تراز رانندگان', 'Şoför Bakiyesi'],
      ['بدهی ثبت‌های بار:', 'Yüklerden:'],
      ['کرایه ثبت‌های بار:', 'Nakliyelerden:'],
      ['بدهی دستی / قبلی:', 'Manuel / Devir:'],
      ['مجموع واریزی‌ها:', 'Toplam Ödeme:'],
      ['مانده طلب فعلی:', 'Mevcut Alacak:'],
      ['مانده خالص:', 'Net Bakiye:'],
      ['مانده قبلی', 'Devir Bakiyesi'],
      ['نرخ ضایعات:', 'Fire Oranı:'],
      ['تعداد خروج:', 'Sevkiyat:'],
      ['پیمانکار پیش‌فرض', 'Varsayılan Taşeron'],
      ['حساب بانکی', 'Banka Hesabı'],
      ['شماره شبا', 'IBAN'],
      ['شماره کارت', 'Kart No'],
      ['شماره حساب', 'Hesap No'],
      ['به نام:', 'Sahibi:'],
      ['از سوابق', 'Geçmişten'],
      ['پرونده کامل', 'Tam Profil'],
      ['ثبت واریزی', 'Ödeme Ekle'],
      ['بدهی دستی', 'Manuel Borç'],
      ['ثبت ثابت', 'Kaydet'],
      ['نتیجه:', 'Sonuç:'],
      ['جمع کل:', 'Genel Toplam:'],
      ['جمع:', 'Toplam:'],
      ['بدهی:', 'Borç:'],
      ['طلب:', 'Alacak:'],
      ['سرویس:', 'Sefer:'],
      ['وزن کل بار:', 'Toplam Yük Ağırlığı:'],
      ['وزن کل:', 'Toplam Ağırlık:'],
      ['وزن:', 'Ağırlık:'],
      ['ورود:', 'Giriş:'],
      ['خروج:', 'Çıkış:'],
      ['ضایعات:', 'Fire:'],
      ['راننده:', 'Şoför:'],
      ['خریدار:', 'Alıcı:'],
      ['خریدار', 'Alıcı'],
      ['مرغداری:', 'Çiftlik:'],
      ['واسطه:', 'Aracı:'],
      ['پلاک:', 'Plaka:'],
      ['حواله:', 'Fiş:'],
      ['حواله', 'Fiş'],
      ['ماشین:', 'Araç:'],
      ['کارگر:', 'İşçilik:'],
      ['کرایه:', 'Nakliye:'],
      ['موجودی فعلی:', 'Mevcut Stok:'],
      ['موجودی:', 'Stok:'],
      ['مانده:', 'Bakiye:'],
      ['علت:', 'Neden:'],
      ['مسئولیت:', 'Sorumlu:'],
      ['خسارت:', 'Zarar:'],
      ['قدیمی‌ترین بار:', 'En eski parti:'],
      ['روز پیش', 'gün önce'],
      ['روز در انبار', 'gün depoda'],
      ['عدد تخم‌مرغ', 'yumurta'],
      ['تخم‌مرغ', 'yumurta'],
      ['تومان', '₺'],
      ['کیلوگرم', 'kg'],
      ['کیلو', 'kg'],
      ['کارتن', 'koli'],
      ['شانه', 'viyol'],
      ['نامشخص', 'Belirsiz'],
      ['تسویه شده', 'Ödendi'],
      ['تسویه', 'Ödendi'],
      ['بدهکار', 'Ödenmedi'],
      ['طلبکار', 'Alacaklı'],
      ['ساده', 'Standart'],
      ['پرینت', 'Baskılı'],
      ['رسمی', 'Markalı'],
      ['دوزرده', 'Çift Sarılı'],
      ['زرده طلایی', 'Altın Sarılı'],
      ['بسته‌بندی', 'Paketli'],
      ['وانت', 'Kamyonet'],
      ['خاور', 'Kamyon'],
      ['کامیون', 'Tır'],
      ['کارت‌به‌کارت', 'Havale/Kart'],
      ['نقدی', 'Nakit'],
      ['انبار مرکزی', 'Ana Depo'],
      ['کل انبارها', 'Tüm Depolar'],
      ['نمای کل شرکت', 'Tüm Depolar'],
      ['کارگران', 'Ekip'],
      ['پیمانکار', 'Taşeron'],
      ['واریزی', 'Ödeme'],
      ['ورود', 'Giriş'],
      ['خروج', 'Çıkış'],
      ['انتقال', 'Transfer'],
      ['جابه‌جایی', 'Taşıma'],
      ['ضایعات', 'Fire'],
      ['سرویس', 'sefer'],
      ['ثبت', 'kayıt'],
      ['امروز', 'Bugün'],
      ['ایران', 'IR']
    ];

    function updateHeaderDateDisplay() {
      const todayTxt = isTr() ? `Bugün: ${getGregDateEn(0)}` : (isEn() ? `Today: ${getGregDateEn(0)}` : `امروز: ${toFaDigits(getShamsiDateEn(0))}`);
      const hDate = document.getElementById('header-date');
      if (hDate) hDate.textContent = todayTxt;
      const sbDate = document.getElementById('sb-date');
      if (sbDate) sbDate.textContent = todayTxt;
      // بروزرسانی فیلدهای تاریخ قابل مشاهده به فرمت زبان فعال
      ['f-date', 'e-date', 'p-date', 'md-date', 'ch-due', 'eod-date', 'rep-from', 'rep-to', 'wkr-from', 'wkr-to'].forEach(id => {
        const el = document.getElementById(id);
        if (el && el.value && /^\d{4}[\/-]\d{1,2}[\/-]\d{1,2}$/.test(toEnDigits(el.value).trim())) {
          el.value = formatDateForUI(normDateEn(el.value));
        }
      });
    }

    function applyLanguage(lang, opts = {}) {
      const target = (lang === 'en' || lang === 'tr') ? lang : 'fa';
      state.settings.lang = target;
      if (!opts.auto && !opts.skipSave) {
        state.settings.langManual = true;
        try { localStorage.setItem('coopstock_lang_manual', '1'); } catch (e) {}
      }
      document.documentElement.lang = target;
      document.documentElement.dir = (target === 'en' || target === 'tr') ? 'ltr' : 'rtl';
      document.documentElement.setAttribute('data-lang', target);
      try { localStorage.setItem('coopstock_lang', target); } catch (e) {}

      const btn = document.getElementById('btn-lang-toggle');
      const badgeTxt = target === 'en' ? 'EN' : (target === 'tr' ? 'TR' : 'فا');
      if (btn) {
        btn.textContent = badgeTxt;
        btn.title = 'تغییر زبان / Language / Dil (FA / EN / TR)';
      }


      if (!opts.skipSave) SafeDB.setKV('settings', state.settings);

      syncPlateModeUI();
      updateHeaderDateDisplay();
      if (!opts.skipRerender) {
        renderThemeGrids();
        renderAppFeatures();
        renderUserGuide();
        if (typeof renderQuickTemplates === 'function') renderQuickTemplates();
        if (typeof renderFxStrip === 'function') renderFxStrip();
        renderFormChoiceGrids();
        syncFormPaidBtns();
        renderDashboard();
        if (state.tab === 'history') renderHistory();
        if (state.tab === 'reports') renderReports();
        if (state.tab === 'settings') renderSettings();
      }
      if (typeof syncAppVersionDOM === 'function') syncAppVersionDOM();
      CoopI18n.initObserver();
      CoopI18n.applyAll();
      if (!opts.silent) {
        showToast(target === 'en' ? 'Switched to English (US)' : target === 'tr' ? 'Türkçe diline geçildi' : 'زبان برنامه به فارسی تغییر کرد');
      }
    }

    function toggleAppLang() {
      openLangModal();
    }


    /* =========================================================================
       ۲۱. موتور جامع نسخه ۸.۱۰.۱۰: الگوهای سریع، امانی/پالت، سردخانه، پیش‌بینی موجودی،
           ماشین‌حساب داخل فیلد، سلامت حافظه، Auto-Sync، Audit Log و QR آفلاین واقعی
       ========================================================================= */

    /* --- ۱. تاریخچه تغییرات --- */
    function logAudit(category, action, detail) {
      try {
        const who = (state.cloud && state.cloud.profile && state.cloud.profile.full_name)
          || (state.cloud && state.cloud.session && state.cloud.session.email)
          || (state.settings.userRole || 'owner');
        state.auditLogs = Array.isArray(state.auditLogs) ? state.auditLogs : [];
        state.auditLogs.unshift({
          id: 'aud_' + Date.now() + '_' + Math.floor(Math.random() * 999),
          at: Date.now(),
          date: getShamsiDateEn(0),
          time: getNowTimeEn(),
          who,
          role: state.settings.userRole || 'owner',
          category: category || 'system',
          action: action || 'update',
          detail: String(detail || '')
        });
        if (state.auditLogs.length > 300) state.auditLogs = state.auditLogs.slice(0, 300);
        SafeDB.setKV('auditLogs', state.auditLogs);
      } catch (e) {}
    }

    function openAuditLogModal() {
      renderAuditLog('all');
      document.getElementById('audit-log-modal').classList.remove('hidden');
    }

    function renderAuditLog(filter = 'all') {
      ['all', 'record', 'finance', 'system'].forEach(k => {
        const b = document.getElementById('aud-f-' + k);
        if (b) b.className = 'btn btn-xs ' + (k === filter ? 'btn-primary' : 'btn-secondary');
      });
      const box = document.getElementById('audit-log-list');
      if (!box) return;
      const list = (state.auditLogs || []).filter(x => filter === 'all' || x.category === filter);
      if (!list.length) {
        box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:20px;">${t('هنوز تغییری ثبت نشده است.', 'No audit activity recorded yet.', 'Henüz işlem kaydı yok.')}</div>`;
        return;
      }
      const actColors = { create: 'badge-in', edit: 'badge-waste', delete: 'badge-out', restore: 'badge-ok', sync: 'badge-transfer' };
      box.innerHTML = list.slice(0, 120).map(item => `
        <div class="audit-row">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
            <span class="badge ${actColors[item.action] || ''}" style="font-size:0.6125rem;">${escapeHtml(item.action.toUpperCase())} • ${escapeHtml(item.who)}</span>
            <span class="mono ltr" style="font-size:0.6562rem;color:var(--text-muted);">${formatDateForUI(item.date)} ${toFaDigits(item.time)}</span>
          </div>
          <div style="color:var(--text);font-weight:700;word-break:break-word;">${escapeHtml(item.detail)}</div>
        </div>`).join('');
    }

    /* --- ۲. همگام‌سازی خودکار پس‌زمینه (Auto Cloud Sync) --- */
    let _autoSyncTimer = null;
    function toggleAutoCloudSync(enabled) {
      state.settings.autoSync = Boolean(enabled);
      SafeDB.setKV('settings', state.settings);
      updateAutoSyncBadge(enabled ? 'ready' : 'off');
      logAudit('system', 'sync', `Auto-Sync ${enabled ? 'Enabled' : 'Disabled'}`);
      showToast(enabled ? t('همگام‌سازی خودکار پس‌زمینه فعال شد', 'Background Auto-Sync enabled', 'Otomatik bulut senkronizasyonu açıldı') : t('همگام‌سازی خودکار غیرفعال شد', 'Background Auto-Sync disabled', 'Otomatik senkronizasyon kapatıldı'));
      if (enabled) scheduleAutoCloudSync();
    }
    function updateAutoSyncBadge(mode) {
      const b = document.getElementById('cloud-sync-state-badge');
      if (!b) return;
      if (navigator.onLine === false) { b.className = 'badge badge-waste'; b.textContent = t('آفلاین', 'Offline', 'Çevrimdışı'); return; }
      if (mode === 'syncing') { b.className = 'badge badge-transfer'; b.textContent = t('در حال ارسال...', 'Syncing...', 'Gönderiliyor...'); }
      else if (mode === 'synced') { b.className = 'badge badge-ok'; b.textContent = t('همگام‌شده', 'Synced', 'Senkronize'); }
      else if (mode === 'pending') { b.className = 'badge badge-waste'; b.textContent = t('در صف ارسال', 'Pending', 'Bekliyor'); }
      else { b.className = 'badge'; b.textContent = state.settings.autoSync ? t('آماده', 'Ready', 'Hazır') : t('دستی', 'Manual', 'Manuel'); }
    }
    function scheduleAutoCloudSync() {
      if (!state.settings.autoSync) return;
      const cfg = typeof getCloudCfg === 'function' ? getCloudCfg() : { enabled: false };
      if (!cfg.enabled || !state.cloud || !state.cloud.session) return;
      if (navigator.onLine === false) { updateAutoSyncBadge('offline'); return; }
      updateAutoSyncBadge('pending');
      clearTimeout(_autoSyncTimer);
      _autoSyncTimer = setTimeout(async () => {
        if (navigator.onLine === false) return updateAutoSyncBadge('offline');
        updateAutoSyncBadge('syncing');
        try {
          await pushCloudSync(true);
          updateAutoSyncBadge('synced');
        } catch (e) { updateAutoSyncBadge('pending'); }
      }, 4000);
    }

    /* --- ۳. الگوهای ثبت سریع ۱ لمسی (Quick Entry Templates) --- */
    function renderQuickTemplates() {
      const bar = document.getElementById('quick-tpl-bar');
      if (!bar) return;
      const list = state.templates || [];
      let h = `<button type="button" class="tpl-chip tpl-chip-save" onclick="saveCurrentAsTemplate()"><svg class="ic ic-sm"><use href="#ic-plus"/></svg> ${t('ذخیره الگوی فعلی', 'Save Template', 'Şablon Kaydet')}</button>`;
      h += `<button type="button" class="tpl-chip" onclick="openMiniCalcModal()"><svg class="ic ic-sm" style="color:var(--move);"><use href="#ic-calc"/></svg> ${t('ماشین‌حساب', 'Calc', 'Hesap')}</button>`;
      list.forEach(tpl => {
        h += `<span class="tpl-chip" style="padding-left:6px;padding-right:6px;">
          <button type="button" style="display:inline-flex;align-items:center;gap:5px;font-weight:800;font-size:inherit;color:inherit;" onclick="applyQuickTemplate('${tpl.id}')">⚡ ${escapeHtml(tpl.name)}</button>
          <button type="button" class="tpl-chip-del" onclick="deleteQuickTemplate('${tpl.id}')" title="${t('حذف الگو', 'Delete', 'Sil')}">×</button>
        </span>`;
      });
      bar.innerHTML = h;
    }

    async function saveCurrentAsTemplate() {
      const op = state.form.op || 'in';
      const autoName = [
        op === 'in' ? t('ورود', 'In', 'Giriş') : (op === 'out' ? t('خروج', 'Out', 'Çıkış') : op),
        document.getElementById('f-driver')?.value.trim() || document.getElementById('f-farm')?.value.trim() || document.getElementById('f-buyer')?.value.trim() || state.form.cargo
      ].filter(Boolean).join(' • ');
      const name = await showAppPrompt(t('نام الگوی ثبت سریع را وارد کنید:', 'Enter a name for this Quick Template:', 'Hızlı şablon adını girin:'), autoName);
      if (!name || !name.trim()) return;
      const tpl = {
        id: 'tpl_' + Date.now(),
        name: name.trim().slice(0, 34),
        op,
        vehicleCat: state.form.vehicleCat,
        vehicleBrand: state.form.vehicleBrand,
        cargo: state.form.cargo,
        weight: document.getElementById('f-weight')?.value || '',
        unitPrice: document.getElementById('f-unit-price')?.value || '',
        driver: document.getElementById('f-driver')?.value.trim() || '',
        driverPhone: document.getElementById('f-driver-phone')?.value.trim() || '',
        plate: getIranPlate('f'),
        farm: document.getElementById('f-farm')?.value.trim() || '',
        seller: document.getElementById('f-seller')?.value.trim() || '',
        buyer: document.getElementById('f-buyer')?.value.trim() || '',
        workerCost: document.getElementById('f-worker-cost')?.value || '',
        freightCost: document.getElementById('f-freight-cost')?.value || ''
      };
      state.templates = [tpl, ...(state.templates || [])].slice(0, 18);
      await SafeDB.setKV('templates', state.templates);
      renderQuickTemplates();
      logAudit('system', 'create', `Template: ${tpl.name}`);
      showToast(t('الگوی ثبت سریع ذخیره شد', 'Quick template saved!', 'Hızlı şablon kaydedildi!'));
    }

    function applyQuickTemplate(id) {
      const tpl = (state.templates || []).find(x => x.id === id);
      if (!tpl) return;
      setOpType(tpl.op || 'in');
      if (tpl.vehicleCat) selectFormVehicleCat(tpl.vehicleCat, true);
      if (tpl.vehicleBrand) { state.form.vehicleBrand = tpl.vehicleBrand; renderFormChoiceGrids(); }
      if (tpl.cargo) { state.form.cargo = tpl.cargo; renderFormChoiceGrids(); }
      const setV = (elId, val) => { const el = document.getElementById(elId); if (el && val !== undefined) el.value = val; };
      setV('f-weight', tpl.weight);
      setV('f-unit-price', tpl.unitPrice);
      setV('f-driver', tpl.driver);
      setV('f-driver-phone', tpl.driverPhone);
      if (tpl.plate) setIranPlate('f', tpl.plate);
      setV('f-farm', tpl.farm);
      setV('f-seller', tpl.seller);
      setV('f-buyer', tpl.buyer);
      if (tpl.workerCost) setV('f-worker-cost', tpl.workerCost);
      if (tpl.freightCost) setV('f-freight-cost', tpl.freightCost);
      ['f-driver', 'f-farm', 'f-seller', 'f-buyer'].forEach(syncAcClearBtn);
      updateLiveWeightBar('form');
      showToast(t(`الگو اعمال شد: ${tpl.name}`, `Applied: ${tpl.name}`, `Şablon uygulandı: ${tpl.name}`));
      document.getElementById('f-qty')?.focus();
    }

    async function deleteQuickTemplate(id) {
      state.templates = (state.templates || []).filter(x => x.id !== id);
      await SafeDB.setKV('templates', state.templates);
      renderQuickTemplates();
      showToast(t('الگو حذف شد', 'Template deleted', 'Şablon silindi'));
    }

    /* --- ۴. پیش‌بینی هوشمند اتمام موجودی (Smart 7-Day Stock Forecast) + بروزرسانی ۴ ابزار داشبورد --- */
    function renderDashboardV730(stats) {
      const openCnt = calcContainersSummary().totalOut;
      const cntSub = document.getElementById('qt-containers-sub');
      if (cntSub) cntSub.textContent = `${fmtNum(openCnt)} ${t('امانی باز', 'out', 'emanet')}`;

      const whId = state.activeWarehouseId;
      const logs = (state.coldLogs || []).filter(l => whId === 'all' || !l.warehouseId || l.warehouseId === whId);
      const coldSub = document.getElementById('qt-cold-sub');
      if (coldSub) {
        if (logs.length) {
          const last = logs[0];
          coldSub.textContent = `${toFaDigits(last.temp)}°C${last.humidity ? ' • ' + toFaDigits(last.humidity) + '%' : ''}`;
        } else {
          coldSub.textContent = t('ثبت نشده', 'Not logged', 'Kayıt yok');
        }
      }

      const fBox = document.getElementById('dash-forecast-strip');
      if (!fBox) return;
      const todayJdn = dateStrToJdn(getShamsiDateEn(0));
      const scoped = getScopedRecords();
      let out7Total = 0;
      const out7ByType = {};
      CARGO_TYPES.forEach(c => { out7ByType[c] = 0; });
      scoped.forEach(r => {
        if (r.op !== 'out') return;
        const jdn = dateStrToJdn(r.date);
        if (jdn && (todayJdn - jdn) >= 0 && (todayJdn - jdn) < 7) {
          const q = Number(r.qty) || 0;
          out7Total += q;
          if (out7ByType[r.cargo] !== undefined) out7ByType[r.cargo] += q;
        }
      });

      if (out7Total <= 0 || stats.stock <= 0) {
        fBox.classList.add('hidden');
        return;
      }
      const dailyRate = out7Total / 7;
      const daysLeft = Math.max(0, Math.round(stats.stock / dailyRate));
      const pills = CARGO_TYPES.map(c => {
        const st = Number((stats.byType && stats.byType[c]) || 0);
        const rt = out7ByType[c] / 7;
        if (st <= 0 || rt <= 0) return '';
        const d = Math.round(st / rt);
        const cls = d <= 2 ? 'badge-out' : (d <= 5 ? 'badge-waste' : 'badge-ok');
        const cLabel = typeof CoopI18n !== 'undefined' && isLtr() ? CoopI18n.translateText(c) : c;
        return `<span class="badge ${cls} mono" style="font-size:0.625rem;">${escapeHtml(cLabel)}: ~${fmtNum(d)}${t(' روز', 'd', 'g')}</span>`;
      }).filter(Boolean).join('');

      const urgColor = daysLeft <= 2 ? 'var(--out)' : (daysLeft <= 5 ? 'var(--waste)' : 'var(--in)');
      fBox.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <span style="font-weight:800;color:var(--text);">📈 ${t('پیش‌بینی هوشمند موجودی:', 'Smart Stock Forecast:', 'Akıllı Stok Tahmini:')}</span>
          <strong class="mono" style="color:${urgColor};">${t(`حدود ${fmtNum(daysLeft)} روز دیگر (${fmtQty(dailyRate)} کارتن/روز)`, `~${fmtNum(daysLeft)} days left (${fmtQty(dailyRate)} cartons/day)`, `~${fmtNum(daysLeft)} gün yeter (${fmtQty(dailyRate)} koli/gün)`)}</strong>
        </div>
        ${pills ? `<div class="forecast-pills">${pills}</div>` : ''}`;
      fBox.classList.remove('hidden');
    }

    /* --- ۵. مدیریت امانی‌ها (پالت، سبد و کارتن برگشتی) --- */
    function calcContainersSummary() {
      const byParty = {};
      const totals = { pallet: 0, crate: 0, carton: 0 };
      (state.containers || []).forEach(c => {
        const sign = c.dir === 'returned' ? -1 : 1;
        const q = (Number(c.qty) || 0) * sign;
        if (totals[c.item] !== undefined) totals[c.item] += q;
        const p = String(c.party || '').trim();
        if (!p) return;
        if (!byParty[p]) byParty[p] = { party: p, pallet: 0, crate: 0, carton: 0 };
        if (byParty[p][c.item] !== undefined) byParty[p][c.item] += q;
      });
      const openParties = Object.values(byParty).filter(x => x.pallet !== 0 || x.crate !== 0 || x.carton !== 0);
      const totalOut = Math.max(0, totals.pallet) + Math.max(0, totals.crate) + Math.max(0, totals.carton);
      return { totals, openParties, totalOut };
    }
    function setContainerDir(d) {
      state.containerForm.dir = d;
      document.getElementById('cnt-dir-given')?.classList.toggle('active', d === 'given');
      document.getElementById('cnt-dir-returned')?.classList.toggle('active', d === 'returned');
    }
    function setContainerItem(it) {
      state.containerForm.item = it;
      ['pallet', 'crate', 'carton'].forEach(k => document.getElementById('cnt-item-' + k)?.classList.toggle('active', k === it));
    }
    function openContainersModal(preParty = '') {
      const dt = document.getElementById('cnt-date');
      if (dt) dt.value = formatDateForUI(getShamsiDateEn(0));
      const pInp = document.getElementById('cnt-party');
      if (pInp && preParty) pInp.value = preParty;
      const dl = document.getElementById('cnt-party-datalist');
      if (dl) {
        const names = new Set([
          ...(state.buyers || []).map(x => x.name),
          ...(state.drivers || []).map(x => x.name),
          ...(state.records || []).map(x => x.buyer || x.driver || x.farm)
        ].filter(Boolean));
        dl.innerHTML = Array.from(names).map(n => `<option value="${escapeHtml(n)}"></option>`).join('');
      }
      renderContainersModal();
      document.getElementById('containers-modal').classList.remove('hidden');
    }
    function renderContainersModal() {
      const s = calcContainersSummary();
      const kpi = document.getElementById('cnt-kpi-grid');
      if (kpi) {
        kpi.innerHTML = `
          <div class="kpi-card"><span class="kpi-label">${t('پالت بیرون', 'Pallets Out', 'Dışarıdaki Palet')}</span><span class="kpi-val mono" style="color:var(--waste);">${fmtNum(s.totals.pallet)}</span></div>
          <div class="kpi-card"><span class="kpi-label">${t('سبد بیرون', 'Crates Out', 'Dışarıdaki Kasa')}</span><span class="kpi-val mono" style="color:var(--accent);">${fmtNum(s.totals.crate)}</span></div>
          <div class="kpi-card"><span class="kpi-label">${t('کارتن برگشتی', 'Return Cartons', 'İade Koli')}</span><span class="kpi-val mono" style="color:var(--in);">${fmtNum(s.totals.carton)}</span></div>`;
      }
      const balBox = document.getElementById('cnt-balances-list');
      if (balBox) {
        if (!s.openParties.length) {
          balBox.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.75rem;padding:12px;">${t('همه امانی‌ها تسویه شده‌اند.', 'No open returnable balances.', 'Açık emanet bakiyesi yok.')}</div>`;
        } else {
          balBox.innerHTML = s.openParties.map(p => {
            const parts = [];
            if (p.pallet) parts.push(`${t('پالت', 'Pallet', 'Palet')}: ${fmtNum(p.pallet)}`);
            if (p.crate) parts.push(`${t('سبد', 'Crate', 'Kasa')}: ${fmtNum(p.crate)}`);
            if (p.carton) parts.push(`${t('کارتن', 'Carton', 'Koli')}: ${fmtNum(p.carton)}`);
            const mainItem = p.pallet > 0 ? 'pallet' : (p.crate > 0 ? 'crate' : 'carton');
            const mainQty = p[mainItem] || 0;
            return `<div class="profile-rec-row">
              <div><strong>${escapeHtml(p.party)}</strong><div class="mono" style="font-size:0.6875rem;color:var(--waste);">${parts.join(' • ')}</div></div>
              ${mainQty > 0 ? `<button type="button" class="btn btn-xs btn-in" onclick="quickReturnContainer('${escapeJsStr(p.party)}','${mainItem}',${mainQty})">${t('ثبت برگشت', 'Log Return', 'İade Al')}</button>` : ''}
            </div>`;
          }).join('');
        }
      }
      const histBox = document.getElementById('cnt-history-list');
      if (histBox) {
        const list = (state.containers || []).slice(0, 30);
        const itemLbl = (k) => k === 'pallet' ? t('پالت', 'Pallet', 'Palet') : (k === 'crate' ? t('سبد', 'Crate', 'Kasa') : t('کارتن برگشتی', 'Return Carton', 'İade Koli'));
        histBox.innerHTML = list.length ? list.map(c => `
          <div class="audit-row">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span><span class="badge ${c.dir === 'returned' ? 'badge-in' : 'badge-out'}" style="font-size:0.6125rem;">${c.dir === 'returned' ? t('برگشت', 'Returned', 'İade') : t('تحویل', 'Given', 'Verilen')}</span> <strong>${escapeHtml(c.party)}</strong> • <strong class="mono">${fmtNum(c.qty)} ${itemLbl(c.item)}</strong></span>
              <button type="button" class="btn btn-xs btn-out" style="min-height:32px;padding:4px 10px;font-size:0.7188rem;" onclick="deleteContainerTx('${c.id}')">×</button>
            </div>
            <div style="font-size:0.6562rem;color:var(--text-muted);display:flex;justify-content:space-between;"><span>${escapeHtml(c.note || '')}</span><span class="mono ltr">${formatDateForUI(c.date)}</span></div>
          </div>`).join('') : `<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:10px;">${t('گردشی ثبت نشده است.', 'No movements yet.', 'Henüz hareket yok.')}</div>`;
      }
    }
    async function saveContainerTx(ev) {
      ev.preventDefault();
      const party = document.getElementById('cnt-party')?.value.trim();
      const qty = Math.round(parseNum(document.getElementById('cnt-qty')?.value));
      if (!party || qty <= 0) return showToast(t('نام طرف حساب و تعداد معتبر وارد کنید', 'Enter party name and valid qty', 'Kişi ve geçerli adet girin'));
      const tx = {
        id: 'cnt_' + Date.now(),
        party,
        item: state.containerForm.item || 'pallet',
        dir: state.containerForm.dir || 'given',
        qty,
        date: normDateEn(document.getElementById('cnt-date')?.value || getShamsiDateEn(0)),
        time: getNowTimeEn(),
        note: document.getElementById('cnt-note')?.value.trim() || '',
        warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId
      };
      state.containers = [tx, ...(state.containers || [])];
      await SafeDB.setKV('containers', state.containers);
      bumpChangeCounter();
      logAudit('record', 'create', `Container ${tx.dir}: ${tx.qty} ${tx.item} (${tx.party})`);
      document.getElementById('cnt-qty').value = '';
      document.getElementById('cnt-note').value = '';
      renderContainersModal();
      renderDashboard();
      showToast(t('امانی ثبت شد', 'Container movement saved', 'Emanet kaydedildi'));
    }
    function quickReturnContainer(party, item, qty) {
      setContainerDir('returned');
      setContainerItem(item);
      const pEl = document.getElementById('cnt-party');
      const qEl = document.getElementById('cnt-qty');
      if (pEl) pEl.value = party;
      if (qEl) { qEl.value = fmtNum(qty); qEl.focus(); }
    }
    async function deleteContainerTx(id) {
      state.containers = (state.containers || []).filter(x => x.id !== id);
      await SafeDB.setKV('containers', state.containers);
      bumpChangeCounter();
      renderContainersModal();
      renderDashboard();
    }
    async function shareContainersSummary() {
      const s = calcContainersSummary();
      const cntSpan = formatActivityDateSpan(state.containers || []);
      const lines = [
        `📦 ${t('گزارش امانی‌ها (پالت، سبد و کارتن) — CoopStock', 'Returnable Containers Report — CoopStock', 'Emanet Palet & Kasa Raporu — CoopStock')}`,
        `${t('بازه تراکنش‌ها:', 'Transactions Period:', 'İşlem Dönemi:')} ${cntSpan}`,
        `${t('جمع کل بیرون:', 'Total Out:', 'Toplam Dışarıda:')} ${t('پالت', 'Pallets', 'Palet')}: ${fmtNum(s.totals.pallet)} | ${t('سبد', 'Crates', 'Kasa')}: ${fmtNum(s.totals.crate)} | ${t('کارتن', 'Cartons', 'Koli')}: ${fmtNum(s.totals.carton)}`,
        '─────────────────'
      ];
      s.openParties.forEach(p => {
        lines.push(`• ${p.party}: ${p.pallet ? t('پالت ', 'Pallet ', 'Palet ') + fmtNum(p.pallet) + ' ' : ''}${p.crate ? t('سبد ', 'Crate ', 'Kasa ') + fmtNum(p.crate) + ' ' : ''}${p.carton ? t('کارتن ', 'Carton ', 'Koli ') + fmtNum(p.carton) : ''}`);
      });
      const text = lines.join('\n');
      try {
        if (navigator.share) { await navigator.share({ title: 'CoopStock Containers', text }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      navigator.clipboard?.writeText(text);
      showToast(t('گزارش امانی‌ها کپی شد', 'Containers report copied', 'Emanet raporu kopyalandı'));
    }

    /* --- ۶. پایش دمای سردخانه و انبار (Cold-Chain HACCP Logger) --- */
    function openColdChainModal() {
      renderColdChainModal();
      document.getElementById('coldchain-modal').classList.remove('hidden');
    }
    function renderColdChainModal() {
      const whId = state.activeWarehouseId;
      const list = (state.coldLogs || []).filter(l => whId === 'all' || !l.warehouseId || l.warehouseId === whId);
      const banner = document.getElementById('cold-status-banner');
      if (banner && list.length) {
        const last = list[0];
        const ok = last.temp >= 2 && last.temp <= 14;
        banner.className = 'badge ' + (ok ? 'badge-ok' : 'badge-out');
        banner.textContent = `${t('آخرین ثبت:', 'Latest:', 'Son Kayıt:')} ${toFaDigits(last.temp)}°C${last.humidity ? ' • ' + toFaDigits(last.humidity) + '%' : ''} (${ok ? t('محدوده ایمن استاندارد', 'Optimal Safe Range', 'Güvenli Aralıkta') : t('خارج از محدوده ایمن (۲ تا ۱۴°C)', 'Out of Safe Range (2–14°C)', 'Güvenli Aralık Dışında')})`;
      }
      const chart = document.getElementById('cold-chart-box');
      if (chart) {
        const pts = list.slice(0, 14).reverse();
        if (pts.length < 2) {
          chart.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:12px;">${t('برای نمایش نمودار روند دما حداقل ۲ ثبت وارد کنید.', 'Add at least 2 readings to see the temperature trend chart.', 'Sıcaklık grafiği için en az 2 kayıt girin.')}</div>`;
        } else {
          const W = 320, H = 96, pad = 16;
          const temps = pts.map(p => Number(p.temp) || 0);
          const minT = Math.min(0, ...temps) - 1, maxT = Math.max(16, ...temps) + 1;
          const coords = pts.map((p, i) => {
            const x = pad + (i / (pts.length - 1)) * (W - pad * 2);
            const y = H - pad - ((Number(p.temp) - minT) / (maxT - minT || 1)) * (H - pad * 2);
            return [x, y, p.temp];
          });
          const poly = coords.map(c => `${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(' ');
          const safeTop = H - pad - ((14 - minT) / (maxT - minT || 1)) * (H - pad * 2);
          const safeBot = H - pad - ((2 - minT) / (maxT - minT || 1)) * (H - pad * 2);
          chart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;">
            <rect x="${pad}" y="${Math.max(4, safeTop)}" width="${W - pad * 2}" height="${Math.max(4, safeBot - safeTop)}" fill="var(--in-bg)" rx="4"/>
            <polyline fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${poly}"/>
            ${coords.map(c => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3.4" fill="${(c[2] >= 2 && c[2] <= 14) ? 'var(--in)' : 'var(--out)'}"/>`).join('')}
          </svg>`;
        }
      }
      const listBox = document.getElementById('cold-logs-list');
      if (listBox) {
        listBox.innerHTML = list.length ? list.slice(0, 30).map(l => {
          const ok = l.temp >= 2 && l.temp <= 14;
          return `<div class="audit-row">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span><span class="badge ${ok ? 'badge-ok' : 'badge-out'} mono">${toFaDigits(l.temp)}°C</span> ${l.humidity ? `<span class="badge mono">${toFaDigits(l.humidity)}%</span>` : ''} <span style="color:var(--text-muted);">${escapeHtml(l.note || '')}</span></span>
              <div style="display:flex;align-items:center;gap:6px;">
                <span class="mono ltr" style="font-size:0.6562rem;color:var(--text-muted);">${formatDateForUI(l.date)} ${toFaDigits(l.time)}</span>
                <button type="button" class="btn btn-xs btn-out" style="min-height:32px;padding:4px 10px;font-size:0.7188rem;" onclick="deleteColdLog('${l.id}')">×</button>
              </div>
            </div>
          </div>`;
        }).join('') : `<div style="text-align:center;color:var(--text-muted);font-size:0.7188rem;padding:10px;">${t('دمایی ثبت نشده است.', 'No temperature logs yet.', 'Sıcaklık kaydı yok.')}</div>`;
      }
    }
    async function saveColdLog(ev) {
      ev.preventDefault();
      const rawT = toEnDigits(document.getElementById('cold-temp')?.value || '').trim();
      const temp = parseFloat(rawT);
      if (!Number.isFinite(temp) || temp < -30 || temp > 60) return showToast(t('دمای معتبر وارد کنید (-30 تا 60)', 'Enter a valid temperature (-30 to 60°C)', 'Geçerli sıcaklık girin (-30 ile 60°C)'));
      const hum = parseNum(document.getElementById('cold-hum')?.value);
      const entry = {
        id: 'cold_' + Date.now(),
        warehouseId: state.activeWarehouseId === 'all' ? getDefaultWhId() : state.activeWarehouseId,
        date: getShamsiDateEn(0),
        time: getNowTimeEn(),
        temp: Math.round(temp * 10) / 10,
        humidity: hum > 0 && hum <= 100 ? Math.round(hum) : 0,
        note: document.getElementById('cold-note')?.value.trim() || ''
      };
      state.coldLogs = [entry, ...(state.coldLogs || [])].slice(0, 365);
      await SafeDB.setKV('coldLogs', state.coldLogs);
      bumpChangeCounter();
      logAudit('system', 'create', `Cold-Chain: ${entry.temp}°C ${entry.humidity ? entry.humidity + '%' : ''}`);
      document.getElementById('cold-temp').value = '';
      document.getElementById('cold-hum').value = '';
      document.getElementById('cold-note').value = '';
      renderColdChainModal();
      renderDashboard();
      showToast(t('دمای انبار ثبت شد', 'Temperature logged', 'Depo sıcaklığı kaydedildi'));
    }
    async function deleteColdLog(id) {
      state.coldLogs = (state.coldLogs || []).filter(x => x.id !== id);
      await SafeDB.setKV('coldLogs', state.coldLogs);
      renderColdChainModal();
      renderDashboard();
    }
    async function shareColdChainLog() {
      const wh = getActiveWhObj();
      const list = (state.coldLogs || []).slice(0, 14);
      const lines = [
        `🌡 ${t('گزارش پایش دمای سردخانه / انبار (HACCP) — CoopStock', 'Cold-Chain Temperature Log (HACCP) — CoopStock', 'Soğuk Zincir Sıcaklık Raporu (HACCP) — CoopStock')}`,
        `${t('انبار:', 'Warehouse:', 'Depo:')} ${wh ? wh.name : 'Main'}`,
        '─────────────────',
        ...list.map(l => `• ${formatDateForUI(l.date)} ${toFaDigits(l.time)} | ${l.temp}°C${l.humidity ? ' | ' + l.humidity + '%' : ''}${l.note ? ' — ' + l.note : ''}`)
      ];
      const text = lines.join('\n');
      try { if (navigator.share) { await navigator.share({ title: 'CoopStock Cold-Chain Log', text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      navigator.clipboard?.writeText(text);
      showToast(t('گزارش دما کپی شد', 'Temperature log copied', 'Sıcaklık raporu kopyalandı'));
    }

    /* --- ۷. ماشین‌حساب مینیاتوری و ارزیاب امن عبارت ریاضی داخل فیلدها --- */
    let _calcExpr = '';
    function safeEvalMath(raw) {
      const s = toEnDigits(String(raw || '')).replace(/[,٬\s]/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
      if (!/^[0-9.+\-*/()]+$/.test(s) || !/[+\-*/]/.test(s)) return null;
      try {
        let pos = 0;
        const peek = () => s[pos];
        const parseExpr = () => {
          let v = parseTerm();
          while (peek() === '+' || peek() === '-') { const op = s[pos++]; v = op === '+' ? v + parseTerm() : v - parseTerm(); }
          return v;
        };
        const parseTerm = () => {
          let v = parseFactor();
          while (peek() === '*' || peek() === '/') { const op = s[pos++]; const r = parseFactor(); v = op === '*' ? v * r : (r === 0 ? NaN : v / r); }
          return v;
        };
        const parseFactor = () => {
          if (peek() === '+') { pos++; return parseFactor(); }
          if (peek() === '-') { pos++; return -parseFactor(); }
          if (peek() === '(') { pos++; const v = parseExpr(); if (peek() === ')') pos++; return v; }
          let start = pos;
          while (pos < s.length && /[0-9.]/.test(s[pos])) pos++;
          return parseFloat(s.slice(start, pos));
        };
        const res = parseExpr();
        return Number.isFinite(res) ? Math.round(res * 1000) / 1000 : null;
      } catch (e) { return null; }
    }

    function initInlineCalcInputs() {
      const ids = ['f-qty','f-weight','f-unit-price','f-worker-cost','f-freight-cost','e-qty','e-weight','e-unit-price','e-worker-cost','e-freight-cost','p-amount','md-amount','br-amount','dpo-amount','cnt-qty','ch-amount','fc-amount','rpo-amount','wpo-amount'];
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (!el || el.dataset.calcBound) return;
        el.dataset.calcBound = '1';
        el.addEventListener('focus', () => { state.lastCalcInputId = id; });
        const evalNow = () => {
          const val = safeEvalMath(el.value);
          if (val !== null) {
            const isDec = id.includes('weight') || id.includes('qty');
            el.value = isDec ? fmtQty(val) : fmtNum(Math.round(val));
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }
        };
        el.addEventListener('blur', evalNow);
        el.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' && /[+\-*/]/.test(el.value)) { ev.preventDefault(); evalNow(); }
        });
      });
    }

    function openMiniCalcModal(targetInputId = '') {
      if (targetInputId) {
        state.lastCalcInputId = targetInputId;
      } else if (document.activeElement && document.activeElement.id && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        state.lastCalcInputId = document.activeElement.id;
      }
      _calcExpr = '';
      updateCalcDisplay();
      const applyBtn = document.getElementById('calc-apply-btn');
      if (applyBtn) {
        applyBtn.classList.remove('hidden');
        applyBtn.style.removeProperty('display');
      }
      openModal('mini-calc-modal');
    }
    function updateCalcDisplay() {
      const ex = document.getElementById('calc-expr');
      const rs = document.getElementById('calc-res');
      if (ex) ex.textContent = _calcExpr || '';
      const val = safeEvalMath(_calcExpr);
      if (rs) rs.textContent = val !== null ? val.toLocaleString('en-US', { maximumFractionDigits: 3 }) : (_calcExpr || '0');
    }
    function calcPress(k) {
      if (k === 'C') _calcExpr = '';
      else if (k === 'BS') _calcExpr = _calcExpr.slice(0, -1);
      else if (k === '=') {
        const val = safeEvalMath(_calcExpr);
        if (val !== null) _calcExpr = String(val);
      } else {
        _calcExpr += k;
      }
      updateCalcDisplay();
    }
    function getCalcNumericValue() {
      const val = safeEvalMath(_calcExpr);
      return val !== null ? val : parseNum(_calcExpr);
    }
    function copyCalcResult() {
      const v = getCalcNumericValue();
      navigator.clipboard?.writeText(String(v));
      showToast(t('عدد کپی شد', 'Result copied', 'Sonuç kopyalandı'));
    }
    function applyCalcToLastField() {
      const v = getCalcNumericValue();
      const el = state.lastCalcInputId ? document.getElementById(state.lastCalcInputId) : null;
      if (el) {
        const isDec = el.id.includes('weight') || el.id.includes('qty');
        el.value = isDec ? fmtQty(v) : fmtNum(Math.round(v));
        el.dispatchEvent(new Event('input', { bubbles: true }));
        closeModal('mini-calc-modal');
        showToast(t('عدد در فیلد درج شد', 'Inserted into field', 'Alana eklendi'));
      } else {
        copyCalcResult();
      }
    }

    /* --- ۸. سلامت حافظه دستگاه و بایگانی عکس‌های قدیمی (Storage Health) --- */
    function estimatePhotosBytes() {
      let bytes = 0;
      Object.values(state.photos || {}).forEach(v => { if (typeof v === 'string') bytes += v.length * 0.75; });
      return bytes;
    }
    async function renderStorageHealth() {
      const usageEl = document.getElementById('db-storage-usage');
      const fillEl = document.getElementById('db-storage-fill');
      const phMbEl = document.getElementById('db-photos-mb');
      const photoBytes = estimatePhotosBytes();
      const photoMB = (photoBytes / 1048576).toFixed(2);
      if (phMbEl) phMbEl.textContent = `${t('حجم عکس‌ها:', 'Photos size:', 'Fotoğraf boyutu:')} ${toFaDigits(photoMB)} MB (${fmtNum(Object.keys(state.photos || {}).length)})`;
      try {
        if (navigator.storage && navigator.storage.estimate) {
          const est = await navigator.storage.estimate();
          const usedMB = ((est.usage || photoBytes) / 1048576).toFixed(2);
          const quotaMB = est.quota ? Math.round(est.quota / 1048576) : 512;
          const pct = Math.max(4, Math.min(100, Math.round(((est.usage || photoBytes) / (est.quota || 536870912)) * 100)));
          if (usageEl) usageEl.textContent = `${toFaDigits(usedMB)} MB / ${fmtNum(quotaMB)} MB`;
          if (fillEl) {
            fillEl.style.width = pct + '%';
            fillEl.style.background = pct > 75 ? 'var(--out)' : (pct > 45 ? 'var(--waste)' : 'var(--in)');
          }
          return;
        }
      } catch (e) {}
      if (usageEl) usageEl.textContent = `${toFaDigits(photoMB)} MB`;
    }

    function collectOldPhotoKeys(days) {
      const todayJdn = dateStrToJdn(getShamsiDateEn(0));
      const keys = [];
      let bytes = 0;
      (state.records || []).forEach(r => {
        const jdn = dateStrToJdn(r.date);
        if (jdn && (todayJdn - jdn) >= days && r.photoKeys) {
          Object.values(r.photoKeys).forEach(k => {
            if (k && state.photos[k]) { keys.push({ key: k, recId: r.id }); bytes += state.photos[k].length * 0.75; }
          });
        }
      });
      return { keys, bytes };
    }
    function openStorageCleanModal() {
      previewStorageClean(state.storageCleanDays || 90);
      document.getElementById('storage-clean-modal').classList.remove('hidden');
    }
    function previewStorageClean(days) {
      state.storageCleanDays = days;
      [30, 90, 180].forEach(d => document.getElementById('scl-d-' + d)?.classList.toggle('active', d === days));
      const { keys, bytes } = collectOldPhotoKeys(days);
      const box = document.getElementById('scl-preview-box');
      if (box) {
        box.innerHTML = `<span class="kpi-label">${t(`عکس‌های قدیمی‌تر از ${fmtNum(days)} روز قابل آزادسازی:`, `Photos older than ${days} days:`, `${days} günden eski fotoğraflar:`)}</span>
          <span class="kpi-val mono" style="color:${keys.length ? 'var(--accent)' : 'var(--in)'};">${fmtNum(keys.length)} ${t('عکس', 'photos', 'fotoğraf')} • ${toFaDigits((bytes / 1048576).toFixed(2))} MB</span>`;
      }
    }
    function archiveOldPhotosJSON() {
      const { keys } = collectOldPhotoKeys(state.storageCleanDays || 90);
      if (!keys.length) return showToast(t('عکس قدیمی در این بازه یافت نشد', 'No old photos in this range', 'Bu aralıkta eski fotoğraf yok'));
      const bundle = { archivedAt: new Date().toISOString(), olderThanDays: state.storageCleanDays, photos: {} };
      keys.forEach(x => { bundle.photos[x.key] = state.photos[x.key]; });
      const blob = new Blob([JSON.stringify(bundle)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = buildExportFileName('Photos-Archive', 'json');
      a.click();
      showToast(t('بایگانی عکس‌های قدیمی دانلود شد', 'Old photos archive downloaded', 'Eski fotoğraf arşivi indirildi'));
    }
    async function executeCleanOldPhotos() {
      const { keys, bytes } = collectOldPhotoKeys(state.storageCleanDays || 90);
      if (!keys.length) return showToast(t('عکسی برای پاک‌سازی وجود ندارد', 'No photos to clean', 'Silinecek fotoğraf yok'));
      if (!(await showAppConfirm(t(`آیا ${fmtNum(keys.length)} عکس قدیمی حذف شوند؟ (تمام آمار و حساب‌ها حفظ می‌شوند)`, `Delete ${keys.length} old photos? (All records & finances remain intact)`, `${keys.length} eski fotoğraf silinsin mi? (Tüm kayıtlar korunur)`)))) return;
      const keySet = new Set(keys.map(x => x.key));
      keySet.forEach(k => { delete state.photos[k]; });
      (state.records || []).forEach(r => {
        if (!r.photoKeys) return;
        Object.keys(r.photoKeys).forEach(sl => { if (keySet.has(r.photoKeys[sl])) delete r.photoKeys[sl]; });
      });
      await Promise.all([SafeDB.setKV('photos', state.photos), SafeDB.setKV('records', state.records)]);
      logAudit('system', 'delete', `Cleaned ${keys.length} old photos (${(bytes / 1048576).toFixed(2)} MB freed)`);
      renderStorageHealth();
      previewStorageClean(state.storageCleanDays);
      renderSettings();
      showToast(t(`${fmtNum(keys.length)} عکس قدیمی پاک و فضا آزاد شد`, `Freed ${(bytes / 1048576).toFixed(2)} MB cleanly`, `${keys.length} eski fotoğraf temizlendi`));
    }

    /* --- ۹. تاریخ انقضای سریع پارت + موتور QR واقعی ۱۰۰٪ آفلاین + اسکنر دوربین --- */
    function setExpiryPreset(prefix, plusDays) {
      const baseEl = document.getElementById(prefix + '-date');
      const baseJdn = dateStrToJdn(baseEl?.value || getShamsiDateEn(0)) || dateStrToJdn(getShamsiDateEn(0));
      const [gy, gm, gd] = jdnToGregorian(baseJdn + plusDays);
      const [jy, jm, jd] = gregorianToJalali(gy, gm, gd);
      const expStr = `${jy}/${String(jm).padStart(2,'0')}/${String(jd).padStart(2,'0')}`;
      const target = document.getElementById(prefix + '-exp-date');
      if (target) target.value = formatDateForUI(expStr);
    }

    const CoopQR = (() => {
      const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
      let x = 1;
      for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
      for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
      function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
      function rsGen(deg) {
        let p = [1];
        for (let i = 0; i < deg; i++) {
          const np = new Array(p.length + 1).fill(0);
          for (let j = 0; j < p.length; j++) { np[j] ^= p[j]; np[j + 1] ^= gfMul(p[j], EXP[i]); }
          p = np;
        }
        return p;
      }
      function rsRem(data, ecLen) {
        const gen = rsGen(ecLen);
        const res = new Uint8Array(data.length + ecLen);
        res.set(data);
        for (let i = 0; i < data.length; i++) {
          const factor = res[i];
          if (factor !== 0) {
            for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], factor);
          }
        }
        return res.slice(data.length);
      }
      const VERSIONS = [
        null,
        { size: 21, total: 26, ec: 7, data: 19, align: [] },
        { size: 25, total: 44, ec: 10, data: 34, align: [18] },
        { size: 29, total: 70, ec: 15, data: 55, align: [22] },
        { size: 33, total: 100, ec: 20, data: 80, align: [26] }
      ];
      function encode(text) {
        const bytes = Array.from(new TextEncoder().encode(String(text || ''))).slice(0, 76);
        let ver = 1;
        while (ver < 4 && (bytes.length + 2) > VERSIONS[ver].data) ver++;
        const spec = VERSIONS[ver];
        const bits = [];
        const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
        pushBits(0b0100, 4);
        pushBits(bytes.length, 8);
        bytes.forEach(b => pushBits(b, 8));
        const maxBits = spec.data * 8;
        pushBits(0, Math.min(4, maxBits - bits.length));
        while (bits.length % 8 !== 0) bits.push(0);
        const padBytes = [0xEC, 0x11];
        let pi = 0;
        while (bits.length < maxBits) { pushBits(padBytes[pi++ & 1], 8); }
        const dataCw = new Uint8Array(spec.data);
        for (let i = 0; i < spec.data; i++) {
          let b = 0; for (let k = 0; k < 8; k++) b = (b << 1) | bits[i * 8 + k];
          dataCw[i] = b;
        }
        const ecCw = rsRem(dataCw, spec.ec);
        const allCw = new Uint8Array(spec.total);
        allCw.set(dataCw); allCw.set(ecCw, spec.data);

        const N = spec.size;
        const m = Array.from({ length: N }, () => new Int8Array(N));
        const setMod = (r, c, dark) => { if (r >= 0 && r < N && c >= 0 && c < N) m[r][c] = dark ? 2 : 1; };
        const finder = (r0, c0) => {
          for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
            const dark = (r >= 0 && r <= 6 && c >= 0 && c <= 6) && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
            setMod(r0 + r, c0 + c, dark);
          }
        };
        finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
        for (let i = 8; i < N - 8; i++) { setMod(6, i, (i & 1) === 0); setMod(i, 6, (i & 1) === 0); }
        spec.align.forEach(pos => {
          for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
            setMod(pos + r, pos + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
          }
        });
        for (let i = 0; i < 9; i++) { if (m[8][i] === 0) m[8][i] = 1; if (m[i][8] === 0) m[i][8] = 1; }
        for (let i = N - 8; i < N; i++) { m[8][i] = 1; m[i][8] = 1; }
        setMod(4 * ver + 9, 8, true);

        let bitIdx = 0;
        const totalBits = allCw.length * 8;
        for (let right = N - 1; right >= 1; right -= 2) {
          if (right === 6) right = 5;
          for (let vert = 0; vert < N; vert++) {
            const up = (((right + 1) & 2) === 0);
            const r = up ? (N - 1 - vert) : vert;
            for (let j = 0; j < 2; j++) {
              const c = right - j;
              if (m[r][c] !== 0) continue;
              let bit = 0;
              if (bitIdx < totalBits) bit = (allCw[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
              const masked = ((r + c) % 2 === 0) ? (bit ^ 1) : bit;
              m[r][c] = masked ? 2 : 1;
            }
          }
        }
        const fmt = 0x77C4;
        for (let i = 0; i <= 5; i++) setMod(8, i, ((fmt >> (14 - i)) & 1) === 1);
        setMod(8, 7, ((fmt >> 8) & 1) === 1); setMod(8, 8, ((fmt >> 7) & 1) === 1); setMod(7, 8, ((fmt >> 6) & 1) === 1);
        for (let i = 9; i < 15; i++) setMod(14 - i, 8, ((fmt >> (14 - i)) & 1) === 1);
        for (let i = 0; i < 8; i++) setMod(8, N - 1 - i, ((fmt >> i) & 1) === 1);
        for (let i = 8; i < 15; i++) setMod(N - 15 + i, 8, ((fmt >> i) & 1) === 1);
        return m.map(row => Array.from(row, v => v === 2));
      }
      return { encode };
    })();

    function openQrLabelModal(recordId) {
      const r = (state.records || []).find(x => x.id === recordId);
      if (!r) return;
      const code = `CS|${r.id}|${r.op}|${r.qty || 0}|${r.date || ''}`;
      const qr = CoopQR.encode(code);
      const W = 720, H = 900;
      const { canvas, ctx } = createHiDPICanvas(W, H);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, 118);
      ctx.fillStyle = '#e2c286'; ctx.font = '800 32px Inter, Vazirmatn, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('CoopStock • BATCH QR LABEL', W / 2, 54);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 20px Inter, Vazirmatn, sans-serif';
      const bpName = (state.businessProfile && state.businessProfile.name) || getActiveWhObj()?.name || 'CoopStock Warehouse';
      ctx.fillText(bpName, W / 2, 92);

      const qrBox = 410;
      const quiet = 4;
      const mod = Math.floor(qrBox / (qr.length + quiet * 2));
      const realSize = mod * (qr.length + quiet * 2);
      const ox = Math.floor((W - realSize) / 2), oy = 148;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(ox - 10, oy - 10, realSize + 20, realSize + 20);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.strokeRect(ox - 10, oy - 10, realSize + 20, realSize + 20);
      ctx.fillStyle = '#000000';
      for (let row = 0; row < qr.length; row++) {
        for (let col = 0; col < qr.length; col++) {
          if (qr[row][col]) ctx.fillRect(ox + (col + quiet) * mod, oy + (row + quiet) * mod, mod, mod);
        }
      }

      let y = oy + realSize + 44;
      ctx.fillStyle = '#0f172a'; ctx.font = '800 28px Vazirmatn, Inter, sans-serif'; ctx.textAlign = 'center';
      const cargoLabel = isLtr() ? CoopI18n.translateText(r.cargo || '') : (r.cargo || '');
      ctx.fillText(`${fmtQty(r.qty || 0)} ${t('کارتن', 'Cartons', 'Koli')} • ${cargoLabel}`, W / 2, y);
      y += 42;
      ctx.fillStyle = '#334155'; ctx.font = '700 22px Vazirmatn, Inter, sans-serif';
      const party = r.farm || r.buyer || r.driver || '—';
      ctx.fillText(`${t('مرغداری / طرف:', 'Farm / Party:', 'Çiftlik / Taraf:')} ${party}`, W / 2, y);
      y += 38;
      ctx.fillText(`${t('تاریخ ثبت:', 'Entry:', 'Tarih:')} ${formatDateForUI(r.date)}  |  ${r.weight ? fmtQty(r.weight) + ' kg/c' : ''}`, W / 2, y);
      if (r.expDate) {
        y += 38;
        ctx.fillStyle = '#b91c1c'; ctx.font = '800 23px Vazirmatn, Inter, sans-serif';
        ctx.fillText(`${t('انقضا:', 'EXP:', 'SKT:')} ${formatDateForUI(r.expDate)}`, W / 2, y);
      }
      ctx.fillStyle = '#64748b'; ctx.font = '600 18px monospace';
      ctx.fillText(`ID: ${r.id}`, W / 2, H - 28);

      state.qrLabelUrl = canvas.toDataURL('image/png');
      state.qrLabelName = buildExportFileName('QR-Label', 'png');
      const img = document.getElementById('qr-label-preview');
      if (img) img.src = state.qrLabelUrl;
      const badge = document.getElementById('qr-code-text-badge');
      if (badge) badge.textContent = r.id;
      document.getElementById('qr-label-modal').classList.remove('hidden');
    }
    async function shareQrLabelPng() {
      if (!state.qrLabelUrl) return;
      try {
        const res = await fetch(state.qrLabelUrl);
        const blob = await res.blob();
        const file = new File([blob], state.qrLabelName || 'coopstock_qr.png', { type: 'image/png' });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'CoopStock Batch QR' });
          return;
        }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      downloadQrLabelPng();
    }
    function downloadQrLabelPng() {
      if (!state.qrLabelUrl) return;
      const a = document.createElement('a');
      a.href = state.qrLabelUrl; a.download = buildExportFileName('QR-Label', 'png'); a.click();
      showToast(t('برچسب QR ذخیره شد', 'QR label saved', 'QR etiketi kaydedildi'));
    }

    let _qrStream = null, _qrRaf = 0;
    function openQrScanModal() {
      document.getElementById('qr-scan-modal').classList.remove('hidden');
      const st = document.getElementById('qr-scan-status');
      if (st) st.textContent = t('دوربین را روی برچسب QR بگیرید یا تصویر آن را انتخاب کنید.', 'Point camera at a batch QR label or pick an image.', 'Kamerayı parti QR etiketine tutun veya fotoğraf seçin.');
      startQrCamera();
    }
    function closeQrScanModal() {
      stopQrCamera();
      closeModal('qr-scan-modal');
    }
    function stopQrCamera() {
      if (_qrRaf) { cancelAnimationFrame(_qrRaf); _qrRaf = 0; }
      if (_qrStream) { _qrStream.getTracks().forEach(tr => tr.stop()); _qrStream = null; }
      const v = document.getElementById('qr-scan-video');
      if (v) v.srcObject = null;
    }
    async function startQrCamera() {
      stopQrCamera();
      const st = document.getElementById('qr-scan-status');
      const v = document.getElementById('qr-scan-video');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (st) st.textContent = t('دوربین در این مرورگر در دسترس نیست؛ از «اسکن از عکس» یا کد پارت استفاده کنید.', 'Camera unavailable; use image scan or enter Batch ID below.', 'Kamera kullanılamıyor; fotoğraf veya parti kodu girin.');
        return;
      }
      try {
        _qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        v.srcObject = _qrStream;
        await v.play();
        if (!('BarcodeDetector' in window)) {
          if (st) st.textContent = t('دوربین روشن است — مرورگر شما اسکن خودکار ندارد؛ از کد پارت زیر استفاده کنید.', 'Camera active — enter Batch ID below if auto-scan is unsupported.', 'Kamera açık — otomatik tarama desteklenmiyorsa kodu aşağıya girin.');
          return;
        }
        const detector = new BarcodeDetector({ formats: ['qr_code'] });
        const tick = async () => {
          if (!_qrStream) return;
          try {
            const codes = await detector.detect(v);
            if (codes && codes.length && codes[0].rawValue) {
              handleScannedQrValue(codes[0].rawValue);
              return;
            }
          } catch (e) {}
          _qrRaf = requestAnimationFrame(tick);
        };
        _qrRaf = requestAnimationFrame(tick);
      } catch (err) {
        if (st) st.textContent = t('دسترسی دوربین رد شد؛ از «اسکن از عکس» یا کد پارت استفاده کنید.', 'Camera permission denied; use image scan or manual Batch ID.', 'Kamera izni reddedildi; fotoğraf veya manuel kod kullanın.');
      }
    }
    async function scanQrFromFile(input) {
      const file = input?.files?.[0];
      if (!file) return;
      try {
        if ('BarcodeDetector' in window) {
          const bmp = await createImageBitmap(file);
          const detector = new BarcodeDetector({ formats: ['qr_code'] });
          const codes = await detector.detect(bmp);
          if (codes && codes.length && codes[0].rawValue) { handleScannedQrValue(codes[0].rawValue); return; }
        }
        showToast(t('کد QR در تصویر تشخیص داده نشد؛ کد پارت را دستی وارد کنید', 'No QR detected; enter Batch ID manually', 'QR okunamadı; parti kodunu elle girin'));
      } catch (e) {
        showToast(t('خطا در خواندن تصویر QR', 'Failed to scan QR image', 'QR okuma hatası'));
      } finally { input.value = ''; }
    }
    function handleScannedQrValue(raw) {
      const s = String(raw || '').trim();
      const parts = s.split('|');
      const id = (parts[0] === 'CS' && parts[1]) ? parts[1] : s;
      const found = (state.records || []).find(r => r.id === id || (r.exitSlipNo && toEnDigits(r.exitSlipNo) === toEnDigits(id)));
      if (found) {
        closeQrScanModal();
        openRecordPreviewModal(found.id);
        showToast(t('پارت بار شناسایی و باز شد!', 'Batch located!', 'Parti bulundu!'));
      } else {
        document.getElementById('qr-manual-code').value = id;
        showToast(t('پارت با این کد در انبار فعلی یافت نشد', 'Batch ID not found in records', 'Bu kodla parti bulunamadı'));
      }
    }
    function lookupBatchCode() {
      const q = toEnDigits(document.getElementById('qr-manual-code')?.value || '').trim().toLowerCase();
      if (!q) return;
      const found = (state.records || []).find(r =>
        (r.id || '').toLowerCase().includes(q) ||
        toEnDigits(r.exitSlipNo || '').toLowerCase().includes(q)
      );
      if (found) {
        closeQrScanModal();
        openRecordPreviewModal(found.id);
      } else {
        showToast(t('پارت یا حواله‌ای با این کد یافت نشد', 'No matching batch or slip found', 'Eşleşen parti veya fiş bulunamadı'));
      }
    }

    /* =========================================================================
       موتور تشخیص هوشمند کشور، زبان، واحدها و تم روز/شب (IP + موقعیت گوشی) — نسخه ۸.۱۰.۱۰
       ========================================================================= */
    const CoopGeoSmart = {
      cacheKey: 'coopstock_geo_cache',
      ttlMs: 6 * 60 * 60 * 1000, // ۶ ساعت کش برای سرعت بالا و عملکرد آفلاین
      lastGeo: null,

      mapCountryProfile(countryCode, city = '', lat = null, lon = null, source = 'ip') {
        const cc = String(countryCode || '').toUpperCase().trim();
        if (cc === 'IR') {
          return {
            countryCode: 'IR', region: 'IR', flag: '🇮🇷',
            city: city || '', lat, lon, source,
            lang: 'fa', currency: 'auto', eggsPerCarton: 180, plateMode: 'auto',
            labelFa: city ? `ایران (${city})` : 'ایران',
            labelEn: city ? `Iran (${city})` : 'Iran',
            labelTr: city ? `İran (${city})` : 'İran',
            bpCountry: 'ایران'
          };
        }
        if (cc === 'TR') {
          return {
            countryCode: 'TR', region: 'TR', flag: '🇹🇷',
            city: city || '', lat, lon, source,
            lang: 'tr', currency: 'auto', eggsPerCarton: 180, plateMode: 'auto',
            labelFa: city ? `ترکیه (${city})` : 'ترکیه',
            labelEn: city ? `Turkey (${city})` : 'Turkey',
            labelTr: city ? `Türkiye (${city})` : 'Türkiye',
            bpCountry: 'Türkiye'
          };
        }
        if (cc === 'US') {
          return {
            countryCode: 'US', region: 'US', flag: '🇺🇸',
            city: city || '', lat, lon, source,
            lang: 'en', currency: 'auto', eggsPerCarton: 360, plateMode: 'auto',
            labelFa: city ? `آمریکا (${city})` : 'آمریکا',
            labelEn: city ? `United States (${city})` : 'United States',
            labelTr: city ? `ABD (${city})` : 'ABD',
            bpCountry: 'United States'
          };
        }
        return {
          countryCode: cc || 'GLOBAL', region: 'GLOBAL', flag: '🌐',
          city: city || '', lat, lon, source,
          lang: 'en', currency: 'auto', eggsPerCarton: 180, plateMode: 'auto',
          labelFa: city ? `بین‌المللی • Global (${city})` : 'بین‌المللی (Global)',
          labelEn: city ? `Global (${city})` : 'Global (Default)',
          labelTr: city ? `Global (${city})` : 'Global (Varsayılan)',
          bpCountry: 'Global'
        };
      },

      detectLocalDeviceProfile() {
        let tz = '';
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
        let langs = [];
        try {
          langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
            .map(x => String(x || '').toLowerCase());
        } catch (e) {}
        const primary = langs[0] || '';
        let cc = 'GLOBAL';
        if (tz === 'Asia/Tehran' || tz.includes('Iran') || primary.startsWith('fa')) cc = 'IR';
        else if (tz === 'Europe/Istanbul' || tz === 'Asia/Istanbul' || tz.includes('Turkey') || primary.startsWith('tr')) cc = 'TR';
        else if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Adak|Menominee|Indiana|Kentucky|North_Dakota)|^Pacific\/Honolulu/.test(tz) || primary === 'en-us') cc = 'US';
        return this.mapCountryProfile(cc, '', null, null, 'device');
      },

      computeIsDaylight(lat = null, lon = null) {
        const now = new Date();
        const hr = now.getHours() + now.getMinutes() / 60;
        let osDark = false;
        try { osDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) {}
        let sunrise = 6.25;
        let sunset = 18.5;
        if (typeof lat === 'number' && isFinite(lat)) {
          // تقریب نجومی طلوع و غروب بر اساس عرض جغرافیایی IP و روز سال
          const start = new Date(now.getFullYear(), 0, 0);
          const dayOfYear = Math.floor((now - start) / 86400000);
          const decl = 23.44 * Math.sin((2 * Math.PI / 365) * (dayOfYear - 81));
          const latRad = lat * Math.PI / 180;
          const declRad = decl * Math.PI / 180;
          const cosH = -Math.tan(latRad) * Math.tan(declRad);
          if (cosH >= -0.95 && cosH <= 0.95) {
            const halfDayHrs = (Math.acos(cosH) * 180 / Math.PI) / 15;
            sunrise = Math.max(4.5, 12 - halfDayHrs);
            sunset = Math.min(21.0, 12 + halfDayHrs);
          }
        }
        const inSolarDay = hr >= sunrise && hr < sunset;
        if (!inSolarDay) return false;
        if (osDark && (hr < sunrise + 0.75 || hr > sunset - 0.75)) return false;
        return true;
      },

      readCache() {
        try {
          const raw = localStorage.getItem(this.cacheKey);
          if (!raw) return null;
          const obj = JSON.parse(raw);
          if (!obj || !obj.countryCode) return null;
          return obj;
        } catch (e) { return null; }
      },

      writeCache(profile) {
        try {
          localStorage.setItem(this.cacheKey, JSON.stringify({ ...profile, cachedAt: Date.now() }));
        } catch (e) {}
      },

      async fetchIpGeo(force = false) {
        const cached = this.readCache();
        if (!force && cached && cached.source === 'ip' && (Date.now() - (cached.cachedAt || 0)) < this.ttlMs) {
          return this.mapCountryProfile(cached.countryCode, cached.city, cached.lat, cached.lon, 'ip-cache');
        }
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          return cached ? this.mapCountryProfile(cached.countryCode, cached.city, cached.lat, cached.lon, 'offline-cache') : this.detectLocalDeviceProfile();
        }
        const providers = [
          {
            url: 'https://ipwho.is/',
            parse: (d) => d && d.success !== false && d.country_code ? { cc: d.country_code, city: d.city || '', lat: Number(d.latitude), lon: Number(d.longitude) } : null
          },
          {
            url: 'https://ipapi.co/json/',
            parse: (d) => d && d.country_code ? { cc: d.country_code, city: d.city || '', lat: Number(d.latitude), lon: Number(d.longitude) } : null
          },
          {
            url: 'https://freeipapi.com/api/json',
            parse: (d) => d && d.countryCode ? { cc: d.countryCode, city: d.cityName || '', lat: Number(d.latitude), lon: Number(d.longitude) } : null
          }
        ];
        for (const p of providers) {
          try {
            const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = ctrl ? setTimeout(() => ctrl.abort(), 2200) : null;
            const res = await fetch(p.url, { signal: ctrl ? ctrl.signal : undefined, cache: 'no-store' });
            if (timer) clearTimeout(timer);
            if (!res.ok) continue;
            const data = await res.json();
            const parsed = p.parse(data);
            if (parsed && parsed.cc) {
              const prof = this.mapCountryProfile(parsed.cc, parsed.city, isFinite(parsed.lat) ? parsed.lat : null, isFinite(parsed.lon) ? parsed.lon : null, 'ip');
              this.writeCache(prof);
              return prof;
            }
          } catch (e) {}
        }
        return cached ? this.mapCountryProfile(cached.countryCode, cached.city, cached.lat, cached.lon, 'cache') : this.detectLocalDeviceProfile();
      },

      async applySmartAuto(opts = {}) {
        const force = Boolean(opts.force);
        const initialProf = this.readCache()
          ? this.mapCountryProfile(this.readCache().countryCode, this.readCache().city, this.readCache().lat, this.readCache().lon, 'cache')
          : this.detectLocalDeviceProfile();
        this.lastGeo = initialProf;

        if (opts.instantOnly) {
          this.applyProfileToState(initialProf, { save: false, silent: true });
          this.updateStatusUI();
          return initialProf;
        }

        const ipProf = await this.fetchIpGeo(force);
        this.lastGeo = ipProf;
        this.applyProfileToState(ipProf, { save: true, silent: !opts.notify });
        this.updateStatusUI();
        return ipProf;
      },

      applyProfileToState(prof, opts = {}) {
        if (!prof) return;
        const allowLocale = state.settings.autoGeoLocale !== false && !state.settings.langManual;
        const allowTheme = state.settings.autoGeoTheme !== false && !state.settings.themeManual;
        let changed = false;

        if (allowLocale) {
          if (state.settings.lang !== prof.lang) {
            applyLanguage(prof.lang, { auto: true, skipSave: !opts.save, silent: true });
            changed = true;
          }
          if (!state.settings.currency) state.settings.currency = 'auto';
          if (!state.settings.plateMode) state.settings.plateMode = 'auto';
          if (state.settings.eggsPerCarton !== prof.eggsPerCarton) {
            state.settings.eggsPerCarton = prof.eggsPerCarton;
            changed = true;
          }
          if (state.businessProfile && !state.businessProfile.country) {
            state.businessProfile.country = prof.bpCountry;
            if (opts.save) SafeDB.setKV('businessProfile', state.businessProfile);
          }
        }

        if (allowTheme) {
          const isDay = this.computeIsDaylight(prof.lat, prof.lon);
          const targetTheme = isDay ? 'blue' : 'dark-blue';
          if (state.settings.theme !== targetTheme) {
            applyTheme(targetTheme, { auto: true });
            changed = true;
          }
        }

        if (changed && opts.save) {
          SafeDB.setKV('settings', state.settings);
        }
        if (opts.silent === false) {
          const locName = t(prof.labelFa, prof.labelEn, prof.labelTr);
          const isDay = this.computeIsDaylight(prof.lat, prof.lon);
          const modeTxt = isDay ? t('تم روز (روشن)', 'Day Light Theme', 'Gündüz Açık Tema') : t('تم شب (تیره)', 'Night Dark Theme', 'Gece Koyu Tema');
          showToast(`${prof.flag} ${locName} • ${modeTxt}`);
        }
      },

      updateStatusUI() {
        const prof = this.lastGeo || this.detectLocalDeviceProfile();
        const isDay = this.computeIsDaylight(prof.lat, prof.lon);
        const locEl = document.getElementById('geo-smart-location-lbl');
        const dnEl = document.getElementById('geo-smart-daynight-lbl');
        const pillEl = document.getElementById('geo-smart-status-pill');
        const chkEl = document.getElementById('set-auto-geo-smart');
        const hintEl = document.getElementById('lang-modal-geo-hint');
        const autoOpt = document.getElementById('lang-opt-auto');

        const locStr = `${prof.flag} ${t(prof.labelFa, prof.labelEn, prof.labelTr)}`;
        if (locEl) locEl.textContent = `${t('موقعیت شناسایی‌شده:', 'Detected Region:', 'Algılanan Bölge:')} ${locStr}`;
        if (dnEl) dnEl.textContent = isDay
          ? t('☀️ روز (تم روشن)', '☀️ Day (Light)', '☀️ Gündüz (Açık)')
          : t('🌙 شب (تم تیره)', '🌙 Night (Dark)', '🌙 Gece (Koyu)');

        const isAutoActive = (state.settings.autoGeoLocale !== false && state.settings.autoGeoTheme !== false)
          && (!state.settings.langManual || !state.settings.themeManual);
        if (pillEl) {
          pillEl.textContent = isAutoActive
            ? t('خودکار فعال', 'Auto Active', 'Otomatik Aktif')
            : t('انتخاب دستی کاربر', 'Manual Override', 'Manuel Seçim');
          pillEl.className = 'badge ' + (isAutoActive ? 'badge-ok' : 'badge-warn');
        }
        if (chkEl) chkEl.checked = (state.settings.autoGeoLocale !== false && state.settings.autoGeoTheme !== false);
        if (hintEl) hintEl.textContent = locStr;
        if (autoOpt) autoOpt.classList.toggle('active', !state.settings.langManual && state.settings.autoGeoLocale !== false);
      }
    };

    function toggleAutoGeoSmart(enabled) {
      const on = Boolean(enabled);
      state.settings.autoGeoLocale = on;
      state.settings.autoGeoTheme = on;
      try {
        localStorage.setItem('coopstock_auto_geo_locale', on ? '1' : '0');
        localStorage.setItem('coopstock_auto_geo_theme', on ? '1' : '0');
      } catch (e) {}
      if (on) {
        state.settings.langManual = false;
        state.settings.themeManual = false;
        try {
          localStorage.removeItem('coopstock_lang_manual');
          localStorage.removeItem('coopstock_theme_manual');
        } catch (e) {}
        CoopGeoSmart.applySmartAuto({ force: false, notify: true });
      } else {
        SafeDB.setKV('settings', state.settings);
        CoopGeoSmart.updateStatusUI();
        showToast(t('تشخیص خودکار موقعیت و تم غیرفعال شد', 'Auto Geo & Day/Night theme disabled', 'Otomatik konum ve tema devre dışı bırakıldı'));
      }
    }

    function resetToAutoGeoSmart(notify = true) {
      state.settings.autoGeoLocale = true;
      state.settings.autoGeoTheme = true;
      state.settings.langManual = false;
      state.settings.themeManual = false;
      try {
        localStorage.setItem('coopstock_auto_geo_locale', '1');
        localStorage.setItem('coopstock_auto_geo_theme', '1');
        localStorage.removeItem('coopstock_lang_manual');
        localStorage.removeItem('coopstock_theme_manual');
      } catch (e) {}
      CoopGeoSmart.applySmartAuto({ force: true, notify });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && state.settings.autoGeoTheme !== false && !state.settings.themeManual) {
        try { CoopGeoSmart.applySmartAuto({ instantOnly: true, silent: true }); } catch (e) {}
      }
    });


    /* =========================================================================
       تور راهنمای تعاملی ۶۰ ثانیه‌ای در حالت دمو (?demo=1)
       ========================================================================= */
    let _demoTourTimer = null;
    let _demoTourStep = 1;
    let _demoTourLeftSec = 60;

    function closeDemoTour60s(markDismissed = true) {
      if (_demoTourTimer) { clearInterval(_demoTourTimer); _demoTourTimer = null; }
      const el = document.getElementById('coop-demo-tour-card');
      if (el) el.remove();
      if (markDismissed) {
        try { sessionStorage.setItem('coopstock_demo_tour_done', '1'); } catch (e) {}
      }
    }

    function runDemoTourStepAction(step) {
      if (step === 1) {
        if (typeof openFifoModal === 'function') openFifoModal();
        _demoTourStep = 2;
        renderDemoTour60sCard();
      } else if (step === 2) {
        try { const fm = document.getElementById('fifo-modal'); if (fm) fm.classList.add('hidden'); } catch (e) {}
        if (typeof goQuickEntry === 'function') goQuickEntry('out');
        setTimeout(() => {
          const bEl = document.getElementById('f-buyer');
          const qEl = document.getElementById('f-qty');
          if (bEl && !bEl.value) bEl.value = t('پخش نمونه آفتاب', 'Sample Sun Distribution', 'Örnek Güneş Dağıtım');
          if (qEl && !qEl.value) { qEl.value = toFaDigits('25'); qEl.dispatchEvent(new Event('input', { bubbles: true })); }
        }, 120);
        _demoTourStep = 3;
        renderDemoTour60sCard();
      } else if (step === 3) {
        const targetRec = (state.records || []).find(r => r && (r.op === 'out' || r.op === 'in')) || (state.records || [])[0];
        if (targetRec && typeof openReceiptModal === 'function') {
          openReceiptModal(targetRec.id);
        }
        closeDemoTour60s(true);
        showToast(t('🎉 تور ۶۰ ثانیه‌ای تکمیل شد! حالا می‌توانید آزادانه تمام بخش‌ها را تست کنید.', '🎉 60s Tour completed! Explore freely.', '🎉 60sn Tur tamamlandı!'));
      }
    }

    function renderDemoTour60sCard() {
      let card = document.getElementById('coop-demo-tour-card');
      if (!card) {
        card = document.createElement('div');
        card.id = 'coop-demo-tour-card';
        card.className = 'demo-tour-card no-print';
        document.body.appendChild(card);
      }
      const steps = [
        {
          n: 1,
          title: t('مرحله ۱ از ۳: کنترل موجودی و صف FIFO', 'Step 1 of 3: Live Stock & FIFO Queue', 'Adım 1/3: Canlı Stok ve FIFO Sırası'),
          desc: t('مشاهده موجودی لحظه‌ای انبار و قدیمی‌ترین بارهایی که باید زودتر خارج شوند.', 'Inspect live stock levels and oldest batches prioritized for outbound dispatch.', 'Anlık depo stoğunu ve önce çıkması gereken en eski partileri görün.'),
          btn: t('📦 مشاهده صف FIFO', '📦 Inspect FIFO Queue', '📦 FIFO Sırasını Gör')
        },
        {
          n: 2,
          title: t('مرحله ۲ از ۳: ثبت حواله خروج سریع', 'Step 2 of 3: Log Sample Outbound Dispatch', 'Adım 2/3: Hızlı Çıkış İrsaliyesi Kaydı'),
          desc: t('ثبت حواله خروج بار با کسر خودکار از قدیمی‌ترین پارت FIFO و محاسبه وزن و کرایه.', 'Log an outbound dispatch with automatic FIFO deduction, weight & freight calc.', 'Otomatik FIFO düşümü, ağırlık ve navlun hesabıyla çıkış kaydı oluşturun.'),
          btn: t('🚚 باز کردن فرم خروج', '🚚 Open Outbound Form', '🚚 Çıkış Formunu Aç')
        },
        {
          n: 3,
          title: t('مرحله ۳ از ۳: رسید رسمی امضادار + QR', 'Step 3 of 3: Signed Receipt + QR Code', 'Adım 3/3: İmzalı Resmi Makbuz + QR'),
          desc: t('تولید خروجی Ultra-HD 3x با امضای دیجیتال انباردار و راننده و نشان QR اشتراک‌گذاری.', 'Generate a 3x Ultra-HD delivery receipt with touch signatures & QR verification.', 'Dokunmatik imzalı ve QR kodlu 3x Ultra-HD teslimat makbuzu oluşturun.'),
          btn: t('🧾 مشاهده رسید امضادار', '🧾 View Signed Receipt', '🧾 İmzalı Makbuzu Gör')
        }
      ];
      const cur = steps[_demoTourStep - 1] || steps[0];
      const pct = Math.max(0, Math.min(100, Math.round((_demoTourLeftSec / 60) * 100)));
      card.innerHTML = `
        <div class="demo-tour-head">
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="demo-tour-badge">🎯 ${t('تور ۶۰ ثانیه‌ای دمو', '60s Guided Demo', '60sn Demo Turu')}</span>
            <span class="mono" style="font-size:0.72rem;color:var(--accent);font-weight:800;">${fmtNum(_demoTourLeftSec)}s</span>
          </div>
          <button type="button" class="btn btn-xs btn-secondary" style="padding:2px 8px;min-height:24px;" onclick="closeDemoTour60s(true)">✕</button>
        </div>
        <div class="demo-tour-progress"><div class="demo-tour-progress-fill" style="width:${pct}%;"></div></div>
        <div class="demo-tour-steps">
          ${steps.map(st => `<span class="demo-step-pill ${st.n === _demoTourStep ? 'active' : (st.n < _demoTourStep ? 'done' : '')}">${fmtNum(st.n)}</span>`).join('')}
        </div>
        <div class="demo-tour-title">${cur.title}</div>
        <div class="demo-tour-desc">${cur.desc}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px;">
          ${_demoTourStep > 1 ? `<button type="button" class="btn btn-xs btn-secondary" onclick="_demoTourStep=${_demoTourStep - 1};renderDemoTour60sCard();">${t('قبلی', 'Back', 'Geri')}</button>` : '<span></span>'}
          <button type="button" class="btn btn-xs btn-primary" onclick="runDemoTourStepAction(${cur.n})">${cur.btn}</button>
        </div>
      `;
    }

    function startDemoTour60s(forceRestart = false) {
      if (!forceRestart) {
        try { if (sessionStorage.getItem('coopstock_demo_tour_done') === '1') return; } catch (e) {}
      }
      _demoTourStep = 1;
      _demoTourLeftSec = 60;
      renderDemoTour60sCard();
      if (_demoTourTimer) clearInterval(_demoTourTimer);
      _demoTourTimer = setInterval(() => {
        _demoTourLeftSec--;
        if (_demoTourLeftSec <= 0) {
          closeDemoTour60s(true);
          return;
        }
        const fill = document.querySelector('#coop-demo-tour-card .demo-tour-progress-fill');
        const secEl = document.querySelector('#coop-demo-tour-card .demo-tour-head .mono');
        if (fill) fill.style.width = `${Math.max(0, Math.round((_demoTourLeftSec / 60) * 100))}%`;
        if (secEl) secEl.textContent = `${fmtNum(_demoTourLeftSec)}s`;
      }, 1000);
    }

    async function bootApp() {
      let nextStage = 'app';
      try {
        try {
          const savedLang = localStorage.getItem('coopstock_lang');
          if (savedLang === 'en' || savedLang === 'fa' || savedLang === 'tr') state.settings.lang = savedLang;
        } catch (e) {}

        // بارگذاری کامل داده‌ها از SafeDB در پس‌زمینه اینترو (بدون نمایش ناقص یا فلش زبان)
        const [s, bp, whs, actWh, recs, pays, drvs, wrks, buys, brecs, mds, chqs, fCosts, trsh, ph, fx, tpls, cnts, colds, auds, savedCloud] = await Promise.all([
          SafeDB.getKV('settings', null),
          SafeDB.getKV('businessProfile', null),
          SafeDB.getKV('warehouses', null),
          SafeDB.getKV('activeWarehouseId', 'wh_default'),
          SafeDB.getKV('records', []),
          SafeDB.getKV('payments', []),
          SafeDB.getKV('drivers', []),
          SafeDB.getKV('workers', []),
          SafeDB.getKV('buyers', []),
          SafeDB.getKV('buyerReceipts', []),
          SafeDB.getKV('manualDebts', []),
          SafeDB.getKV('cheques', []),
          SafeDB.getKV('fixedCosts', []),
          SafeDB.getKV('trash', []),
          SafeDB.getKV('photos', {}),
          SafeDB.getKV('fxRates', null),
          SafeDB.getKV('templates', []),
          SafeDB.getKV('containers', []),
          SafeDB.getKV('coldLogs', []),
          SafeDB.getKV('auditLogs', []),
          SafeDB.getKV('cloudSession', null)
        ]);

        if (s) state.settings = { ...DEFAULT_SETTINGS, ...s, rates: { ...DEFAULT_SETTINGS.rates, ...(s.rates || {}) } };
        try {
          if (localStorage.getItem('coopstock_lang_manual') === '1') state.settings.langManual = true;
          if (localStorage.getItem('coopstock_theme_manual') === '1') state.settings.themeManual = true;
        } catch (e) {}
        await CoopGeoSmart.applySmartAuto({ instantOnly: true });
        applyLanguage(state.settings.lang || 'en', { auto: !state.settings.langManual, skipSave: true, skipRerender: true, silent: true });

        updateHeaderDateDisplay();
        const fDate = document.getElementById('f-date');
        if (fDate) fDate.value = formatDateForUI(getShamsiDateEn(0));
        const fTime = document.getElementById('f-time');
        if (fTime) fTime.value = toFaDigits(getNowTimeEn());
        selectWasteOption('reason', WASTE_REASONS[0]);
        selectWasteOption('resp', WASTE_RESPONSIBILITIES[0]);

        renderFormChoiceGrids();
        syncFormPaidBtns();
        setOpType('in');
        initAutocomplete();

        if (bp && typeof bp === 'object') state.businessProfile = { ...DEFAULT_BUSINESS_PROFILE, ...bp };
        if (Array.isArray(whs) && whs.length) state.warehouses = whs;
        state.activeWarehouseId = (actWh === 'all' || state.warehouses.some(w => w.id === actWh)) ? actWh : getDefaultWhId();
        state.records = Array.isArray(recs) ? recs : [];
        state.payments = Array.isArray(pays) ? pays : [];
        state.drivers = Array.isArray(drvs) ? drvs : [];
        state.workers = Array.isArray(wrks) ? wrks : [];
        if (migrateLegacyWorkerData()) {
          SafeDB.setKV('records', state.records);
          SafeDB.setKV('manualDebts', state.manualDebts);
          SafeDB.setKV('payments', state.payments);
        }
        renderEntryWorkerPicker();
        state.buyers = Array.isArray(buys) ? buys : [];
        state.buyerReceipts = Array.isArray(brecs) ? brecs : [];
        state.trash = Array.isArray(trsh) ? trsh : [];
        state.templates = Array.isArray(tpls) ? tpls : [];
        state.containers = Array.isArray(cnts) ? cnts : [];
        state.coldLogs = Array.isArray(colds) ? colds : [];
        state.auditLogs = Array.isArray(auds) ? auds : [];
        pruneOldTrash();
        if (typeof initInlineCalcInputs === 'function') initInlineCalcInputs();
        if (typeof renderQuickTemplates === 'function') renderQuickTemplates();
        syncTrashBadge();
        syncPlateModeUI();
        applyRolePermissions();
        renderOnboardingCard();
        state.manualDebts = Array.isArray(mds) ? mds : [];
        state.cheques = Array.isArray(chqs) ? chqs : [];
        state.fixedCosts = Array.isArray(fCosts) ? fCosts : [];
        state.photos = (ph && typeof ph === 'object') ? ph : {};
        if (fx && typeof fx === 'object') state.fxRates = { usd: 0, eur: 0, try: 0, btc: 0, eth: 0, xrp: 0, updatedAt: 0, source: '', ...fx };
        renderFxStrip();
        if (!state.fxRates.updatedAt || (Date.now() - state.fxRates.updatedAt) > 300000 || !state.fxRates.usd) {
          setTimeout(() => fetchFxRates(false), 300);
        }

        applyTheme(state.settings.theme);
        buildAutocompleteIndex();
        selectFormVehicleCat(state.form.vehicleCat, true);
        renderWarehouseSwitcherBar();
        renderAppFeatures();
        renderUserGuide();
        renderDashboard();
        let isGuestDemo = false;
        let openSignupTab = false;
        try {
          const sp = new URLSearchParams(window.location.search);
          isGuestDemo = sp.get('demo') === '1';
          openSignupTab = sp.get('signup') === '1';
          if (isGuestDemo && state.records.length === 0) {
            await loadDemoData();
          }
        } catch (e) {}

        if (savedCloud && savedCloud.session) {
          state.cloud.session = savedCloud.session;
          state.cloud.profile = savedCloud.profile || null;
        }
        const cloudCfg = getCloudCfg();
        configureAuthGateUI();
        renderCloudAccountUI();
        if (openSignupTab && typeof switchAuthGateTab === 'function') {
          try { switchAuthGateTab('signup'); } catch (e) {}
        }

        const hasApprovedCache = Boolean(
          state.cloud.session &&
          state.cloud.profile &&
          isCloudProfileApproved(state.cloud.profile, state.cloud.session.email, cloudCfg)
        );

        if (isGuestDemo && !hasApprovedCache) {
          state.settings.plan = 'pro';
          nextStage = 'app';
          if (!Array.isArray(state.records) || state.records.length === 0) {
            await loadDemoData();
          }
          if (!document.getElementById('guest-demo-bar')) {
            const bar = document.createElement('div');
            bar.id = 'guest-demo-bar';
            bar.className = 'no-print';
            bar.style.cssText = 'position:fixed;bottom:74px;left:12px;right:12px;z-index:9200;max-width:740px;margin:0 auto;padding:9px 12px;border-radius:16px;background:rgba(15,23,42,0.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1.5px solid var(--accent);color:#f1f5f9;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;box-shadow:0 12px 32px rgba(0,0,0,0.45);font-size:0.75rem;';
            bar.innerHTML = `
              <span>🚀 <strong>${t('حالت دمو مهمان (Pro)', 'Guest Demo Mode (Pro)', 'Misafir Demo Modu (Pro)')}</strong></span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-xs btn-secondary" onclick="startDemoTour60s(true)">${t('🎯 راهنمای ۶۰ ثانیه‌ای', '🎯 60s Tour', '🎯 60sn Tur')}</button>
                <a href="./landing.html" class="btn btn-xs btn-secondary" style="text-decoration:none;">${t('🌐 صفحه معرفی', '🌐 Website', '🌐 Tanıtım')}</a>
                <a href="./landing.html?buy=pro" class="btn btn-xs btn-in" style="text-decoration:none;">${t('💎 خرید Pro', '💎 Buy Pro', '💎 Pro Satın Al')}</a>
                <a href="./index.html?app=1" class="btn btn-xs btn-primary" style="text-decoration:none;">${t('🔐 ورود / ثبت‌نام', '🔐 Sign In', '🔐 Giriş Yap')}</a>
              </div>`;
            document.body.appendChild(bar);
          }
          setTimeout(() => startDemoTour60s(false), 750);
        } else if (cloudCfg.enabled) {
          const hasApprovedCache = Boolean(
            state.cloud.session &&
            state.cloud.profile &&
            isCloudProfileApproved(state.cloud.profile, state.cloud.session.email, cloudCfg)
          );
          if (!hasApprovedCache) {
            nextStage = 'auth';
          } else {
            nextStage = 'app';
            fetchOrCreateCloudProfile(state.cloud.session).then(async (freshProf) => {
              state.cloud.profile = freshProf;
              const stillOk = isCloudProfileApproved(freshProf, state.cloud.session?.email, cloudCfg);
              if (!stillOk) {
                await lockAppNow();
                showAuthGateAlert('دسترسی حساب شما توسط مدیر غیرفعال شده است.', 'err');
              } else {
                const devOk = await verifyCloudDeviceLicense(state.cloud.session);
                if (devOk && devOk.allowed === false) {
                  await lockAppNow();
                  showAuthGateAlert('سقف مجاز دستگاه‌های فعال برای این حساب تکمیل شده است.', 'err');
                  return;
                }
                syncCloudPlanToLocal(freshProf);
                await SafeDB.setKV('cloudSession', { session: state.cloud.session, profile: freshProf });
                renderCloudAccountUI();
                if (isCloudAdmin()) refreshAllSuperAdminData(false);
              }
            }).catch(() => {});
          }
        } else if (state.settings.authEnabled) {
          nextStage = 'auth';
        } else {
          nextStage = 'app';
        }

        // ترجمه هم‌زمان (Synchronous) کل صفحه قبل از نمایش درگاه ورود یا بدنه برنامه
        if (typeof CoopI18n !== 'undefined') {
          CoopI18n.initObserver();
          CoopI18n.applyAll();
        }
      } catch (err) {
        console.error('bootApp error:', err);
        if (typeof CoopI18n !== 'undefined') {
          try { CoopI18n.applyAll(); } catch (e) {}
        }
      } finally {
        if (typeof syncAppVersionDOM === 'function') syncAppVersionDOM();
        if (typeof trackAppVisit === 'function') setTimeout(() => trackAppVisit(false), 1200);
        if (typeof window.completeBootStage === 'function') {
          window.completeBootStage(nextStage);
        } else if (typeof window.setAppStage === 'function') {
          window.setAppStage(nextStage);
        }
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootApp);
    } else {
      bootApp();
    }

    (function hookSuperAdminLangSync() {
      const origSetLang = window.setAppLang;
      if (typeof origSetLang === 'function') {
        window.setAppLang = function() {
          const r = origSetLang.apply(this, arguments);
          try { if (typeof syncSuperAdminNavLabels === 'function') syncSuperAdminNavLabels(); } catch (e) {}
          try { if (typeof renderSuperAdminDashboard === 'function' && isCloudAdmin()) renderSuperAdminDashboard(); } catch (e) {}
          try { document.querySelectorAll('select').forEach(s => { if (typeof syncCustomSelectTrigger === 'function') syncCustomSelectTrigger(s); }); } catch (e) {}
          return r;
        };
      }
    })();
