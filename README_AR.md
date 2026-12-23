# حزمة صوت HSK3 — Xiaoxiao Neural

هذه الحزمة تضيف مسارين للصوت إلى موقع HSK3:

1. **MP3 مسجلة مسبقًا:** يولّد السكربت ملفات MP3 من قائمة CSV (كلمات، جمل، دروس، قواعد).
2. **نطق ديناميكي:** يرسل الموقع النص إلى خادم Node.js، والخادم يتصل بـ Azure Speech ويعيد الصوت. مفتاح Azure يبقى على الخادم ولا يوضع في GitHub أو HTML.

الصوت الافتراضي: `zh-CN-XiaoxiaoNeural` (الصينية المندرينية المبسطة).

## محتويات الحزمة

- `public/audio/` — مكان حفظ ملفات MP3 المولّدة.
- `public/xiaoxiao-audio.js` — مشغل MP3 والتحكم بالسرعة والنطق الديناميكي.
- `scripts/generate-mp3.mjs` — توليد MP3 من CSV عبر Azure Speech REST.
- `scripts/audio-list.csv` — نموذج الكلمات والجمل التي تريدين تسجيلها مسبقًا.
- `server/server.mjs` — خادم صغير للنطق الديناميكي.
- `.env.example` — أسماء إعدادات Azure المطلوبة.

## 1) إعداد Azure

أنشئي مورد Speech في Azure AI services، ثم انسخي المفتاح والمنطقة إلى ملف `.env` داخل مجلد `server`:

```env
AZURE_SPEECH_KEY=ضعي_المفتاح_هنا
AZURE_SPEECH_REGION=ضعي_المنطقة_هنا
PORT=8787
```

لا ترفعي ملف `.env` إلى GitHub. ملف `.gitignore` يستثنيه.

## 2) توليد ملفات MP3 مسبقًا

يتطلب Node.js 18 أو أحدث. من مجلد الحزمة:

```bash
npm install
npm run generate
```

سيقرأ السكربت `scripts/audio-list.csv` وينشئ ملفات MP3 في `public/audio/`. أضيفي صفوفًا جديدة إلى CSV لتوسيع الكلمات والدروس. استخدمي معرّفات فريدة في عمود `id`.

## 3) تشغيل النطق الديناميكي

```bash
npm run server
```

الخادم يعمل افتراضيًا على `http://localhost:8787`. للنشر الفعلي، انشري مجلد `server` على خدمة تدعم Node.js ومتغيرات البيئة (مثل Azure App Service أو Render). لا يمكن لـ GitHub Pages وحده تشغيل خادم Node.js.

## 4) ربطه بصفحة الموقع

أضيفي قبل `</body>`:

```html
<script src="./xiaoxiao-audio.js"></script>
```

ثم استخدمي:

```html
<button onclick="HSK3Audio.playFile('ni-hao')">استمع</button>
<button onclick="HSK3Audio.speak('你好，欢迎学习汉语。')">انطق النص</button>
<input id="speechSpeed" type="range" min="0.6" max="1.3" step="0.05" value="1">
```

وغيّري عنوان الخادم في `xiaoxiao-audio.js` إلى عنوان الخادم المنشور لديك.

## ملاحظة مهمة

الحزمة تحتوي على كود التوليد والربط، وليست تسجيلات MP3 جاهزة؛ إنشاء الصوت الفعلي يحتاج بيانات اعتماد Azure Speech. كما أن النطق الديناميكي يحتاج خادمًا منشورًا، بينما ملفات MP3 بعد توليدها يمكن استضافتها على GitHub Pages.
