/* ============================================================
   Kodawy — «امتحن مستواك في ٣ دقايق»
   ملف مستقل: كل حاجة الخاصة بالميزة هنا (الأسئلة + الشاشات + كارت النتيجة).
   بيتحمّل قبل سكريبت الموقع الأساسي، وبيضيف نفسه على الـ router من غير ما يلمس باقي الصفحة.
   ============================================================ */
(function(){
"use strict";

var QZ_URL = "https://kodawy.github.io/kodawy/";
var QZ_QR = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOgAAADoAQAAAADN0pXVAAABOUlEQVR42t2ZS27DQAxDH43e/8rMgtKM00X3pYMYyXhFSOJHFrkMgIyA3IGHv67/+PQnSAWyjLB88KsPb5AZp8A2GDynjfU9uAUIkwKX9vPvp5bY6e2c30tVWGAFrjvx3in+/rTW9zWsV5BcPL8CIeWGhTHT05V8JVDI2azbiBT36m8UON/XALuUr15A4zj2oJCv8LuJczC2Q73+ym++1nrMSj0aCRoZ2sDQys9TXNvzI6nBNm6c38d45cjpZ/sYys684M352lQoCWE1+qs4ixndTf/OkqOyn9PCTlMvVeVPp/6uClvD0oO4cr+x2yqt45AXs5rz7/WUngxcqUdnP6lokTY+oNZ9jtZoZH51YmFjHnwucWn9VWRYkovxHnJGVrxWo984+0ksNB09Iyw37yfZ1wypbWle+AAgIcd+AZGpgQAAAABJRU5ErkJggg==";
var QZ_SECS = 180;
var QZ_STORE = "quiz_last";
var QZ = { s:null, timer:null };

/* ---------- اللغات والأسئلة ----------
   كل سؤال: d = الصعوبة (1 سهل، 2 متوسط، 3 صعب)، q = السؤال، code = كود (اختياري)،
   o = الاختيارات والإجابة الصح أول واحد دايمًا (الترتيب بيتلخبط وقت العرض).
   سؤال صح = 1/2/3 نقطة على حسب الصعوبة، والمجموع الكلي 20 نقطة. */
var QL = [
{ id:"c", name:"لغة C", badge:"C", color:"#38bdf8", course:"c", courseName:"لغة C من الصفر",
  rec:{ 1:{l:"c01",t:"الدرس 1: مقدمة"}, 2:{l:"c05",t:"الدرس 5: الدوال"}, 3:{l:"c08",t:"الدرس 8: المؤشرات"} },
  qs:[
    {d:1, q:"عشان تستخدم printf وتطبع على الشاشة، أنهي مكتبة لازم تعملها include؟", o:["stdio.h","math.h","string.h","stdlib.h"]},
    {d:1, q:"أنهي نوع بيانات مناسب تخزّن فيه عدد صحيح زي 25؟", o:["int","char","float","bool"]},
    {d:1, q:"إيه وظيفة \\n جوه سطر الطباعة؟", code:'printf("أهلاً\\n");', o:["بينزل سطر جديد بعد الطباعة","بيطبع حرف n","بيوقف البرنامج","بيطبع علامة تنصيص"]},
    {d:2, q:"إيه اللي هيطلع على الشاشة من الكود ده؟", code:"int x = 7;\nprintf(\"%d\", x / 2);", o:["3","3.5","4","خطأ في الترجمة"]},
    {d:2, q:"إيه الفرق الأساسي بين while و do-while؟", o:["do-while بتنفّذ البلوك مرة على الأقل حتى لو الشرط غلط","while بتنفّذ البلوك مرة على الأقل","مفيش فرق خالص","do-while مش بتقبل شرط"]},
    {d:2, q:"إيه اللي يتكتب مكان الفراغ عشان نقرأ قيمة age من المستخدم؟", code:'int age;\nscanf("%d", ___);', o:["&age","age","*age","%age"]},
    {d:2, q:"لو عايز تحط قيمة في أول عنصر في المصفوفة دي، تكتب إيه؟", code:"int a[5];", o:["a[0] = 10;","a[1] = 10;","a[5] = 10;","a = 10;"]},
    {d:3, q:"لو نسيت الفاصلة المنقوطة ; بعد جملة، إيه اللي بيحصل؟", o:["البرنامج مش بيترجم وبيطلع خطأ","البرنامج بيشتغل عادي","بيتجاهلها ويشتغل","بيطلع تحذير بس ويشتغل"]},
    {d:3, q:"إيه قيمة p في الكود ده؟", code:"int x = 5;\nint *p = &x;", o:["عنوان المتغير x في الذاكرة","قيمة x يعني 5","نسخة من x","مفيش قيمة خالص"]},
    {d:3, q:"لو الذاكرة مش كفاية، malloc بترجّع إيه؟", code:"int *p = malloc(10 * sizeof(int));", o:["NULL","صفر","عنوان غلط","بتوقف البرنامج لوحدها"]}
  ]},
{ id:"cpp", name:"لغة C++", badge:"C++", color:"#7c5cff", course:"cpp", courseName:"لغة C++ من الصفر",
  rec:{ 1:{l:"cpp01",t:"الدرس 1: مقدمة وليه C++"}, 2:{l:"cpp04",t:"الدرس 4: أول كلاس"}, 3:{l:"cpp07",t:"الدرس 7: الذاكرة والمؤشرات الذكية"} },
  qs:[
    {d:1, q:"أنهي أمر بيطبع على الشاشة في C++؟", o:['cout << "مرحبا";','Console.WriteLine("مرحبا");','print("مرحبا");','echo "مرحبا";']},
    {d:1, q:"عشان تستخدم cout لازم تعمل include لإيه؟", o:["<iostream>","<stdio.h>","<string>","<vector>"]},
    {d:1, q:"أنهي نوع تخزّن فيه نص زي \"كوداوي\" في C++؟", o:["std::string","int","double","bool"]},
    {d:2, q:"إيه فايدة الـ reference (&) في C++؟", o:["اسم تاني لنفس المتغير، بتعدّل بيه الأصل","بياخد نسخة من المتغير","بيحوّل النوع","بيحجز ذاكرة جديدة"]},
    {d:2, q:"إيه الفرق الافتراضي بين class و struct في C++؟", o:["أعضاء class private افتراضيًا، وstruct public","مفيش أي فرق خالص","struct مش بتقبل دوال","class مش بتقبل وراثة"]},
    {d:2, q:"الـ constructor بيشتغل إمتى؟", o:["لما الكائن بيتعمل","لما الكائن بيتمسح","لما تنادي دالة عادية","مرة واحدة بس في البرنامج"]},
    {d:2, q:"إيه ميزة std::vector عن المصفوفة العادية؟", o:["بيكبر ويصغر لوحده","أسرع دايمًا في كل حاجة","مش محتاج نوع","بيشتغل من غير مكتبة"]},
    {d:3, q:"كلمة virtual قبل دالة في الكلاس الأب بتعمل إيه؟", o:["بتخلي الدالة تتحدد حسب نوع الكائن وقت التشغيل","بتمنع الوراثة","بتخلي الدالة ثابتة","بتسرّع البرنامج"]},
    {d:3, q:"std::unique_ptr معناه إيه؟", o:["مؤشر بيملك الذاكرة لوحده وبيمسحها أوتوماتيك","مؤشر ممكن يتنسخ عادي","مؤشر بيشاور على null دايمًا","مصفوفة ديناميكية"]},
    {d:3, q:"لو ورّثت كده class Dog : public Animal، أعضاء Animal الـ public بتبقى إيه في Dog؟", o:["public زي ما هي","private","protected","بتتشال خالص"]}
  ]}
,
{ id:"csharp", name:"C#", badge:"C#", color:"#a78bfa", course:"csharp", courseName:"C# من الصفر",
  rec:{ 1:{l:"cs01",t:"الدرس 1: مقدمة في C# و‎.NET"}, 2:{l:"cs07",t:"الدرس 7: الدوال"}, 3:{l:"cs09",t:"الدرس 9: الوراثة والواجهات"} },
  qs:[
    {d:1, q:"أنهي أمر بيطبع سطر على الكونسول في C#؟", o:["Console.WriteLine","print","echo","printf"]},
    {d:1, q:"أنهي نوع تخزّن فيه نص في C#؟", o:["string","int","bool","double"]},
    {d:1, q:"عشان تكرر كود عدد مرات معروف، أنسب حلقة إيه؟", o:["for","while(true)","if","switch"]},
    {d:2, q:"إيه الفرق بين int و double؟", o:["double بتخزن أرقام بكسر، وint أعداد صحيحة بس","int بتخزن كسور","مفيش فرق","double للنصوص"]},
    {d:2, q:"foreach بتعمل إيه؟", o:["بتلف على كل عناصر مجموعة","بتكرر لعدد لا نهائي","بتقارن قيمتين","بتعرّف متغير جديد"]},
    {d:2, q:"إيه فايدة { get; set; } في C#؟", o:["بتعمل خاصية (property) تقرا وتكتب القيمة بشكل منظم","بتعرّف مصفوفة","بتعمل حلقة","بتوقف البرنامج"]},
    {d:2, q:"كلمة var معناها إيه؟", o:["النوع بيتحدد من القيمة وقت الترجمة","المتغير من غير نوع خالص","المتغير ثابت","المتغير عام"]},
    {d:3, q:"إيه الفرق بين class و interface في C#؟", o:["الكلاس بيورث واحد بس، لكن بينفّذ أكتر من interface","الـ interface بتشتغل زي الكلاس بالظبط","الكلاس مش بينفّذ interface","الـ interface فيها كود جاهز"]},
    {d:3, q:"finally بيتنفّذ إمتى؟", o:["دايمًا، حتى لو حصل خطأ","بس لو مفيش خطأ","بس لو حصل خطأ","مش بيتنفّذ خالص"]},
    {d:3, q:"LINQ Where بترجّع إيه؟", o:["تسلسل بالعناصر اللي مطابقة الشرط","عنصر واحد بس","عدد صحيح","قيمة true أو false"]}
  ]},
{ id:"fundamentals", name:"أساسيات البرمجة", badge:"<>", color:"#34d399", course:"fundamentals", courseName:"أساسيات البرمجة",
  rec:{ 1:{l:"b1",t:"يعني إيه برمجة"}, 2:{l:"f3",t:"الشروط: إزاي البرنامج بيقرر"}, 3:{l:"f5",t:"الدوال: نظم كودك"} },
  qs:[
    {d:1, q:"إيه هو المتغير؟", o:["مكان في الذاكرة بيحفظ قيمة","نوع من الحلقات","رسالة خطأ","أمر طباعة"]},
    {d:1, q:"الشرط if بيعمل إيه؟", o:["بينفّذ كود لو الشرط صح","بيكرر الكود","بيطبع على الشاشة","بيعمل مصفوفة"]},
    {d:1, q:"ليه بنستخدم الحلقة (loop)؟", o:["عشان نكرر كود من غير ما نكتبه كل مرة","عشان نوقف البرنامج","عشان نطبع صورة","عشان نعمل متغير"]},
    {d:2, q:"إيه الدالة (function)؟", o:["بلوك كود ليه اسم بيتنفّذ لما تناديه","متغير بيحفظ نص","نوع بيانات","ملف خارجي"]},
    {d:2, q:"إيه الفرق بين = و == ؟", o:["= بتسند قيمة، و== بتقارن","العكس بالظبط","الاتنين بيسندوا","الاتنين بيقارنوا"]},
    {d:2, q:"إيه الخوارزمية؟", o:["خطوات مرتبة لحل مشكلة","لغة برمجة","نوع متغير","خطأ في الكود"]},
    {d:2, q:"ليه بنستخدم المصفوفة؟", o:["نخزن مجموعة قيم في متغير واحد","نطبع نص طويل","نعمل حلقة","نقارن رقمين"]},
    {d:3, q:"إيه معنى تصحيح الأخطاء (debugging)؟", o:["إيجاد الخطأ في الكود وإصلاحه","كتابة كود جديد من الأول","تشغيل البرنامج أسرع","ترجمة الكود للعربي"]},
    {d:3, q:"إمتى تختار while بدل for؟", o:["لما مش عارف عدد التكرار مقدّمًا","لما العدد معروف","لما مفيش شرط","لما الكود طويل"]},
    {d:3, q:"ليه بنحدد نوع المتغير (type)؟", o:["عشان نعرف نوع البيانات اللي بيتخزن والعمليات المسموحة","عشان البرنامج يبقى أطول","عشان نطبع القيمة","مفيش لازمة ليه"]}
  ]}
,
{ id:"python", name:"Python", badge:"Py", color:"#22d3ee", course:"python", courseName:"Python للمبتدئين",
  rec:{ 1:{l:"py1",t:"مقدمة بايثون — الجزء الأول"}, 2:{l:"p3",t:"شرح مكتوب: القوائم والحلقات"}, 3:{l:"p1",t:"مشروع: تطبيق المهام ببايثون"} },
  qs:[
    {d:1, q:"أنهي أمر بيطبع نص في بايثون؟", o:['print("أهلاً")','echo "أهلاً"','console.log("أهلاً")','printf("أهلاً")']},
    {d:1, q:"إزاي بتبدأ تعليق (comment) في بايثون؟", o:["#","//","/*","--"]},
    {d:1, q:"أنهي نوع بيخزن قائمة في بايثون؟", o:["list","array بس","string","int"]},
    {d:2, q:"إيه نتيجة len(\"kodawy\")؟", o:["6","7","5","خطأ"]},
    {d:2, q:"إزاي تضيف عنصر في آخر قائمة؟", o:["list.append(x)","list.add(x)","list.push(x)","list + x"]},
    {d:2, q:"إيه الفرق بين list و tuple؟", o:["الـ tuple مش بتتعدّل بعد إنشائها","الـ list مش بتتعدّل","مفيش فرق","الـ tuple بتخزن أرقام بس"]},
    {d:2, q:"range(3) بتدي إيه؟", o:["0, 1, 2","1, 2, 3","0, 1, 2, 3","3"]},
    {d:3, q:"إيه الـ dictionary؟", o:["تخزين مفتاح وقيمة مع بعض","قائمة مرتبة","دالة جاهزة","نوع نص"]},
    {d:3, q:"try / except بتعمل إيه؟", o:["بتمسك الخطأ وتكمّل بدل ما البرنامج يقع","بتسرّع الكود","بتكرر الكود","بتطبع الخطأ بس"]},
    {d:3, q:"إيه نتيجة \"2\" + 2 في بايثون؟", o:["TypeError (خطأ في النوع)","4","\"22\"","None"]}
  ]},
{ id:"java", name:"Java", badge:"Jv", color:"#f97316", course:"java", courseName:"Java من الصفر للاحتراف",
  rec:{ 1:{l:"jv1",t:"الجزء ١: مقدمة Java"}, 2:{l:"jv5",t:"الجزء ٥: الدوال"}, 3:{l:"jv9",t:"الجزء ٩: القوائم والخرائط"} },
  qs:[
    {d:1, q:"أنهي دالة بتبدأ منها أي برنامج Java؟", o:["public static void main(String[] args)","void start()","public run()","main()"]},
    {d:1, q:"الطباعة على الشاشة في Java بتتعمل إزاي؟", o:["System.out.println(...)","print(...)","console.log(...)","cout << ..."]},
    {d:1, q:"أنهي نوع بيخزن نص في Java؟", o:["String","string","text","char"]},
    {d:2, q:"إيه الفرق بين int و Integer؟", o:["Integer كلاس بيقبل null وله دوال جاهزة","مفيش فرق","int بيقبل null","Integer أسرع دايمًا"]},
    {d:2, q:"ليه نستخدم ArrayList بدل مصفوفة عادية؟", o:["بيكبر ويصغر لوحده","أسرع في كل حاجة","مش بيحتاج نوع","بيشتغل في C++ كمان"]},
    {d:2, q:"إيه الـ constructor؟", o:["دالة بتتنفّذ عند إنشاء الكائن","دالة بتمسح الكائن","متغير ثابت","حلقة"]},
    {d:2, q:"للمقارنة بين نصين في Java تستخدم إيه؟", o:["equals()","== بس","!=","compare()"]},
    {d:3, q:"إيه الفرق بين interface و abstract class؟", o:["الـ abstract تقدر فيها كود جاهز وحقول، والـ interface عقد بس","مفيش فرق","الـ interface فيها كود جاهز","الـ abstract مش بتتورث"]},
    {d:3, q:"إيه تعدد الأشكال (polymorphism)؟", o:["نفس الاستدعاء بيسلك سلوك مختلف حسب الكائن","إن الكلاس يورث من أكتر من كلاس","إن الدالة تتكرر بنفس الاسم","إن المتغير يتغير نوعه"]},
    {d:3, q:"كلمة final قبل متغير معناها إيه؟", o:["قيمته مينفعش تتغير بعد ما تتعيّن","قيمته بتتغير أوتوماتيك","المتغير عام","المتغير بيتشال من الذاكرة"]}
  ]}
,
{ id:"html-css", name:"HTML و CSS", badge:"<>", color:"#fbbf24", course:"html-css", courseName:"أساسيات HTML و CSS",
  rec:{ 1:{l:"h1",t:"مقدمة: إيه هي صفحة الويب؟"}, 2:{l:"h2",t:"الوسوم الأساسية"}, 3:{l:"h3",t:"تمرين عملي: صفحتك الشخصية"} },
  qs:[
    {d:1, q:"أنهي وسم بيعمل أكبر عنوان؟", o:["<h1>","<h6>","<p>","<title>"]},
    {d:1, q:"أنهي وسم بيعمل فقرة نص؟", o:["<p>","<div>","<span>","<h2>"]},
    {d:1, q:"إزاي تربط ملف CSS خارجي بصفحتك؟", o:['<link rel="stylesheet" href="style.css">','<style src="style.css">','<css href="style.css">','<script href="style.css">']},
    {d:2, q:"إيه الفرق بين class و id؟", o:["الـ id بيستخدم مرة واحدة في الصفحة","الـ class بيستخدم مرة واحدة","مفيش فرق","الـ id للصور بس"]},
    {d:2, q:"إيه مكوّنات صندوق العنصر في CSS؟", o:["المحتوى والحشو padding والحد border والهامش margin","اللون والخط بس","العرض والطول بس","الموقع والاتجاه"]},
    {d:2, q:"position: fixed بتعمل إيه؟", o:["بتثبّت العنصر بالنسبة للشاشة وهو واقف مكانه مع السكرول","بتخليه في مكانه في الصفحة بس","بتشيله من الصفحة","بتعمل العنصر شفاف"]},
    {d:2, q:"أنهي وسم بيعمل قائمة نقطية؟", o:["<ul>","<ol>","<li>","<list>"]},
    {d:3, q:"flex-direction: column بتعمل إيه؟", o:["بترتّب العناصر فوق بعض بالطول","بتخلّي العناصر جنب بعض بالعرض","بتخفي العناصر","بتوسّط النص"]},
    {d:3, q:"مين أقوى في الأولوية: #id ولا .class؟", o:["#id","الـ .class","الاتنين زي بعض","حسب ترتيب الملف بس"]},
    {d:3, q:"إيه الوسوم الدلالية (semantic tags)؟", o:["وسوم بتوصف معنى المحتوى زي nav و article","وسوم بتلوّن النص","وسوم للصور بس","وسوم قديمة مش مستخدمة"]}
  ]},
{ id:"js", name:"JavaScript", badge:"JS", color:"#fbbf24", course:"js", courseName:"JavaScript من الصفر",
  rec:{ 1:{l:"j1",t:"الشروط: if و else"}, 2:{l:"j2",t:"شرح مكتوب: المتغيرات والدوال"}, 3:{l:"j3",t:"تمرين عملي: زرار يتفاعل معاك"} },
  qs:[
    {d:1, q:"أنهي كلمة بتعرّف متغير قيمته مينفعش تتغير؟", o:["const","let","var","def"]},
    {d:1, q:"الطباعة في الكونسول بتتعمل إزاي؟", o:["console.log(...)","print(...)","echo ...","Console.Write(...)"]},
    {d:1, q:"نوع القيمة \"5\" لما تبقى بين علامات تنصيص؟", o:["string","number","boolean","undefined"]},
    {d:2, q:"إيه الفرق بين == و === ؟", o:["=== بيقارن القيمة والنوع مع بعض","== بيقارن النوع","مفيش فرق","=== للمتغيرات بس"]},
    {d:2, q:"document.getElementById بترجّع إيه؟", o:["العنصر اللي عنده الـ id ده","نص العنصر","قيمة الـ id","مصفوفة عناصر"]},
    {d:2, q:"addEventListener(\"click\", ...) بتعمل إيه؟", o:["بتنفّذ دالة لما يحصل الضغط","بتعمل زرار جديد","بتشيل العنصر","بتغيّر لون العنصر بس"]},
    {d:2, q:"إيه نتيجة [1,2,3].map(x => x*2)؟", o:["[2,4,6]","[1,2,3,2]","6","[3,6,9]"]},
    {d:3, q:"إيه الـ closure؟", o:["دالة بتفتكر المتغيرات اللي في نطاقها حتى بعد ما النطاق يخلص","دالة بتقفل الصفحة","طريقة لتعريف مصفوفة","خطأ في الكود"]},
    {d:3, q:"typeof null بترجّع إيه؟", o:['"object"','"null"','"undefined"','"boolean"']},
    {d:3, q:"async/await بتسهّل إيه؟", o:["التعامل مع الوعود (Promises) بشكل يشبه الكود المتزامن","تكرار الحلقات","تعريف المتغيرات","تنسيق النصوص"]}
  ]}
,
{ id:"sql", name:"Database و SQL", badge:"DB", color:"#34d399", course:"sql", courseName:"Database",
  rec:{ 1:{l:"db1",t:"مقدمة Database — الجزء الأول"}, 2:{l:"db4",t:"استخراج البيانات — الجزء الرابع"}, 3:{l:"db5",t:"الترتيب والتجميع — الجزء الخامس"} },
  qs:[
    {d:1, q:"أنهي أمر بيجيب بيانات من الجدول؟", o:["SELECT","INSERT","UPDATE","DELETE"]},
    {d:1, q:"أنهي أمر بيضيف صف جديد؟", o:["INSERT INTO","ADD ROW","PUT","NEW"]},
    {d:1, q:"إزاي تحدد شرط في الاستعلام؟", o:["WHERE","IF","WHEN","FILTER"]},
    {d:2, q:"COUNT(*) بتعمل إيه؟", o:["بترجّع عدد الصفوف","بترجّع مجموع القيم","بترجّع أكبر قيمة","بتمسح الصفوف"]},
    {d:2, q:"ORDER BY بتعمل إيه؟", o:["بترتّب النتائج","بتحذف صفوف","بتجمع صفوف","بتعمل جدول جديد"]},
    {d:2, q:"إيه الفرق بين WHERE و HAVING؟", o:["HAVING بتتكتب بعد GROUP BY وبتفلتر المجموعات","مفيش فرق","WHERE بتتكتب بعد GROUP BY","HAVING للجداول الكبيرة بس"]},
    {d:2, q:"PRIMARY KEY معناه إيه؟", o:["عمود بيميّز كل صف ومينفعش يتكرر","عمود بيقبل قيم فاضية","عمود بيتشال","عمود للترتيب بس"]},
    {d:3, q:"JOIN بيعمل إيه؟", o:["بيجمع صفوف من جدولين حسب شرط مشترك","بيضيف صفوف جديدة","بيمسح جدول","بينسخ الجدول"]},
    {d:3, q:"GROUP BY بتعمل إيه؟", o:["بتجمّع الصفوف المتشابهة عشان تحسب إحصائيات زي COUNT و AVG","بترتّب النتائج","بتفلتر الصفوف","بتعمل نسخة احتياطية"]},
    {d:3, q:"إيه الفرق بين DELETE و TRUNCATE؟", o:["TRUNCATE بيمسح كل الصفوف بسرعة ومش بيتسجّل صف بصف","DELETE بيمسح الجدول نفسه","مفيش فرق","TRUNCATE بيمسح عمود بس"]}
  ]},
{ id:"php", name:"PHP", badge:"PHP", color:"#a78bfa", course:"php", courseName:"لغة PHP من الصفر",
  rec:{ 1:{l:"php01",t:"الدرس 1: مقدمة في PHP وتجهيز البيئة"}, 2:{l:"php05",t:"الدرس 5: الحلقات"}, 3:{l:"php07",t:"الدرس 7: الفورمات و GET و POST"} },
  qs:[
    {d:1, q:"إزاي تبدأ كود PHP؟", o:["<?php","<php>","<%php","<?="]},
    {d:1, q:"الطباعة على الشاشة في PHP؟", o:["echo","console.log","cout","write"]},
    {d:1, q:"اسم المتغير في PHP بيبدأ بـ إيه؟", o:["$","#","@","%"]},
    {d:2, q:"إزاي تقرا قيمة جاية من فورم بـ GET؟", o:['$_GET["name"]','$GET.name','get("name")','$_FORM["name"]']},
    {d:2, q:"إيه الفرق بين == و === في PHP؟", o:["=== بيقارن القيمة والنوع","== بيقارن النوع","مفيش فرق","=== للنصوص بس"]},
    {d:2, q:"إزاي تعرّف مصفوفة في PHP؟", o:["$a = [1, 2, 3];","$a = array{1,2,3};","$a = list(1,2,3);","$a = (1,2,3);"]},
    {d:2, q:"إيه الفرق بين include و require؟", o:["require بتوقف السكربت لو الملف مش موجود، وinclude بتكمّل","include بتوقف السكربت","مفيش فرق","require للصور بس"]},
    {d:3, q:"بيانات الجلسة (session) بتتخزن فين؟", o:["على السيرفر، والمتصفح بيشيل رقم تعريف بس","كله في المتصفح","في ملف HTML","في رابط الصفحة"]},
    {d:3, q:"ليه نستخدم PDO؟", o:["اتصال آمن بقاعدة البيانات مع prepared statements","بيخلي الكود أسرع بس","بيعمل تصميم للصفحة","بيحوّل PHP لـ JavaScript"]},
    {d:3, q:"isset() بتتحقق من إيه؟", o:["إن المتغير موجود وقيمته مش null","إن المتغير نص","إن المتغير رقم","إن المتغير فاضي"]}
  ]}
];

/* ---------- ستايل الميزة (كل حاجة جوه الملف ده) ---------- */
var QZ_CSS = [
".q-entry-sec{padding-top:0;padding-bottom:0}",
".q-entry{position:relative;display:flex;gap:1.6rem;align-items:center;flex-wrap:wrap;border-radius:20px;padding:1.6rem 1.5rem;background:radial-gradient(120% 160% at 100% 0%,rgba(124,92,255,.38),transparent 60%),radial-gradient(120% 160% at 0% 100%,rgba(34,211,238,.22),transparent 60%),linear-gradient(160deg,#141b32,#0e1424);border:1px solid #2b3866;box-shadow:0 16px 40px rgba(0,0,0,.35);overflow:hidden}",
".q-entry-main{flex:1;min-width:250px}",
".q-entry-chip{display:inline-flex;align-items:center;gap:.4rem;font-size:.78rem;font-weight:800;color:#0b0f1a;background:var(--grad);padding:.2rem .75rem;border-radius:99px;margin-bottom:.7rem}",
".q-entry h2{font-size:1.45rem;font-weight:900;color:#fff;margin-bottom:.5rem;line-height:1.4}",
".q-entry p{color:#b9c4e2;font-size:.95rem;margin-bottom:1.1rem}",
".q-entry-actions{display:flex;align-items:center;gap:.9rem;flex-wrap:wrap}",
".q-entry-note{color:#8ea0c8;font-size:.82rem;font-weight:600}",
".q-entry-art{width:200px;flex-shrink:0;margin-inline-start:auto}",
".q-mini{background:linear-gradient(160deg,#1b2547,#121a31);border:1px solid #33427a;border-radius:16px;padding:.9rem;text-align:center;transform:rotate(-4deg);box-shadow:0 10px 24px rgba(0,0,0,.45)}",
".q-mini-top{display:block;font-size:.72rem;color:#9fb0d6;margin-bottom:.2rem}",
".q-mini-lvl{display:block;font-size:1.5rem;font-weight:900;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;line-height:1.5}",
".q-mini-score{display:block;font-size:.75rem;color:#8ea0c8}",
"@media(max-width:640px){.q-entry{padding:1.25rem 1.1rem}.q-entry-art{width:100%;margin:1rem 0 0;display:flex;justify-content:center}.q-mini{transform:none;width:180px}.q-entry h2{font-size:1.2rem}}",
".q-narrow{max-width:760px;margin:0 auto}",
".q-back{color:var(--muted);font-size:.9rem;display:inline-block;margin-bottom:1rem}",
".q-head h1{font-size:1.55rem;font-weight:900;margin:.4rem 0;line-height:1.45}",
".q-head .sub{color:var(--muted);margin-bottom:1.5rem;font-size:.95rem}",
".q-langs{display:grid;gap:.8rem;grid-template-columns:repeat(auto-fill,minmax(235px,1fr))}",
".q-lang{display:flex;align-items:center;gap:.9rem;padding:.85rem .9rem;border-radius:14px;background:linear-gradient(160deg,#f8faff,#e8eefc);border:1px solid #dbe2f6;box-shadow:0 8px 22px rgba(0,0,0,.16);transition:.15s}",
".q-lang:hover{border-color:var(--violet);transform:translateY(-2px)}",
".q-lang-b{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.95rem;color:#0b0f1a;flex-shrink:0}",
".q-lang-t{flex:1;min-width:0}",
".q-lang-t b{display:block;color:#0b0f1a;font-size:1rem}",
".q-lang-t small{color:#46516e;font-size:.78rem}",
".q-lang-go{color:#0e7490;font-weight:900}",
".q-note{color:var(--muted);font-size:.8rem;margin-top:1.3rem;text-align:center}",
".q-bar{margin-bottom:1.1rem}",
".q-bar-top{display:flex;justify-content:space-between;align-items:center;font-size:.88rem;color:var(--muted);margin-bottom:.5rem;font-weight:700}",
".q-timer{font-variant-numeric:tabular-nums;font-weight:900;color:var(--cyan)}",
".q-timer.warn{color:var(--amber)}",
".q-timer.low{color:var(--red)}",
".q-prog{height:8px;border-radius:99px;background:#1a2340;overflow:hidden;border:1px solid var(--line)}",
".q-prog i{display:block;height:100%;background:var(--grad);transition:width .3s}",
".q-card{background:linear-gradient(160deg,#f8faff,#e8eefc);border:1px solid #dbe2f6;border-radius:18px;padding:1.3rem;box-shadow:0 10px 30px rgba(0,0,0,.18)}",
".q-diff{display:inline-block;font-size:.72rem;font-weight:800;padding:.12rem .6rem;border-radius:99px;margin-bottom:.7rem}",
".q-diff-1{background:#e2e8fb;color:#0e7490}",
".q-diff-2{background:rgba(251,191,36,.2);color:#92400e}",
".q-diff-3{background:rgba(248,113,113,.18);color:#b91c1c}",
".q-q{color:#0b0f1a;font-size:1.1rem;font-weight:800;line-height:1.7;margin-bottom:.8rem}",
".q-code{background:#0b0f1a;color:#e8ecf8;border-radius:12px;padding:.8rem 1rem;direction:ltr;text-align:left;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.84rem;line-height:1.7;overflow-x:auto;margin-bottom:.9rem;white-space:pre-wrap}",
".q-opts{display:grid;gap:.6rem}",
".q-opt{display:flex;gap:.7rem;align-items:center;width:100%;text-align:right;background:#fff;border:1px solid #d7ddef;border-radius:12px;padding:.8rem .9rem;color:#0b0f1a;font-weight:700;font-size:.95rem;transition:.12s;line-height:1.6}",
".q-opt:hover{border-color:var(--violet);background:#f4f6ff}",
".q-opt .k{width:26px;height:26px;border-radius:8px;background:#e2e8fb;color:#0b0f1a;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.8rem;flex-shrink:0}",
".q-opt.ok{border-color:#34d399;background:rgba(52,211,153,.14)}",
".q-opt.bad{border-color:#f87171;background:rgba(248,113,113,.12)}",
".q-opt[disabled]{cursor:default}",
".q-hint{color:var(--muted);font-size:.8rem;margin-top:1rem;text-align:center}",
".q-res-card{background:linear-gradient(160deg,#141b32,#0e1424);border:1px solid #2b3866;border-radius:20px;padding:1.5rem;text-align:center;box-shadow:0 16px 40px rgba(0,0,0,.35)}",
".q-res-lbl{color:#9fb0d6;font-size:.85rem;font-weight:700}",
".q-res-lvl{font-size:2.5rem;font-weight:900;line-height:1.35;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;margin:.2rem 0 .3rem}",
".q-res-score{color:#c7d2ea;font-size:.95rem;font-weight:700}",
".q-brk{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin-top:1rem}",
".q-brk span{background:#1a2340;border:1px solid var(--line);border-radius:99px;padding:.2rem .7rem;font-size:.78rem;color:#b9c4e2;font-weight:700}",
".q-rec{margin-top:1.2rem;background:linear-gradient(160deg,#f8faff,#e8eefc);border:1px solid #dbe2f6;border-radius:16px;padding:1.1rem 1.2rem;text-align:right}",
".q-rec h3{color:#0b0f1a;font-size:1.02rem;margin-bottom:.3rem}",
".q-rec p{color:#46516e;font-size:.9rem;margin-bottom:.9rem}",
".q-rec .row{display:flex;gap:.6rem;flex-wrap:wrap}",
".q-rec .btn-ghost{color:#0b0f1a!important;border-color:#c9d3ee!important;background:#fff!important}",
".q-share{margin-top:1.5rem;text-align:center;padding-bottom:3rem}",
".q-share h3{font-size:1.02rem;margin-bottom:.3rem}",
".q-share p{color:var(--muted);font-size:.85rem;margin-bottom:1rem}",
".q-cardwrap{max-width:270px;margin:0 auto 1rem;border-radius:16px;overflow:hidden;border:1px solid var(--line);box-shadow:0 12px 30px rgba(0,0,0,.35)}",
".q-cardwrap img{display:block;width:100%;height:auto}",
".q-actions{display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center}",
".q-err{color:var(--red);font-size:.85rem;margin-top:.6rem}"
].join("\n");
function qStyle(){
  if(document.getElementById("qz-style")) return;
  var st=document.createElement("style"); st.id="qz-style"; st.textContent=QZ_CSS;
  document.head.appendChild(st);
}

/* ---------- أدوات ---------- */
var QAR="٠١٢٣٤٥٦٧٨٩";
function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return QAR[+d]; }); }
function qEsc(s){ return String(s).replace(/[&<>"']/g,function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]; }); }
function qLang(id){ for(var i=0;i<QL.length;i++){ if(QL[i].id===id) return QL[i]; } return null; }
function qPts(d){ return d===1?1:(d===2?2:3); }
function qTotalPts(l){ var t=0; for(var i=0;i<l.qs.length;i++) t+=qPts(l.qs[i].d); return t; }
function qLevelName(pct){ return pct<40?"مبتدئ":(pct<75?"متوسط":"متقدم"); }
function qLevelKey(name){ return name==="مبتدئ"?1:(name==="متوسط"?2:3); }

/* خلط الاختيارات بشكل ثابت (نفس الترتيب لكل الناس) مع الحفاظ على الإجابة الصح */
function qMix(q){
  var opts=q.o.slice();
  var seed=q.q+"|"+q.o.join("|");
  var h=2166136261;
  for(var i=0;i<seed.length;i++){ h^=seed.charCodeAt(i); h=Math.imul(h,16777619)>>>0; }
  for(var w=0;w<8;w++){ h=(Math.imul(h,1664525)+1013904223)>>>0; }
  for(var j=opts.length-1;j>0;j--){
    h=(Math.imul(h,1664525)+1013904223)>>>0;
    var k=Math.floor((h/4294967296)*(j+1));
    var tmp=opts[j]; opts[j]=opts[k]; opts[k]=tmp;
  }
  return { o:opts, a:opts.indexOf(q.o[0]) };
}

/* ---------- كارت الدخول في الصفحة الرئيسية ---------- */
function quizEntryCard(){
  qStyle();
  return '<section class="section q-entry-sec"><div class="container">'
   + '<div class="q-entry">'
   +   '<div class="q-entry-main">'
   +     '<span class="q-entry-chip">جديد · ٣ دقايق بس</span>'
   +     '<h2>امتحن مستواك قبل ما تختار الدورة</h2>'
   +     '<p>مش عارف تبدأ من أنهي لغة أو من أنهي درس؟ اختار لغة، جاوب ١٠ أسئلة في ٣ دقايق، واعرف مستواك والدرس اللي تبدأ منه بالظبط — وفي الآخر كارت نتيجة تقدر تحطه في الستوري.</p>'
   +     '<div class="q-entry-actions">'
   +       '<a class="btn btn-primary" href="#/quiz">امتحن مستواك دلوقتي</a>'
   +       '<span class="q-entry-note">بدون تسجيل · النتيجة على طول</span>'
   +     '</div>'
   +   '</div>'
   +   '<div class="q-entry-art" aria-hidden="true"><div class="q-mini">'
   +     '<span class="q-mini-top">مستواك في Python</span>'
   +     '<b class="q-mini-lvl">متوسط</b>'
   +     '<span class="q-mini-score">٦ من ١٠ صح</span>'
   +   '</div></div>'
   + '</div></div></section>';
}

/* ---------- شاشة اختيار اللغة ---------- */
function qPicker(){
  var cards = QL.map(function(l){
    return '<a class="q-lang" href="#/quiz/'+l.id+'">'
      + '<span class="q-lang-b" style="background:'+l.color+'">'+qEsc(l.badge)+'</span>'
      + '<span class="q-lang-t"><b>'+qEsc(l.name)+'</b><small>١٠ أسئلة · ٣ دقايق</small></span></a>';
  }).join("");
  return '<section class="section"><div class="container q-narrow">'
   + '<a class="q-back" href="#/">→ الرئيسية</a>'
   + '<div class="q-head">'
   +   '<h1>امتحن مستواك في ٣ دقايق</h1>'
   +   '<p class="sub">اختار اللغة اللي عايز تعرف مستواك فيها. ١٠ أسئلة من السهل للصعب، والوقت ٣ دقايق. في الآخر هتعرف مستواك والدرس اللي تبدأ منه.</p>'
   + '</div>'
   + '<div class="q-langs">'+cards+'</div>'
   + '<p class="q-note">من غير تسجيل دخول، ومفيش أي بيانات شخصية بتتحفظ أو بتتبعت.</p>'
   + '</div></section>';
}

/* ---------- شاشة الامتحان ---------- */
function qStart(lang){
  QZ.s = { lang:lang, i:0, ans:[], pts:0, left:QZ_SECS, locked:false };
  if(QZ.timer){ clearInterval(QZ.timer); QZ.timer=null; }
  QZ.timer = setInterval(qTick, 1000);
  return '<section class="section"><div class="container q-narrow">'
   + '<a class="q-back" href="#/quiz">→ كل اللغات</a>'
   + '<div class="q-bar">'
   +   '<div class="q-bar-top"><span id="q-count"></span><span class="q-timer" id="q-timer"></span></div>'
   +   '<div class="q-prog"><i id="q-prog" style="width:0%"></i></div>'
   + '</div>'
   + '<div id="q-body"></div>'
   + '<p class="q-hint">الامتحان بيقفل لوحده لما الـ ٣ دقايق تخلص، واللي جاوبته هو اللي بيتحسب.</p>'
   + '</div></section>';
}
function qTick(){
  var el = document.getElementById("q-timer");
  if(!el || !QZ.s){ if(QZ.timer){ clearInterval(QZ.timer); QZ.timer=null; } return; }
  QZ.s.left--;
  if(QZ.s.left<=0){ QZ.s.left=0; qPaintTimer(); qFinish(); return; }
  qPaintTimer();
}
function qPaintTimer(){
  var el = document.getElementById("q-timer"); if(!el || !QZ.s) return;
  var m = Math.floor(QZ.s.left/60), s = QZ.s.left%60;
  el.textContent = (m<10?"0":"")+m+":"+(s<10?"0":"")+s;
  el.className = "q-timer" + (QZ.s.left<=20?" low":(QZ.s.left<=60?" warn":""));
}
function qRenderQ(){
  if(!QZ.s) return;
  var l = qLang(QZ.s.lang);
  if(!l){ location.hash="#/quiz"; return; }
  if(QZ.s.i >= l.qs.length){ qFinish(); return; }
  var q = l.qs[QZ.s.i], mix = qMix(q);
  var names = {1:"سهل",2:"متوسط",3:"صعب"};
  var opts = mix.o.map(function(txt,k){
    return '<button type="button" class="q-opt" data-k="'+k+'" onclick="qAnswer('+k+')">'
      + '<span class="k">'+["أ","ب","ج","د"][k]+'</span><span>'+qEsc(txt)+'</span></button>';
  }).join("");
  var body = document.getElementById("q-body");
  if(!body) return;
  body.innerHTML = '<div class="q-card">'
    + '<span class="q-diff q-diff-'+q.d+'">'+names[q.d]+'</span>'
    + '<div class="q-q">'+qEsc(q.q)+'</div>'
    + (q.code ? '<pre class="q-code">'+qEsc(q.code)+'</pre>' : '')
    + '<div class="q-opts" id="q-opts">'+opts+'</div>'
    + '</div>';
  var cnt = document.getElementById("q-count");
  if(cnt) cnt.innerHTML = 'سؤال <b>'+ar(QZ.s.i+1)+'</b> من '+ar(l.qs.length)+' · '+qEsc(l.name);
  var pr = document.getElementById("q-prog");
  if(pr) pr.style.width = Math.round(QZ.s.i/l.qs.length*100)+"%";
  QZ.s.mix = mix;
  QZ.s.locked = false;
  qPaintTimer();
}
function qAnswer(k){
  if(!QZ.s || QZ.s.locked) return;
  var l = qLang(QZ.s.lang); if(!l) return;
  var q = l.qs[QZ.s.i], mix = QZ.s.mix;
  QZ.s.locked = true;
  var ok = (k === mix.a);
  if(ok) QZ.s.pts += qPts(q.d);
  QZ.s.ans.push({d:q.d, ok:ok});
  var btns = document.querySelectorAll("#q-opts .q-opt");
  for(var i=0;i<btns.length;i++){
    btns[i].disabled = true;
    if(+btns[i].getAttribute("data-k") === mix.a) btns[i].className = "q-opt ok";
    else if(+btns[i].getAttribute("data-k") === k) btns[i].className = "q-opt bad";
  }
  setTimeout(function(){
    if(!QZ.s) return;
    QZ.s.i++;
    qRenderQ();
  }, 480);
}
function qFinish(){
  if(!QZ.s) return;
  if(QZ.timer){ clearInterval(QZ.timer); QZ.timer=null; }
  var l = qLang(QZ.s.lang);
  var total = qTotalPts(l);
  var correct = QZ.s.ans.filter(function(a){ return a.ok; }).length;
  var res = { lang:l.id, correct:correct, pts:QZ.s.pts, total:total, answered:QZ.s.ans.length, left:QZ.s.left, ans:QZ.s.ans };
  try{ localStorage.setItem("kodawy_"+QZ_STORE, JSON.stringify(res)); }catch(e){}
  QZ.last = res;
  QZ.s = null;
  location.hash = "#/quiz/"+l.id+"/r";
}

/* ---------- كارت النتيجة (١٠٨٠×١٩٢٠) ---------- */
function qRR(x,rx,ry,w,h,r){
  x.beginPath();
  x.moveTo(rx+r,ry); x.lineTo(rx+w-r,ry); x.quadraticCurveTo(rx+w,ry,rx+w,ry+r);
  x.lineTo(rx+w,ry+h-r); x.quadraticCurveTo(rx+w,ry+h,rx+w-r,ry+h);
  x.lineTo(rx+r,ry+h); x.quadraticCurveTo(rx,ry+h,rx,ry+h-r);
  x.lineTo(rx,ry+r); x.quadraticCurveTo(rx,ry,rx+r,ry); x.closePath();
}
function qGlow(x,cx,cy,r,col){
  var g=x.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,col); g.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=g; x.fillRect(cx-r,cy-r,r*2,r*2);
}
function qQrImg(){
  return new Promise(function(res,rej){
    var im=new Image();
    im.onload=function(){ res(im); };
    im.onerror=function(){ rej(new Error("qr")); };
    im.src=QZ_QR;
  });
}
async function qDrawCard(cv,l,level,correct,nq){
  var W=1080,H=1920;
  cv.width=W; cv.height=H;
  var x=cv.getContext("2d");
  x.clearRect(0,0,W,H);
  var bg=x.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,"#0b0f1a"); bg.addColorStop(.55,"#101729"); bg.addColorStop(1,"#141b32");
  x.fillStyle=bg; x.fillRect(0,0,W,H);
  qGlow(x,940,240,720,"rgba(124,92,255,.42)");
  qGlow(x,90,1620,640,"rgba(34,211,238,.22)");
  x.strokeStyle="rgba(255,255,255,.07)"; x.lineWidth=3; qRR(x,34,34,W-68,H-68,54); x.stroke();

  try{
    if(document.fonts && document.fonts.load){
      await document.fonts.load("900 190px Vazirmatn");
      await document.fonts.load("700 40px Vazirmatn");
    }
  }catch(e){}

  x.textBaseline="middle";
  x.direction="ltr"; x.textAlign="center";
  var lg=x.createLinearGradient(88,88,208,208); lg.addColorStop(0,"#7c5cff"); lg.addColorStop(1,"#22d3ee");
  x.fillStyle=lg; qRR(x,88,88,120,120,28); x.fill();
  x.fillStyle="#fff"; x.font="bold 50px ui-monospace,Menlo,monospace";
  x.fillText("</>",148,150);

  x.direction="rtl"; x.textAlign="right";
  x.fillStyle="#ffffff"; x.font="900 54px Vazirmatn, sans-serif"; x.fillText("كوداوي",W-88,124);
  x.fillStyle="rgba(196,208,238,.8)"; x.font="700 32px Vazirmatn, sans-serif"; x.fillText("Kodawy",W-88,176);

  x.textAlign="center";
  x.fillStyle="rgba(159,176,214,.95)"; x.font="700 38px Vazirmatn, sans-serif";
  x.fillText("امتحن مستواك في ٣ دقايق",W/2,352);

  x.fillStyle="rgba(196,208,238,.85)"; x.font="700 54px Vazirmatn, sans-serif";
  x.fillText("مستواك في",W/2,500);

  x.fillStyle="#ffffff"; x.font="900 92px Vazirmatn, sans-serif";
  x.fillText(l.name,W/2,606);

  var gg=x.createLinearGradient(W/2-330,0,W/2+330,0);
  gg.addColorStop(0,"#7c5cff"); gg.addColorStop(1,"#22d3ee");
  x.fillStyle=gg; x.font="900 196px Vazirmatn, sans-serif";
  x.fillText(level,W/2,806);

  var pillW=470, pillX=(W-pillW)/2;
  x.fillStyle="rgba(255,255,255,.08)";
  qRR(x,pillX,924,pillW,104,52); x.fill();
  x.strokeStyle="rgba(124,92,255,.55)"; x.lineWidth=2; qRR(x,pillX,924,pillW,104,52); x.stroke();
  x.fillStyle="#e8ecf8"; x.font="800 44px Vazirmatn, sans-serif";
  x.fillText(ar(correct)+" من "+ar(nq)+" صح",W/2,978);

  x.fillStyle="rgba(147,160,196,.9)"; x.font="700 32px Vazirmatn, sans-serif";
  x.fillText("على كوداوي — اتعلم برمجة بالعربي",W/2,1080);

  var cx0=160, cy0=1150, cw=760, ch=440;
  x.fillStyle="#ffffff"; qRR(x,cx0,cy0,cw,ch,40); x.fill();
  try{
    var im=await qQrImg();
    x.imageSmoothingEnabled=false;
    x.drawImage(im,cx0+46,cy0+96,250,250);
  }catch(e){}
  x.direction="rtl"; x.textAlign="right";
  x.fillStyle="#0b0f1a"; x.font="900 46px Vazirmatn, sans-serif";
  x.fillText("امتحن مستواك",cx0+cw-46,cy0+120);
  x.fillText("إنت كمان",cx0+cw-46,cy0+178);
  x.fillStyle="#46516e"; x.font="700 30px Vazirmatn, sans-serif";
  x.fillText("١٠ أسئلة · ٣ دقايق",cx0+cw-46,cy0+240);
  x.fillText("اعرف مستواك والدرس",cx0+cw-46,cy0+292);
  x.fillText("اللي تبدأ منه",cx0+cw-46,cy0+334);
  x.direction="ltr"; x.textAlign="center";
  x.fillStyle="#0e7490"; x.font="800 28px Vazirmatn, sans-serif";
  x.fillText("kodawy.github.io/kodawy",cx0+cw/2,cy0+ch-46);

  x.direction="rtl"; x.textAlign="center";
  x.fillStyle="rgba(147,160,196,.75)"; x.font="700 32px Vazirmatn, sans-serif";
  x.fillText("كوداوي · مجاني بالكامل",W/2,1760);
}
async function qRenderCard(){
  var cv=document.getElementById("q-cv");
  if(!cv || !QZ.last) return;
  var l=qLang(QZ.last.lang); if(!l) return;
  var pct=Math.round(QZ.last.pts/QZ.last.total*100);
  var level=qLevelName(pct);
  try{
    await qDrawCard(cv,l,level,QZ.last.correct,l.qs.length);
    var img=document.getElementById("q-img");
    if(img) img.src=cv.toDataURL("image/png");
  }catch(e){
    var er=document.getElementById("q-err"); if(er) er.textContent="مش قادرين نجهّز الكارت دلوقتي. جرّب تحدّث الصفحة.";
  }
}
function qDownload(){
  var cv=document.getElementById("q-cv"); if(!cv || !QZ.last) return;
  var a=document.createElement("a");
  a.download="kodawy-quiz-"+QZ.last.lang+".png";
  a.href=cv.toDataURL("image/png");
  a.click();
}

/* ---------- شاشة النتيجة ---------- */
function qResult(langId){
  var l=qLang(langId);
  if(!l) return '<div class="empty">الامتحان مش موجود. <a href="#/quiz">ارجع للامتحانات</a></div>';
  var res=QZ.last;
  if(!res || res.lang!==l.id){ try{ res=JSON.parse(localStorage.getItem("kodawy_"+QZ_STORE)||"null"); }catch(e){ res=null; } }
  if(!res || res.lang!==l.id){
    return '<section class="section"><div class="container q-narrow"><div class="empty">لسه مفيش نتيجة محفوظة للامتحان ده.<br><br><a class="btn btn-primary" href="#/quiz/'+l.id+'">ابدأ الامتحان</a></div></div></section>';
  }
  var pct=Math.round(res.pts/res.total*100);
  var level=qLevelName(pct);
  var key=qLevelKey(level);
  var rec=l.rec[key];
  var per={1:[0,0],2:[0,0],3:[0,0]};
  for(var i=0;i<l.qs.length;i++) per[l.qs[i].d][1]++;
  for(var j=0;j<(res.ans||[]).length;j++){ if(res.ans[j].ok) per[res.ans[j].d][0]++; }
  var names={1:"سهل",2:"متوسط",3:"صعب"};
  var brk=[1,2,3].map(function(d){
    return '<span>'+names[d]+' '+ar(per[d][0])+'/'+ar(per[d][1])+'</span>';
  }).join("");
  var meaning = key===1 ? "لسه في أول الطريق، وده طبيعي. الأساسيات هي أهم خطوة، والدرس اللي تحت ده هيوصلك لأول نتيجة ملموسة."
              : key===2 ? "عندك أساس كويس. اللي ناقصك الجزء اللي بعده، وهتكمّل بسرعة لو بدأت من الدرس ده."
              : "مستواك قوي في الأساسيات. تقدر تنط على الأجزاء المتقدمة على طول من غير ما تعيد من الأول.";
  var basics = (key===1 && ["c","cpp","csharp","java","php"].indexOf(l.id)>=0)
    ? '<p style="margin-top:.7rem">لو أول مرة تبرمج خالص، الأنسب تبدأ بـ <b>دورة أساسيات البرمجة</b> الأول وبعدها ترجع للغة.</p><div class="row"><a class="btn btn-ghost btn-sm" href="#/course/fundamentals">افتح أساسيات البرمجة</a></div>'
    : "";
  return '<section class="section"><div class="container q-narrow">'
   + '<a class="q-back" href="#/quiz">→ كل اللغات</a>'
   + '<div class="q-res-card">'
   +   '<div class="q-res-lbl">نتيجتك في '+qEsc(l.name)+'</div>'
   +   '<div class="q-res-lvl">'+level+'</div>'
   +   '<div class="q-res-score">'+ar(res.correct)+' من '+ar(l.qs.length)+' صح · '+ar(res.pts)+' من '+ar(res.total)+' نقطة</div>'
   +   '<div class="q-brk">'+brk+'</div>'
   +   (res.left<=0 ? '<p class="q-err">خلص الوقت قبل ما تجاوب كل الأسئلة، واللي جاوبته هو اللي اتحسب.</p>' : '')
   + '</div>'
   + '<div class="q-rec">'
   +   '<h3>يعني إيه؟</h3><p>'+meaning+'</p>'
   +   '<h3>ابدأ من هنا</h3>'
   +   '<p><b>'+qEsc(rec.t)+'</b><br>جوه دورة '+qEsc(l.courseName)+'</p>'
   +   '<div class="row"><a class="btn btn-primary btn-sm" href="#/course/'+l.course+'">افتح الدورة</a>'
   +   '<a class="btn btn-ghost btn-sm" href="#/quiz/'+l.id+'">أعد الامتحان</a></div>'
   +   basics
   + '</div>'
   + '<div class="q-share">'
   +   '<h3>كارت النتيجة للستوري</h3>'
   +   '<p>كارت ١٠٨٠×١٩٢٠ فيه مستواك واللوجو وQR الموقع — من غير أي بيانات شخصية.</p>'
   +   '<div class="q-cardwrap"><img id="q-img" alt="كارت نتيجة كوداوي"><canvas id="q-cv" style="display:none"></canvas></div>'
   +   '<div class="q-actions"><button class="btn btn-primary" onclick="qDownload()">نزّل الكارت</button>'
   +   '<a class="btn btn-ghost" href="#/quiz">جرّب لغة تانية</a></div>'
   +   '<p class="q-note">على الموبايل: اضغط مطوّل على الصورة واختار «حفظ الصورة».</p>'
   +   '<p class="q-err" id="q-err"></p>'
   + '</div>'
   + '</div></section>';
}

/* ---------- الراوتر ---------- */
function vQuiz(langId, sub){
  qStyle();
  if(!langId) return qPicker();
  if(sub==="r"){ setTimeout(qRenderCard, 80); return qResult(langId); }
  var html=qStart(langId);
  setTimeout(qRenderQ, 0);
  return html;
}

window.quizEntryCard = quizEntryCard;
window.vQuiz = vQuiz;
window.qAnswer = qAnswer;
window.qDownload = qDownload;
})();
