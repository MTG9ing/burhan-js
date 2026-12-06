window.BURHAN_ERRORS = [
 {
  "slug": "maximum-call-stack",
  "title": "تجاوز حجم المكدّس (stack): التكرار بلا شرط توقف",
  "cls": "RangeError",
  "out": "RangeError: Maximum call stack size exceeded",
  "line": "أي دالة بتستدعي نفسها بلا شرط توقف بترمي RangeError، والصفحة بتقف عند السطر اللي وقف عنده المحرك مش عند سبب المشكلة",
  "lesson": "recursion"
 },
 {
  "slug": "invalid-array-length",
  "title": "طول مصفوفة غير صالح: رقم سالب أو كسر",
  "cls": "RangeError",
  "out": "RangeError: Invalid array length",
  "line": "تعيين length لرقم سالب أو كسر بيرمي RangeError، والرسالة بتقول Invalid array length",
  "lesson": "array-length-truncate"
 },
 {
  "slug": "read-property-of-undefined",
  "title": "قراءة خاصية من undefined",
  "cls": "TypeError",
  "out": "TypeError: Cannot read properties of undefined (reading 'name')",
  "line": "الرسالة بتقول Cannot read properties of undefined (reading 'x')، والسطر اللي فيها مش هو سبب المشكلة",
  "lesson": "optional-chaining-basic"
 },
 {
  "slug": "read-property-of-null",
  "title": "قراءة خاصية من null",
  "cls": "TypeError",
  "out": "TypeError: Cannot read properties of null (reading 'port')",
  "line": "نفس شكل الخطأ السابق بس الرسالة بتقول null، وده بيوجّهك لنوع مختلف من المشكلة",
  "lesson": "typeof-null"
 },
 {
  "slug": "assignment-to-constant",
  "title": "إسناد لمتغير ثابت",
  "cls": "TypeError",
  "out": "TypeError: Assignment to constant variable.",
  "line": "Assignment to constant variable بتحصل في وقت التشغيل، مش وقت التحليل",
  "lesson": "const-not-frozen"
 },
 {
  "slug": "circular-json",
  "title": "بنية دائرية في JSON.stringify",
  "cls": "TypeError",
  "out": "TypeError: Converting circular structure to JSON",
  "line": "Converting circular structure to JSON، والرسالة بتوريك المسار اللي فيه اللفة",
  "lesson": "json-circular"
 },
 {
  "slug": "cannot-mix-bigint",
  "title": "خلط BigInt مع رقم عادي",
  "cls": "TypeError",
  "out": "TypeError: Cannot mix BigInt and other types, use explicit conversions",
  "line": "Cannot mix BigInt and other types, use explicit conversions، والخطأ بيحصل في أي عملية حسابية مختلطة",
  "lesson": "json-bigint"
 },
 {
  "slug": "invalid-time-value",
  "title": "تاريخ غير صالح",
  "cls": "RangeError",
  "out": "RangeError: Invalid time value",
  "line": "Invalid time value بتيجي من toISOString على تاريخ مكسور، وبتضيع مكان الغلط الأصلي",
  "lesson": "date-month-zero"
 },
 {
  "slug": "uri-malformed",
  "title": "نص URI مش صالح",
  "cls": "URIError",
  "out": "URIError: URI malformed",
  "line": "URIError: URI malformed بتحصل من decodeURIComponent على نسبة مئوية ناقصة أو غلط",
  "lesson": "urlsearchparams"
 },
 {
  "slug": "invalid-regexp-group",
  "title": "تعبير نمطي مش مكتمل",
  "cls": "SyntaxError",
  "out": "SyntaxError: Invalid regular expression: /(abc/: Unterminated group",
  "line": "SyntaxError: Invalid regular expression: missing )، والخطأ بيحصل وقت التحميل مش وقت الاستخدام",
  "lesson": "regex"
 },
 {
  "slug": "not-extensible",
  "title": "إضافة خاصية لكائن مجمّد",
  "cls": "TypeError",
  "out": "TypeError: Cannot add property b, object is not extensible",
  "line": "Cannot add property x, object is not extensible بعد Object",
  "lesson": "object-freeze-shallow"
 },
 {
  "slug": "bigint-too-big",
  "title": "رقم BigInt أكبر من الحد",
  "cls": "RangeError",
  "out": "RangeError: Maximum BigInt size exceeded",
  "line": "Maximum BigInt size exceeded، بتحصل في الأس أو الإزاحة الكبيرة على BigInt",
  "lesson": "bigint-basic"
 },
 {
  "slug": "not-a-function",
  "title": "نداء قيمة مش دالة",
  "cls": "TypeError",
  "out": "TypeError: obj.run is not a function",
  "line": "x is not a function، والرسالة بتقول اسم المتغير مش نوعه الحقيقي",
  "lesson": "optional-chaining-call"
 },
 {
  "slug": "not-iterable",
  "title": "لف على قيمة مش قابلة للتكرار",
  "cls": "TypeError",
  "out": "TypeError: {(intermediate value)} is not iterable",
  "line": "x is not iterable بتحصل لما for",
  "lesson": "for-of"
 },
 {
  "slug": "tdz-access",
  "title": "وصول لمتغير قبل تهيئته",
  "cls": "ReferenceError",
  "out": "ReferenceError: Cannot access 'later' before initialization",
  "line": "Cannot access 'x' before initialization، وبتظهر حتى مع typeof",
  "lesson": "function-hoisting"
 }
];
