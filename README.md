# Ultimate UI Engineering Hub

> أقوى مستودع مهارات محلي لهندسة واجهات المستخدم: ست مهارات متخصصة تعمل ضمن **بروتوكول إلزامي من
> أربع مراحل** بترتيب مرقّم، بعقود صلاحيات واضحة تمنع التعارض والتكرار وتضمن التناغم والتكامل.

A conflict-free, six-stage agent skill pipeline for production UI work:

```
01 Architect System → 02 Visual Taste → 03 Component Factory → 04 Perf Engineering → 05 Strict Auditor → 06 Live Browser QA
        └────────────── DESIGN.md before code ──────────────┘   └──── build ────┘   └─ Impeccable ─┘   └─ Playwright ─┘
```

## المحتويات

| المجلد | المهارة الأصلية | المصدر الرسمي | الدور |
|---|---|---|---|
| `skills/01-architect-system/` | `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | ذكاء التصميم: الأنماط، الألوان، الخطوط، قواعد UX، إرشادات التقنيات |
| `skills/02-visual-taste/` | `design-taste-frontend` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | الذوق البصري: الاتجاه الفني، التكوين، الطباعة، مقاومة "slop" |
| `skills/03-component-factory/` | `shadcn` | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | مصنع المكونات: shadcn/ui، السجلات، الـ presets، الرموز الدلالية |
| `skills/04-perf-engineering/` | `frontend-ui-engineering` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | هندسة الإنتاج: المعمارية، الحالات، الوصولية، الأداء، الاستجابة |
| `skills/05-strict-auditor/` | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | التدقيق الصارم: كشف وإزالة العيوب البصرية وتجربة الاستخدام |
| `skills/06-live-browser-qa/` | `playwright` (فحص حي) | [microsoft/playwright](https://github.com/microsoft/playwright) | الفحص الحي: لقطات شاشة، أخطاء Console، التراكب، التجاوب |

الملفات الأصلية منسوخة كاملةً دون تعديل (السكربتات، البيانات، المراجع، الأصول). الالتزامات
والإصدارات والتراخيص موثقة في [`ATTRIBUTION.md`](ATTRIBUTION.md) ومجلد `licenses/`.

### المهارات المساندة (اختيارية — ليست من مراحل الـ Hub)

هذه المهارات تكمّل الـ Hub ولا تنافسه، وتُثبَّت نسخة واحدة منها لكل وكيل في مسار المهارات العادي:

| المهارة | متى تُستعمل | حدود سلطتها |
|---|---|---|
| `frontend-design` (Anthropic) | مرجع مبادئ التصميم وقائمة مقاومة القوالب أثناء المرحلة 1 خطوة 2 | المرحلة `02` (`design-taste-frontend`) تملك الاتجاه الفني النهائي، و`DESIGN.md` يحسم أي تعارض |
| `webapp-testing` (Anthropic) | مساعد اختياري لتصحيح تدفقات وظيفية أثناء المرحلة 4 | المرحلة `06` (`live-browser-qa`) هي بوابة القبول النهائية الوحيدة |

`ui-ux-pro-max` ليست مهارة مساندة: هي المرحلة `01` داخل الـ Hub فقط، ولا تُثبَّت نسخة مستقلة
منها في جذر مهارات الوكيل حتى لا تتكرر السلطة.

## البروتوكول الإلزامي (`SKILL.md`)

1. **المرحلة 1 — التصميم:** شغّل `01` ثم `02` لتوليد `DESIGN.md` في جذر مشروعك (الألوان، الخطوط،
   الهوية البصرية، المسافات، الحركة، قرارات RTL) **قبل كتابة أي كود**.
2. **المرحلة 2 — البناء:** اكتب الكود بالاعتماد الصارم على معايير `03` (shadcn/ui) و`04`
   (هندسة الواجهة والأداء والوصولية) مع الالتزام برموز `DESIGN.md`.
3. **المرحلة 3 — التدقيق الصارم:** شغّل `05` (Impeccable) على الكود والـ URL لإزالة أي تشوهات
   بصرية أو عيوب UX/وصولية/أداء، مع إعادة الفحص بعد الإصلاح.
4. **المرحلة 4 — الاختبار الحي:** شغّل الخادم المحلي وافتح الصفحة عبر `06` (Playwright) على
   مقاس الكمبيوتر (1440×900) والجوال (390×844)، وتأكد من خلوها من أخطاء التراكب أو أخطاء
   الـ Console أو التمرير الأفقي، وشاهد اللقطتين قبل التسليم.

**بوابة التسليم:** لا يُسلَّم أي عمل واجهة قبل نجاح المراحل الأربع، ولا يبدأ أي كود UI قبل وجود
`DESIGN.md`.

## آليات التناغم والتكامل (منع التعارض والتكرار)

- **نقطة دخول واحدة:** مهارة `ultimate-ui-engineering-hub` هي المنسّق؛ لا تُشغّل مهارات التصميم
  المتشابهة كسلطات متنافسة.
- **مصدر حقيقة واحد:** بعد توليد `DESIGN.md` يصبح المرجع الوحيد للألوان والخطوط والمسافات؛ أي
  اقتراح من `01` أو `02` غير مدوّن فيه غير ملزم.
- **سلطة حصرية لكل مرحلة:** `01` أبحاث وبيانات فقط، `02` ذوق واتجاه فني، `03` هو المرجع الوحيد
  لمكونات shadcn، `04` مرجع المعمارية والأداء والوصولية، `05` تدقيق وإصلاح دون إعادة تصميم،
  `06` تحقق فقط دون تأليف تصميم.
- **ترتيب الأولوية عند التعارض:** (1) طلب المستخدم الصريح → (2) `DESIGN.md` + بوابات الوصولية
  والأداء → (3) المهارة المالكة للمرحلة الحالية → (4) المهارات المساندة. يُسجَّل كل قرار في
  `DESIGN.md`.
- **نسخة قانونية واحدة لكل مهارة داخل كل وكيل:** التثبيت المحلي ينسخ الـ Hub مرة واحدة لكل وكيل،
  وينقل أي نسخ قديمة متعارضة (مثل `ui-ux-pro-max` المستقلة السابقة في OpenCode) إلى مجلد نسخ
  احتياطية خارج مسارات الفحص. سكربت `scripts/verify-hub.sh` يفشل إذا اكتشف أي تكرار.
- **المهارات المساندة subordinate:** `frontend-design` تغذي المرحلة 1 خطوة 2 كمصدر مبادئ إضافي
  فقط، و`webapp-testing` يساعد في تصحيح تدفق وظيفي داخل المرحلة 4 فقط؛ لا يملك أي منهما إعلان
  اكتمال مرحلة، أو تجاوز `DESIGN.md`، أو إصدار حكم قبول موازٍ.
- **تحميل تدريجي:** تُقرأ مهارة المرحلة الحالية فقط عند الحاجة، لا تُحمَّل الستة دفعة واحدة.

## التثبيت المحلي والتفعيل

```sh
bash scripts/install-local.sh
```

يقوم السكربت بما يلي:

- ينسخ الـ Hub إلى `~/.agents/skills/ultimate-ui-engineering-hub/` (يكتشفه OpenCode).
- ينسخ الـ Hub إلى `~/.hermes/skills/software-development/ultimate-ui-engineering-hub/`
  (يكتشفه Hermes).
- **لا** يكرر النسخة في `~/.config/opencode/skills/` لأن OpenCode يفحص المسارين معاً
  (`~/.agents/skills` و`~/.config/opencode/skills`)؛ النسخ في الاثنين يعني تسجيل المهارات مرتين.
- ينقل النسخ القديمة المتعارضة إلى
  `~/.local/state/ultimate-ui-hub/backups/<timestamp>/`.
- يضيف قاعدة توجيه تلقائية إلى `~/.config/opencode/AGENTS.md` و`~/.hermes/SOUL.md`
  (بعلامات قابلة للتحديث دون تكرار) لتحميل الـ Hub في أي مهمة UI.
- يثبّت `playwright` + Chromium في `~/.local/share/ultimate-ui-hub/` إن لم يكونا موجودين.

للتحقق من السلامة وعدم التكرار:

```sh
bash scripts/verify-hub.sh
```

## الاستخدام السريع

بعد التثبيت، أي طلب مثل «ابنِ صفحة هبوط»، «صمّم لوحة تحكم»، «أعد تصميم هذه الواجهة»، «دقّق
الواجهة»، أو «اختبرها على الجوال» يستدعي `ultimate-ui-engineering-hub` تلقائياً. ويمكن استدعاؤه
صراحةً عبر ذكر اسمه أو عبر:

```sh
HUB="$HOME/.agents/skills/ultimate-ui-engineering-hub"

# المرحلة 1
python3 "$HUB/skills/01-architect-system/scripts/search.py" "saas dashboard analytics" \
  --design-system --persist --tokens dtcg -p "My App" --output-dir "$PWD"

# المرحلة 3
sh "$HUB/skills/05-strict-auditor/scripts/impeccable" context --target "$PWD"
sh "$HUB/skills/05-strict-auditor/scripts/impeccable" detect "http://localhost:3000" --json

# المرحلة 4
node "$HUB/skills/06-live-browser-qa/scripts/live-qa.mjs" "http://localhost:3000" --out "$PWD/.ui-qa"
```

مخرجات الفحص الحي: `.ui-qa/desktop-1440x900.png` و`.ui-qa/mobile-390x844.png` و`.ui-qa/report.json`.
رمز الخروج `0` يعني نجاح كل البوابات؛ `1` يعني وجود عيوب يجب إصلاحها؛ `2` خطأ في المشغّل.

## بنية المستودع

```
ultimate-ui-agent-skills/
├── SKILL.md                     # الدستور الرئيسي والبروتوكول الإلزامي وعقد التناغم
├── README.md
├── ATTRIBUTION.md               # المصادر، الـ commits المثبتة، التراخيص
├── LICENSE                      # MIT لملفات الـ Hub الأصلية
├── package.json                 # Playwright devDependency + scripts
├── licenses/                    # نصوص تراخيص المهارات الأصلية
├── scripts/
│   ├── install-local.sh         # تثبيت/تفعيل محلي مع منع التكرار
│   └── verify-hub.sh            # تحقق من البنية والتزامن وعدم التكرار
└── skills/
    ├── 01-architect-system/
    ├── 02-visual-taste/
    ├── 03-component-factory/
    ├── 04-perf-engineering/
    ├── 05-strict-auditor/
    └── 06-live-browser-qa/
```

## المتطلبات

- Node.js ≥ 22 (لـ Playwright وسكربتات 02)
- Python 3 (لـ `ui-ux-pro-max` وسكربتات التحقق)
- Git، وشبكة عند أول تثبيت لـ Playwright/Chromium أو تحديث محرك Impeccable
- Linux/WSL أو macOS (يعمل أيضًا على Windows عبر Git Bash/WSL مع `impeccable.cmd`)

## الترخيص

ملفات الـ Hub الأصلية (`SKILL.md`، `README.md`، `scripts/`، `skills/06-live-browser-qa/`) تحت
ترخيص MIT. المهارات المستوردة تحتفظ بتراخيصها الأصلية كما هو موضح في `ATTRIBUTION.md`.
