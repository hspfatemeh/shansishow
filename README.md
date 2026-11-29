# شانسی‌شو | ShansiShow

اپلیکیشن گردونه شانس فارسی با جمله‌های طنز؛ ساخته‌شده با React، TypeScript، Vite و Capacitor.

## امکانات
- افزودن، ویرایش و حذف گزینه‌ها (حداکثر ۱۲ گزینه)
- گردونه متحرک با انتخاب تصادفی برابر
- جملات طنز وابسته به گزینه انتخاب‌شده
- ذخیره خودکار گزینه‌ها روی دستگاه
- اشتراک‌گذاری نتیجه از طریق قابلیت Share سیستم‌عامل
- صدای ساده چرخش و نتیجه
- رابط فارسی و راست‌چین، مناسب موبایل

## اجرای محلی روی ویندوز

نیازمندی‌ها: Node.js نسخه LTS و Android Studio (برای ساخت APK).

```powershell
# داخل پوشه پروژه
npm install
npm run dev
```

آدرس محلی Vite را در مرورگر باز کن.

## ساخت APK اندروید

ابتدا Android Studio و Android SDK را نصب کن. سپس:

```powershell
npm install
npx cap add android
npm run android:sync
npm run android:open
```

در Android Studio صبر کن Gradle Sync تمام شود، سپس از مسیر زیر APK بساز:

`Build > Build Bundle(s) / APK(s) > Build APK(s)`

فایل APK معمولاً در این مسیر ساخته می‌شود:

`android/app/build/outputs/apk/debug/app-debug.apk`

## ساختار
- `src/App.tsx`: منطق گردونه و رابط
- `src/style.css`: طراحی واکنش‌گرا
- `capacitor.config.ts`: تنظیمات اپ اندروید

## نکته
فونت Vazirmatn در نسخه وب از Google Fonts بارگیری می‌شود. برای استفاده کاملاً آفلاین، فونت را دانلود و در `public/fonts` قرار بده و CSS را به فونت محلی تغییر بده.
