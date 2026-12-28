/* ضبّطها: catalog data (brands, services, parts). All prices are samples. */
(function(){
const m=(ar,en,low)=>low?{n:[ar,en],low:1}:{n:[ar,en]};
const B=(k,ar,en,al,f,models)=>({k,n:[ar,en],al,f,m:models});

/* Common brands in Saudi Arabia. f = sample price factor for parts. low = sits low, needs a hydraulic tow. */
const BR=[
 B('toy','تويوتا','Toyota','تيوتا تويوتا toyta',1,[m('كامري','Camry'),m('كورولا','Corolla'),m('يارس','Yaris'),m('لاندكروزر','Land Cruiser'),m('برادو','Prado'),m('هايلكس','Hilux'),m('فورتشنر','Fortuner'),m('راف فور','RAV4'),m('أفالون','Avalon'),m('إف جي كروزر','FJ Cruiser'),m('سيكويا','Sequoia'),m('كراون','Crown'),m('هايس','Hiace'),m('راش','Rush'),m('رايز','Raize'),m('سي اتش آر','C-HR'),m('سوبرا','Supra',1),m('جي آر 86','GR86',1)]),
 B('lex','لكزس','Lexus','لكسس لكزز lexsus',1.3,[m('إي إس','ES'),m('إل إس','LS'),m('آي إس','IS'),m('آر إكس','RX'),m('إن إكس','NX'),m('إل إكس','LX'),m('جي إكس','GX'),m('يو إكس','UX'),m('آر سي','RC',1),m('إل سي','LC',1)]),
 B('hyu','هيونداي','Hyundai','هونداي هيونداى هيوندا هيونداي hundai hyundia',1,[m('النترا','Elantra'),m('سوناتا','Sonata'),m('أكسنت','Accent'),m('توسان','Tucson'),m('سنتافي','Santa Fe'),m('كريتا','Creta'),m('أزيرا','Azera'),m('باليسيد','Palisade'),m('كونا','Kona'),m('ستاريا','Staria'),m('فينيو','Venue'),m('أيونيك 5','Ioniq 5')]),
 B('kia','كيا','Kia','كيه kya',1,[m('سيراتو','Cerato'),m('كي 5','K5'),m('أوبتيما','Optima'),m('ريو','Rio'),m('بيجاس','Pegas'),m('سبورتاج','Sportage'),m('سورينتو','Sorento'),m('تيلورايد','Telluride'),m('كرنفال','Carnival'),m('سيلتوس','Seltos'),m('سونيت','Sonet'),m('كي 8','K8'),m('ستينجر','Stinger',1)]),
 B('nis','نيسان','Nissan','نيسن نيسانn nisan',1,[m('صني','Sunny'),m('ألتيما','Altima'),m('ماكسيما','Maxima'),m('سنترا','Sentra'),m('باترول','Patrol'),m('اكس تيرا','Xterra'),m('اكس تريل','X-Trail'),m('باثفايندر','Pathfinder'),m('نافارا','Navara'),m('كيكس','Kicks'),m('أرمادا','Armada'),m('زد','Z',1),m('جي تي آر','GT-R',1)]),
 B('hon','هوندا','Honda','هونداا honda',1,[m('أكورد','Accord'),m('سيفيك','Civic'),m('سيتي','City'),m('سي آر في','CR-V'),m('بايلوت','Pilot'),m('اتش آر في','HR-V'),m('أوديسي','Odyssey'),m('سيفيك تايب آر','Civic Type R',1)]),
 B('chv','شيفروليه','Chevrolet','شفروليه شيفرولية شفرليت شيفي شفر شوفرليه chevy chevrolete',1,[m('تاهو','Tahoe'),m('سوبربان','Suburban'),m('ماليبو','Malibu'),m('كابرس','Caprice'),m('إمبالا','Impala'),m('سلفرادو','Silverado'),m('ترافرس','Traverse'),m('كابتيفا','Captiva'),m('بليزر','Blazer'),m('تريل بليزر','Trailblazer'),m('جروف','Groove'),m('سبارك','Spark'),m('كمارو','Camaro',1),m('كورفيت','Corvette',1)]),
 B('gmc','جي إم سي','GMC','جمس جي ام سي جيمس gmc',1.1,[m('يوكن','Yukon'),m('سييرا','Sierra'),m('أكاديا','Acadia'),m('تيرين','Terrain'),m('سافانا','Savana')]),
 B('frd','فورد','Ford','فوورد فورد ford',1,[m('تورس','Taurus'),m('إكسبلورر','Explorer'),m('إكسبيديشن','Expedition'),m('إف 150','F-150'),m('رينجر','Ranger'),m('إيدج','Edge'),m('إسكيب','Escape'),m('برونكو','Bronco'),m('تيريتوري','Territory'),m('فيوجن','Fusion'),m('كراون فكتوريا','Crown Victoria'),m('موستنق','Mustang',1)]),
 B('dod','دودج','Dodge','دوج دودچ dodg doge',1,[m('تشالنجر','Challenger',1),m('تشارجر','Charger',1),m('دورانجو','Durango'),m('دارت','Dart')]),
 B('ram','رام','RAM','رام ram',1.1,[m('رام 1500','1500'),m('رام 2500','2500')]),
 B('jep','جيب','Jeep','جيب جيبb jeep',1.1,[m('رانجلر','Wrangler'),m('جراند شيروكي','Grand Cherokee'),m('شيروكي','Cherokee'),m('كومباس','Compass'),m('جلادياتور','Gladiator'),m('رينيجيد','Renegade'),m('واجونير','Wagoneer')]),
 B('chr','كرايسلر','Chrysler','كرايزلر كريسلر chrysler',1.1,[m('300 سي','300C'),m('باسيفيكا','Pacifica')]),
 B('maz','مازدا','Mazda','مزدا مازده mazda',1,[m('مازدا 3','Mazda3'),m('مازدا 6','Mazda6'),m('سي إكس 3','CX-3'),m('سي إكس 30','CX-30'),m('سي إكس 5','CX-5'),m('سي إكس 9','CX-9'),m('سي إكس 90','CX-90'),m('إم إكس 5','MX-5',1)]),
 B('mit','ميتسوبيشي','Mitsubishi','متسوبيشي ميتسوبيشى mitsubishi',1,[m('لانسر','Lancer'),m('باجيرو','Pajero'),m('أتراج','Attrage'),m('إيه إس إكس','ASX'),m('آوتلاندر','Outlander'),m('إل 200','L200'),m('إكسباندر','Xpander'),m('مونتيرو سبورت','Montero Sport')]),
 B('suz','سوزوكي','Suzuki','سوزكي suzuki',1,[m('سويفت','Swift'),m('ديزاير','Dzire'),m('فيتارا','Vitara'),m('جيمني','Jimny'),m('سياز','Ciaz'),m('بالينو','Baleno'),m('إرتيغا','Ertiga'),m('فرونكس','Fronx')]),
 B('isu','إيسوزو','Isuzu','ايسوزو اسوزو isuzu',1,[m('دي ماكس','D-Max'),m('إم يو إكس','MU-X')]),
 B('bmw','بي إم دبليو','BMW','بي ام دبليو بم بي ام بيم bmw',1.6,[m('الفئة الثالثة','3 Series'),m('الفئة الخامسة','5 Series'),m('الفئة السابعة','7 Series'),m('إكس 1','X1'),m('إكس 3','X3'),m('إكس 5','X5'),m('إكس 6','X6'),m('إكس 7','X7'),m('إم 4','M4',1),m('زد 4','Z4',1)]),
 B('mer','مرسيدس','Mercedes-Benz','مرسيدس بنز مارسيدس مرسدس benz mercedes',1.6,[m('سي كلاس','C-Class'),m('إي كلاس','E-Class'),m('إس كلاس','S-Class'),m('جي إل إي','GLE'),m('جي إل إس','GLS'),m('جي كلاس','G-Class'),m('جي إل سي','GLC'),m('إيه كلاس','A-Class'),m('سي إل إيه','CLA'),m('إيه إم جي جي تي','AMG GT',1)]),
 B('aud','أودي','Audi','اودي اودى audi',1.6,[m('إيه 4','A4'),m('إيه 6','A6'),m('إيه 8','A8'),m('كيو 3','Q3'),m('كيو 5','Q5'),m('كيو 7','Q7'),m('كيو 8','Q8'),m('آر 8','R8',1)]),
 B('vw','فولكس فاجن','Volkswagen','فولكس واجن فلكس vw volkswagon',1.2,[m('جيتا','Jetta'),m('باسات','Passat'),m('جولف','Golf'),m('تيجوان','Tiguan'),m('طوارق','Touareg'),m('تيرامونت','Teramont')]),
 B('por','بورش','Porsche','بورشه بورشي porshe porsche',2,[m('كايين','Cayenne'),m('ماكان','Macan'),m('باناميرا','Panamera',1),m('911','911',1),m('تايكان','Taycan',1),m('كايمن','Cayman',1)]),
 B('lr','لاند روفر','Land Rover','لاندروفر رنج رينج روفر range rover landrover',1.6,[m('رنج روفر','Range Rover'),m('رنج روفر سبورت','Range Rover Sport'),m('فيلار','Velar'),m('إيفوك','Evoque'),m('ديفندر','Defender'),m('ديسكفري','Discovery')]),
 B('inf','إنفينيتي','Infiniti','انفينيتي انفنتي infinity',1.2,[m('كيو 50','Q50'),m('كيو إكس 50','QX50'),m('كيو إكس 60','QX60'),m('كيو إكس 80','QX80')]),
 B('gen','جينيسيس','Genesis','جنسس جينسس genisis',1.2,[m('جي 70','G70'),m('جي 80','G80'),m('جي 90','G90'),m('جي في 70','GV70'),m('جي في 80','GV80')]),
 B('cad','كاديلاك','Cadillac','كادلاك كاديلك cadilac',1.3,[m('إسكاليد','Escalade'),m('إكس تي 4','XT4'),m('إكس تي 5','XT5'),m('إكس تي 6','XT6'),m('سي تي 5','CT5')]),
 B('lin','لنكولن','Lincoln','لينكولن لنكون lincon',1.3,[m('نافيجيتور','Navigator'),m('أفياتور','Aviator'),m('نوتيلس','Nautilus'),m('كورسير','Corsair')]),
 B('mg','إم جي','MG','ام جي ام جى mg',1,[m('إم جي 5','MG5'),m('زد إس','ZS'),m('إتش إس','HS'),m('آر إكس 5','RX5'),m('آر إكس 8','RX8'),m('جي تي','GT')]),
 B('cha','شانجان','Changan','شنجان شانقان changan',1,[m('السفن','Alsvin'),m('سي إس 35','CS35'),m('سي إس 75','CS75'),m('سي إس 85','CS85'),m('سي إس 95','CS95'),m('يوني كي','UNI-K'),m('يوني تي','UNI-T'),m('إيدو','Eado')]),
 B('gee','جيلي','Geely','جيلى geely',1,[m('إمجراند','Emgrand'),m('كولراي','Coolray'),m('توجيلا','Tugella'),m('مونجارو','Monjaro'),m('أزكارا','Azkarra'),m('أوكافانجو','Okavango')]),
 B('hav','هافال','Haval','هافل havel',1,[m('إتش 6','H6'),m('جوليان','Jolion'),m('إتش 9','H9'),m('دارجو','Dargo')]),
 B('che','شيري','Chery','شيرى chery cherry',1,[m('تيجو 4','Tiggo 4'),m('تيجو 7','Tiggo 7'),m('تيجو 8','Tiggo 8'),m('أريزو 6','Arrizo 6')]),
 B('jet','جيتور','Jetour','جتور jetour',1,[m('إكس 70','X70'),m('إكس 90','X90'),m('داشينج','Dashing'),m('تي 2','T2')]),
 B('gac','جي إيه سي','GAC','جاك جي اي سي gac',1,[m('جي إس 3','GS3'),m('جي إس 8','GS8'),m('جي إيه 4','GA4'),m('إمكو','Emkoo')]),
 B('byd','بي واي دي','BYD','بي واي دى byd',1.1,[m('سونغ بلس','Song Plus'),m('هان','Han'),m('أتو 3','Atto 3'),m('سيل','Seal')]),
 B('peu','بيجو','Peugeot','بيجوت peugot',1.1,[m('2008','2008'),m('3008','3008'),m('5008','5008'),m('508','508'),m('301','301')]),
 B('ren','رينو','Renault','رينولت renault',1,[m('داستر','Duster'),m('كوليوس','Koleos'),m('ميجان','Megane'),m('سيمبول','Symbol')]),
 B('sub','سوبارو','Subaru','سبارو subaru',1.1,[m('فورستر','Forester'),m('آوتباك','Outback'),m('كروس تريك','Crosstrek'),m('دبليو آر إكس','WRX'),m('بي آر زد','BRZ',1)]),
 B('vol','فولفو','Volvo','فلفو volvo',1.3,[m('إكس سي 90','XC90'),m('إكس سي 60','XC60'),m('إكس سي 40','XC40'),m('إس 90','S90'),m('إس 60','S60')]),
 B('min','ميني','MINI','ميني كوبر mini',1.3,[m('كوبر','Cooper'),m('كنتري مان','Countryman')]),
 B('tes','تسلا','Tesla','تيسلا تسلة tesla',1.4,[m('موديل 3','Model 3'),m('موديل واي','Model Y'),m('موديل إس','Model S'),m('موديل إكس','Model X')]),
 B('luc','لوسيد','Lucid','لوسد lucid',1.8,[m('إير','Air',1),m('جرافيتي','Gravity')]),
 B('fer','فيراري','Ferrari','فراري فيرارى ferari',3,[m('روما','Roma',1),m('296','296',1),m('إس إف 90','SF90',1),m('بوروسانغوي','Purosangue')]),
 B('lam','لامبورغيني','Lamborghini','لمبرجيني لامبورجيني lambo',3,[m('أوروس','Urus'),m('هوراكان','Huracan',1),m('ريفويلتو','Revuelto',1)]),
 B('ben','بنتلي','Bentley','بنتلى bently',3,[m('بنتايجا','Bentayga'),m('كونتيننتال جي تي','Continental GT',1),m('فلاينج سبير','Flying Spur')]),
 B('rr','رولز رويس','Rolls-Royce','رولز رويز رولزرويس rolls royce',3,[m('كولينان','Cullinan'),m('غوست','Ghost'),m('فانتوم','Phantom'),m('سبكتر','Spectre')])
];
const YEARS=[];for(let y=2026;y>=1995;y--)YEARS.push(y);

const TOW=[
 {k:'flat',n:['سطحة عادية','Standard flatbed'],d:['للسيارات العادية والعائلية','For everyday and family cars'],p:150},
 {k:'hyd',n:['سطحة هيدروليك','Hydraulic flatbed'],d:['تنزل لين الأرض، عشان ما ينضرب صدام السيارات المنخفضة والرياضية','Lowers to the ground so low and sports cars keep their bumpers safe'],p:220},
 {k:'box',n:['سطحة مقفلة','Enclosed truck'],d:['حماية كاملة من الشمس والغبار للسيارات الغالية','Full cover from sun and dust for high value cars'],p:450,extra:1}
];

/* Parts sold in three grades. p = sample prices [economy, mid, genuine] for a normal car, inst = fitting fee. */
const L3=(a,b,c)=>[a,b,c];
const PT={
 oil:{s:['زيت وفلتر','Oil and filter'],n:['زيت المكينة والفلتر','Engine oil and filter'],i:'oil',al:'زيت غيار زيت تغيير زيت فلتر زيت oil change',life:L3(['5 آلاف كم','5,000 km'],['7,500 كم','7,500 km'],['10 آلاف كم','10,000 km']),war:L3(['شهر','1 month'],['3 أشهر','3 months'],['6 أشهر','6 months']),p:[95,150,230],inst:40},
 bf:{s:['فحمات أمامية','Front brake pads'],n:['فحمات الفرامل الأمامية','Front brake pads'],i:'disc',al:'فحمات فرامل بريك تيل brake pads',life:L3(['20 ألف كم','20,000 km'],['35 ألف كم','35,000 km'],['50 ألف كم','50,000 km']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[140,230,380],inst:90},
 disc:{s:['هوبات (أقراص)','Brake discs'],n:['هوبات الفرامل الأمامية','Front brake discs'],i:'disc',al:'هوبات اقراص ديسك فرامل discs rotors',life:L3(['40 ألف كم','40,000 km'],['60 ألف كم','60,000 km'],['80 ألف كم','80,000 km']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[260,420,690],inst:120,shop:1},
 bat:{s:['بطارية','Battery'],n:['بطارية السيارة','Car battery'],i:'bat',al:'بطارية بطاريه battery',life:L3(['سنة ونص تقريباً','About 1.5 years'],['سنتين ونص','2.5 years'],['3 سنوات وأكثر','3+ years']),war:L3(['6 أشهر','6 months'],['سنة','1 year'],['سنتين','2 years']),p:[290,420,560],inst:0},
 tire:{s:['كفرات','Tyres'],n:['طقم كفرات (4)','Set of 4 tyres'],i:'tire',al:'كفرات كفر تواير اطارات إطارات تاير tyres tires',life:L3(['سنتين تقريباً','About 2 years'],['3 سنوات','3 years'],['4 سنوات','4 years']),war:L3(['6 أشهر','6 months'],['سنة','1 year'],['سنتين','2 years']),p:[880,1360,2100],inst:80},
 air:{s:['فلتر هواء','Air filter'],n:['فلتر هواء المكينة','Engine air filter'],i:'wind',al:'فلتر هواء فلتر مكينة air filter',life:L3(['10 آلاف كم','10,000 km'],['15 ألف كم','15,000 km'],['20 ألف كم','20,000 km']),war:L3(['شهر','1 month'],['3 أشهر','3 months'],['6 أشهر','6 months']),p:[45,75,130],inst:20},
 acf:{s:['فلتر مكيف','Cabin AC filter'],n:['فلتر المكيف (الكابينة)','Cabin AC filter'],i:'ac',al:'فلتر مكيف فلتر كابينة cabin filter',life:L3(['10 آلاف كم','10,000 km'],['15 ألف كم','15,000 km'],['20 ألف كم','20,000 km']),war:L3(['شهر','1 month'],['3 أشهر','3 months'],['6 أشهر','6 months']),p:[40,70,120],inst:20},
 plug:{s:['بواجي','Spark plugs'],n:['طقم بواجي (بلكات)','Set of spark plugs'],i:'bolt',al:'بواجي بلكات بوجي spark plugs',life:L3(['30 ألف كم','30,000 km'],['60 ألف كم','60,000 km'],['100 ألف كم','100,000 km']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[120,220,380],inst:80},
 wip:{s:['مساحات','Wiper blades'],n:['مساحات الزجاج الأمامي','Front wiper blades'],i:'wiper',al:'مساحات مساحه wipers',life:L3(['6 أشهر','6 months'],['سنة','1 year'],['سنة ونص','1.5 years']),war:L3(['شهر','1 month'],['3 أشهر','3 months'],['6 أشهر','6 months']),p:[35,70,140],inst:0},
 shk:{s:['مساعدات','Shock absorbers'],n:['مساعدات أمامية (زوج)','Front shock absorbers (pair)'],i:'shock',al:'مساعدات مساعد ممتص صدمات شوك اب shocks',life:L3(['40 ألف كم','40,000 km'],['70 ألف كم','70,000 km'],['100 ألف كم','100,000 km']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[480,780,1300],inst:250,shop:1},
 rad:{s:['رديتر','Radiator'],n:['رديتر التبريد','Cooling radiator'],i:'temp',al:'رديتر ردياتير راديتر تبريد radiator',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['7 سنوات','7 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[420,690,1150],inst:200,shop:1},
 belt:{s:['سير المكينة','Drive belt'],n:['سير المكينة (الدينمو والمكيف)','Engine drive belt'],i:'repeat',al:'سير سيور قشاط belt',life:L3(['40 ألف كم','40,000 km'],['60 ألف كم','60,000 km'],['90 ألف كم','90,000 km']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[90,160,280],inst:90},
 brp:{s:['فحمات خلفية','Rear brake pads'],n:['فحمات الفرامل الخلفية','Rear brake pads'],i:'disc',al:'فحمات خلفية فرامل خلفية rear pads',life:L3(['20 ألف كم','20,000 km'],['35 ألف كم','35,000 km'],['50 ألف كم','50,000 km']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[110,180,290],inst:60},
 cal:{s:['كالبر الفرامل','Brake caliper'],n:['كالبر الفرامل (واحد)','Brake caliper (one)'],i:'disc',al:'كالبر كليبر ماسك فحمات caliper',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['7 سنوات','7 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[280,450,800],inst:120,shop:1},
 thm:{s:['ثرموستات','Thermostat'],n:['ثرموستات الحرارة','Engine thermostat'],i:'temp',al:'ثرموستات بلف حرارة thermostat',life:L3(['سنتين','2 years'],['4 سنوات','4 years'],['6 سنوات','6 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[70,130,240],inst:90,shop:1},
 wp:{s:['طرمبة الماء','Water pump'],n:['طرمبة ماء الرديتر','Coolant water pump'],i:'temp',al:'طرمبة ماء مضخة ماء water pump',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['8 سنوات','8 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[180,320,560],inst:180,shop:1},
 fan:{s:['مروحة الرديتر','Radiator fan'],n:['مروحة تبريد الرديتر','Radiator cooling fan'],i:'wind',al:'مروحة رديتر مراوح تبريد radiator fan',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['7 سنوات','7 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[220,380,700],inst:120,shop:1},
 hose:{s:['ليات الرديتر','Radiator hoses'],n:['ليات الرديتر (علوي وسفلي)','Radiator hoses (upper and lower)'],i:'temp',al:'ليات رديتر هوز خراطيم ماء hoses',life:L3(['سنتين','2 years'],['4 سنوات','4 years'],['6 سنوات','6 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[60,110,200],inst:80},
 coil:{s:['كويلات','Ignition coils'],n:['كويل الإشعال (واحد)','Ignition coil (one)'],i:'bolt',al:'كويل كويلات بوبينة ignition coil',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['8 سنوات','8 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[90,160,290],inst:40},
 gsk:{s:['وجه البلف','Valve cover gasket'],n:['جوان غطاء البلف (وجه البلف)','Valve cover gasket'],i:'engine',al:'وجه بلف جوان كفر بلف تسريب زيت gasket',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['7 سنوات','7 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[60,110,190],inst:150,shop:1},
 mnt:{s:['كراسي المكينة','Engine mounts'],n:['كراسي المكينة (طقم)','Engine mounts (set)'],i:'engine',al:'كراسي مكينة قواعد محرك رجة engine mounts',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['7 سنوات','7 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[250,420,750],inst:200,shop:1},
 clu:{s:['طقم كلتش','Clutch kit'],n:['طقم الكلتش (للقير العادي)','Clutch kit (manual gearbox)'],i:'cog',al:'كلتش دبرياج كلاتش clutch',life:L3(['60 ألف كم','60,000 km'],['100 ألف كم','100,000 km'],['150 ألف كم','150,000 km']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[650,1100,1900],inst:450,shop:1},
 gfl:{s:['فلتر القير','Gearbox filter'],n:['فلتر زيت القير الأوتوماتيك','Automatic gearbox filter'],i:'cog',al:'فلتر قير فلتر جير transmission filter',life:L3(['40 ألف كم','40,000 km'],['60 ألف كم','60,000 km'],['80 ألف كم','80,000 km']),war:L3(['شهر','1 month'],['3 أشهر','3 months'],['6 أشهر','6 months']),p:[70,120,210],inst:120,shop:1},
 gmt:{s:['كرسي القير','Gearbox mount'],n:['كرسي القير','Gearbox mount'],i:'cog',al:'كرسي قير قاعدة جير gearbox mount',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['7 سنوات','7 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[120,220,400],inst:150,shop:1},
 rshk:{s:['مساعدات خلفية','Rear shock absorbers'],n:['مساعدات خلفية (زوج)','Rear shock absorbers (pair)'],i:'shock',al:'مساعدات خلفية ممتص صدمات خلفي rear shocks',life:L3(['40 ألف كم','40,000 km'],['70 ألف كم','70,000 km'],['100 ألف كم','100,000 km']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[320,550,950],inst:200,shop:1},
 arm:{s:['مقصات','Control arms'],n:['مقص المقدمة (واحد)','Front control arm (one)'],i:'shock',al:'مقص مقصات عفشة كرسي مقص control arm',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['7 سنوات','7 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[180,320,600],inst:150,shop:1},
 tie:{s:['أطراف الدركسون','Tie rod ends'],n:['أطراف الدركسون (زوج)','Tie rod ends (pair)'],i:'shock',al:'اطراف دركسون رؤوس دركسون مسمار دركسون tie rod',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['7 سنوات','7 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[120,220,400],inst:150,shop:1},
 stb:{s:['جلب الميزان','Stabiliser links'],n:['جلب وروابط عمود التوازن (زوج)','Stabiliser links and bushes (pair)'],i:'shock',al:'جلب ميزان روابط توازن مسمار ميزان stabilizer link',life:L3(['سنتين','2 years'],['4 سنوات','4 years'],['6 سنوات','6 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[80,150,280],inst:100,shop:1},
 muf:{s:['دبة الشكمان','Muffler'],n:['دبة الشكمان الخلفية','Rear muffler'],i:'wind',al:'دبة شكمان علبة عادم muffler',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['8 سنوات','8 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[250,420,800],inst:120,shop:1},
 cat:{s:['دبة التلوث','Catalytic converter'],n:['دبة التلوث (الكتلايزر)','Catalytic converter'],i:'wind',al:'دبة تلوث كتلايزر كاتلايزر catalytic',life:L3(['5 سنوات','5 years'],['8 سنوات','8 years'],['10 سنوات','10 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[900,1600,3200],inst:200,shop:1},
 o2:{s:['حساس الأكسجين','Oxygen sensor'],n:['حساس الأكسجين (واحد)','Oxygen sensor (one)'],i:'bolt',al:'حساس اكسجين حساس شكمان o2 sensor',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['8 سنوات','8 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[150,260,480],inst:60},
 comp:{s:['كمبروسر المكيف','AC compressor'],n:['كمبروسر المكيف','AC compressor'],i:'ac',al:'كمبروسر كمبريسر ضاغط مكيف compressor',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['8 سنوات','8 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[900,1500,2800],inst:300,shop:1},
 cond:{s:['كوندنسر المكيف','AC condenser'],n:['كوندنسر المكيف (المكثف)','AC condenser'],i:'ac',al:'كوندنسر مكثف رديتر مكيف condenser',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['8 سنوات','8 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[350,600,1100],inst:200,shop:1},
 alt:{s:['دينمو','Alternator'],n:['دينمو الشحن','Alternator'],i:'bolt',al:'دينمو دينامو alternator',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['8 سنوات','8 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[450,800,1500],inst:150,shop:1},
 str:{s:['سلف','Starter motor'],n:['سلف التشغيل','Starter motor'],i:'bolt',al:'سلف ستارتر مارش starter',life:L3(['3 سنوات','3 years'],['5 سنوات','5 years'],['8 سنوات','8 years']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[380,650,1200],inst:150,shop:1},
 blb:{s:['لمبات الأنوار','Headlight bulbs'],n:['لمبات الأنوار الأمامية (زوج)','Headlight bulbs (pair)'],i:'bulb',al:'لمبات انوار لمبة امامية bulbs',life:L3(['سنة','1 year'],['سنتين','2 years'],['3 سنوات','3 years']),war:L3(['شهر','1 month'],['3 أشهر','3 months'],['6 أشهر','6 months']),p:[40,80,160],inst:30},
 bmp:{s:['صدام','Bumper'],n:['صدام أمامي أو خلفي','Front or rear bumper'],i:'paint',al:'صدام صدامات bumper',life:L3(['-','-'],['-','-'],['-','-']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[350,650,1400],inst:250,shop:1},
 hl:{s:['شمعة أمامية','Headlight unit'],n:['شمعة (فانوس) أمامية','Headlight unit'],i:'bulb',al:'شمعة فانوس سطب امامي headlight',life:L3(['-','-'],['-','-'],['-','-']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[300,600,1500],inst:100,shop:1},
 mir:{s:['مراية جانبية','Side mirror'],n:['مراية جانبية','Side mirror'],i:'car',al:'مراية مرايه جانبية mirror',life:L3(['-','-'],['-','-'],['-','-']),war:L3(['3 أشهر','3 months'],['6 أشهر','6 months'],['سنة','1 year']),p:[150,300,700],inst:60},
};
const TN=[['اقتصادي','Economy'],['متوسط','Mid range'],['أصلي','Genuine']];
const TD=[['يمشّي الحال بأقل سعر','Gets the job done for less'],['أفضل توازن بين السعر والعمر','Best balance of price and life'],['نفس قطعة المصنع بالضبط','The exact factory part']];
const TB=[['ماركة اقتصادية (مثال)','Economy brand (sample)'],['ماركة معروفة (مثال)','Known brand (sample)'],['قطعة الوكالة (مثال)','Dealer part (sample)']];

/* mode: tow = goes to the workshop (pickup or drop off), home = we come to you, part = choose a grade, sub = wash plan */
const S_=(k,ar,en,dar,den,p,i,mode,al)=>({k,n:[ar,en],d:[dar,den],p,i,mode,al:al||''});
const CATS=[
 {k:'periodic',n:['الصيانة الدورية','Routine service'],d:['زيت وفلاتر وسوائل، عندك بالبيت أو بالورشة','Oil, filters and fluids, at home or at the workshop'],i:'oil',items:[
  'oil',
  S_('per1','صيانة دورية كاملة','Full routine service','زيت وفلتر زيت وهواء ومكيف، مع فحص شامل','Oil, oil, air and cabin filters, plus a full check',390,'list','home','صيانة دورية سيرفس شامل service'),
  S_('per2','تغيير زيت القير','Gearbox oil change','زيت القير الأوتوماتيك أو العادي','Automatic or manual gearbox oil',350,'cog','tow','زيت قير زيت الجير ناقل الحركة transmission fluid'),
  S_('per3','تغيير ماء الرديتر','Coolant change','تفريغ وتعبئة سائل التبريد','Drain and refill the coolant',180,'temp','home','ماء رديتر سائل تبريد كولنت coolant'),
  S_('per4','تغيير زيت الفرامل','Brake fluid change','يحسّن الفرامل ويحميها من الرطوبة','Better, safer braking',150,'disc','home','زيت فرامل سائل فرامل brake fluid'),
  'air','acf','plug','belt']},
 {k:'tires',n:['الكفرات','Tyres'],d:['كفرات جديدة وترصيص وميزان، وبنشر عند البيت','New tyres, balancing, alignment and puncture repair'],i:'tire',items:[
  'tire',
  S_('tr1','ترصيص ووزن أذرعة','Balancing and wheel alignment','ترصيص الكفرات الأربعة ووزن الأذرعة (الميزانية)','Balance all four and align the wheels',160,'tire','tow','ترصيص ميزان ميزانية وزن وزن اذرعة وزن أذرعة وزن ادرعه اذرعه ادرعة alignment balancing'),
  S_('tr2','بنشر عند البيت','Puncture repair at home','نرقّع الكفر أو نركّب الاحتياط','We patch the tyre or fit the spare',60,'tire','home','بنشر بنشري رقعة كفر مبنشر puncture flat'),
  S_('tr3','تبديل أماكن الكفرات','Tyre rotation','يطوّل عمر الكفرات ويوزّع الاستهلاك','Spreads wear so tyres last longer',80,'repeat','home','تدوير كفرات تبديل كفرات rotation'),
  S_('tr4','تعبئة نيتروجين','Nitrogen fill','ضغط ثابت أكثر في حر جدة','Steadier pressure in the Jeddah heat',40,'wind','home','نيتروجين نتروجين هواء كفرات nitrogen')]},
 {k:'ac',n:['المكيف','Air conditioning'],d:['تعبئة فريون وفحص تسريب وتصليح','Gas refill, leak checks and repairs'],i:'ac',items:[
  S_('ac1','تعبئة فريون','AC gas refill','مع فحص الضغط والتسريب','With pressure and leak check',180,'ac','home','فريون فريون غاز مكيف تعبئة مكيف المكيف ما يبرد ac gas freon'),
  S_('ac2','فحص المكيف','AC check','نعرف ليش ما يبرد ونقولك السعر','We find why it is not cooling and quote you',99,'search','home','فحص مكيف ac check'),
  S_('ac3','تنظيف ثلاجة المكيف','AC evaporator clean','يشيل الريحة ويقوّي البرودة','Removes smells and cools better',250,'ac','tow','ثلاجة مكيف تنظيف مكيف ريحة evaporator'),
  S_('ac4','تصليح كمبروسر المكيف','AC compressor repair','بالورشة، والسعر بعد الفحص','At the workshop, priced after inspection',0,'cog','tow','كمبروسر كمبريسر ضاغط compressor'),
  'acf']},
 {k:'battery',n:['البطارية والكهرباء','Battery and electrics'],d:['بطارية جديدة عند بابك، واشتراك، وأعطال الكهرباء','A new battery at your door, jump starts and electrics'],i:'bat',items:[
  'bat',
  S_('el1','اشتراك بطارية (اشتراك كهرباء)','Jump start','السيارة ما تشتغل؟ نجيك ونشغّلها','Car will not start? We come and jump it',70,'bolt','home','اشتراك كهرباء اشتراك بطارية تشغيل jump start'),
  S_('el2','فحص كهرباء السيارة','Electrical diagnosis','الدينمو والسلف والأسلاك','Alternator, starter and wiring',120,'bolt','home','كهرباء كهربائي دينمو سلف electrical'),
  S_('el3','تصليح الدينمو أو السلف','Alternator or starter repair','بالورشة، والسعر بعد الفحص','At the workshop, priced after inspection',0,'bolt','tow','دينمو دينامو سلف ستارتر alternator starter'),
  S_('el4','تصليح الأنوار','Lights repair','الأنوار الأمامية والخلفية والإشارات','Headlights, tail lights and indicators',90,'bulb','home','انوار اضاءة لمبة اشارات lights')]},
 {k:'inspect',n:['الفحص','Inspections'],d:['فحص بالورشة، أو فاحص متنقل يجيك لين بيتك','At the workshop, or a mobile inspector who comes to your home'],i:'search',items:[
  S_('in5','فحص متنقل','Mobile inspection','فاحص يجيك لين بيتك ويفحص السيارة كاملة، ويعطيك تقرير','An inspector comes to your home, checks the whole car and gives you a report',249,'search','home','فحص متنقل فاحص متنقل فاحص يجي البيت فحص بالبيت فحص عند البيت mobile inspection inspector'),
  S_('in6','فحص شامل بالورشة','Full workshop inspection','نشيلها بالسطحة للورشة ونفحصها كاملة، ونقولك وش فيها قبل أي شغل','We tow it to the workshop, check it fully and tell you what is wrong before any work',149,'list','tow','فحص ورشة فحص بالورشة فحص شامل workshop inspection'),
  S_('in1','فحص كمبيوتر','Computer diagnostic','نقرأ أعطال السيارة ونشرحها لك','We read the fault codes and explain them',99,'search','home','فحص كمبيوتر كمبيوتر لمبة الطبلون obd diagnostic'),
  S_('in2','فحص قبل الشراء','Pre-purchase inspection','تشتري سيارة مستعملة؟ نفحصها لك كاملة بتقرير','Buying used? A full check with a report',299,'list','home','فحص قبل الشراء فحص سيارة مستعملة شراء سيارة pre purchase'),
  S_('in3','تجهيز للفحص الدوري','Periodic inspection prep','نجهّزها قبل موعد الفحص الدوري ونصلّح اللي يوقفها','We get it ready for the official inspection',199,'shield','tow','الفحص الدوري فحص دوري موعد الفحص mvpi inspection'),
  S_('in4','فحص قبل السفر','Pre-trip check','كفرات وزيوت وفرامل ومكيف قبل الطريق','Tyres, fluids, brakes and AC before a road trip',149,'road','home','فحص سفر قبل السفر طريق road trip')]},
 {k:'mech',n:['الميكانيكا','Mechanical repair'],d:['مكينة وقير ومقدمة وفرامل، بالورشة','Engine, gearbox, suspension and brakes, at the workshop'],i:'engine',items:[
  S_('me1','تصليح المكينة','Engine repair','تسريب زيت، صوت، ضعف عزم، أو حرارة','Leaks, noises, low power or overheating',0,'engine','tow','مكينة محرك ماكينة تسريب زيت engine'),
  S_('me2','تصليح القير','Gearbox repair','القير يتأخر أو ينتع أو فيه صوت','Slipping, jerking or noisy gearbox',0,'cog','tow','قير جير ناقل حركة يرفس ينتع gearbox transmission'),
  S_('me3','المقدمة والمساعدات','Suspension and steering','صوت طقطقة، رجّة، أو الدركسون ثقيل','Knocking, shaking or heavy steering',0,'shock','tow','مقدمة عفشة مساعدات دركسون طقطقة suspension steering'),
  S_('me4','الفرامل كاملة','Brake service','فحمات وهوبات وسائل الفرامل','Pads, discs and brake fluid',250,'disc','tow','فرامل بريك صوت فرامل brakes'),
  S_('me5','الحرارة والرديتر','Overheating and radiator','السيارة تسخن أو تفقد ماء','Running hot or losing coolant',0,'temp','tow','حرارة تسخين ترفع حرارة رديتر overheating'),
  S_('me6','الشكمان (العادم)','Exhaust','صوت عالي أو ريحة عادم','Loud exhaust or fumes',0,'wind','tow','شكمان عادم دبة exhaust muffler'),
  'shk','rad','disc']},
 {k:'body',n:['السمكرة والدهان','Body and paint'],d:['طعجات وخدوش وصدامات وحوادث','Dents, scratches, bumpers and accident repair'],i:'paint',items:[
  S_('bd1','سمكرة خفيفة بدون رش','Paintless dent repair','نعدّل الطعجات البسيطة عند بيتك','We pull out small dents at your home',150,'wrench','home','سمكرة طعجة طعجات بدون رش بدون دهان pdr dent'),
  S_('bd2','إزالة الخدوش','Scratch removal','تلميع موضعي للخدوش الخفيفة','Local polish for light scratches',120,'spark','home','خدوش خدش شخط scratch'),
  S_('bd3','تصليح ورش الصدام','Bumper repair and paint','شروخ أو خدوش عميقة في الصدام','Cracks or deep scratches on a bumper',450,'paint','tow','صدام صدامات رش صدام bumper'),
  S_('bd4','دهان قطعة كاملة','Full panel paint','باب أو رفرف أو كبوت، بنفس لون المصنع','A door, fender or bonnet, factory colour',600,'paint','tow','دهان رش صبغ بخاخ باب رفرف كبوت paint'),
  S_('pnt','بوية كاملة أو تغيير لون','Full paint or colour change','رش السيارة كاملة، وتختار ورشة تخلّص معاملاتك أو بوية بس','Full respray; pick a workshop that handles paperwork, or paint only',0,'paint','tow','بوية بويه رش كامل صبغ تغيير لون دوكو paint respray colour change'),
  S_('bd5','إصلاح حادث','Accident repair','نستلم مع تقرير الحادث، والسعر بعد الفحص','We take the accident report and quote after inspection',0,'alert','tow','حادث حوادث صدمة تقرير نجم accident')]},
 {k:'wash',n:['الغسيل والعناية','Wash and detailing'],d:['نجي لين بيتك، حتى آخر الليل','We come to your home, even late at night'],i:'wash',tint:'sky',items:[
  S_('w1','غسيل خارجي','Exterior wash','البدي والكفرات والزجاج','Body, tyres and glass',39,'wash','home','غسيل خارجي غسيل سيارة wash'),
  S_('w2','غسيل شامل داخلي وخارجي','Full wash, inside and out','مع المقاعد والطبلون والدعاسات','Seats, dashboard and mats included',69,'spark','home','غسيل شامل داخلي full wash'),
  S_('w5','تنظيف داخلي عميق','Interior deep clean','تنظيف المقاعد والسقف والأرضية بالبخار','Steam clean of seats, roof and floor',249,'seat','home','تنظيف داخلي عميق ديتيلنق مقاعد بخار detailing'),
  S_('w6','غسيل مكينة','Engine bay clean','تنظيف آمن لمكينة السيارة','Safe clean of the engine bay',89,'engine','home','غسيل مكينة غسيل محرك engine wash'),
  S_('w3','تلميع','Polish','يرجّع لمعة السيارة','Brings back the shine',199,'spark','home','تلميع بوليش polish'),
  S_('w7','اشتراك الغسيل الشهري','Monthly wash plan','غسلات بسعر ثابت كل شهر','Washes at a fixed price every month',109,'repeat','sub','اشتراك غسيل اشتراك شهري subscription')]},
 {k:'protect',n:['الحماية والتظليل','Protection and tint'],d:['تظليل ونانو سيراميك وأفلام حماية','Tint, ceramic coating and protection film'],i:'shield',items:[
  S_('pr1','تظليل','Window tint','عازل حراري بنسبة مسموحة نظاماً','Heat-blocking tint at a legal shade',350,'sun','tow','تظليل عازل حراري تضليل فلم زجاج tint'),
  S_('pr2','نانو سيراميك','Ceramic coating','حماية ولمعة تدوم سنين (مثال)','Shine and protection for years (sample)',1200,'shield','tow','نانو سيراميك نانو سراميك ceramic coating'),
  S_('pr3','فيلم حماية (PPF)','Paint protection film','حماية الصبغ من الحصى والخدوش','Shields paint from stones and scratches',2500,'film','tow','حماية ppf فيلم حماية بلاستك حماية الصبغ'),
  S_('pr4','حماية الزجاج الأمامي','Windshield film','يقلل كسر الزجاج من الحصى','Helps the windshield survive stones',450,'film','tow','حماية زجاج امامي windshield'),
  S_('pr5','حماية داخلية','Interior protection','للجلد والطبلون من الشمس','For leather and dashboard against sun',299,'seat','home','حماية جلد طبلون interior')]},
 {k:'acc',n:['الإكسسوارات والتركيب','Accessories and installs'],d:['نركّبها لك عند بابك','Installed at your door'],i:'spark',items:[
  S_('a1','كاميرا داش كام','Dash cam','أمامية وخلفية، مع التركيب','Front and rear, installed',249,'cam','home','داش كام كاميرا dash cam'),
  S_('a2','إضاءة ليد','LED lights','لمبات أمامية وإضاءة داخلية','Headlight bulbs and interior lights',149,'bulb','home','ليد اضاءة لمبات led'),
  S_('a3','سماعات ونظام صوت','Speakers and sound system','سماعات أبواب أو مضخم صوت','Door speakers or an amplifier',399,'spk','home','سماعات صوت مضخم سب ووفر speakers'),
  S_('a4','شاشة كاربلاي وأندرويد','CarPlay and Android screen','شاشة كبيرة مع آبل كاربلاي وأندرويد أوتو','A big screen with Apple CarPlay and Android Auto',699,'screen','home','شاشة كاربلاي اندرويد carplay android auto'),
  S_('a5','حساسات وكاميرا خلفية','Parking sensors and camera','تنبيه بالصوت وصورة واضحة وأنت ترجع','Beeps and a clear view when reversing',299,'cam','home','حساسات كاميرا خلفية ريوس parking sensors'),
  S_('a6','دعاسات جانبية','Side steps','للسيارات العالية والجيبات','For SUVs and trucks',550,'steps','home','دعاسات جانبية درج سلم side steps'),
  S_('a7','كفرات مقاعد ودعاسات','Seat covers and mats','على مقاس سيارتك','Made to fit your car',249,'seat','home','كفرات مقاعد تلبيس مقاعد دعاسات أرضية seat covers mats'),
  S_('a8','جهاز تتبع GPS','GPS tracker','تعرف وين سيارتك من جوالك','See where your car is from your phone',199,'pin','home','تتبع جي بي اس gps tracker')]},
 {k:'road',n:['خدمات الطريق','Roadside help'],d:['سطحة، بنزين، فتح سيارة، وكفر احتياط','Tow, fuel, lockout and spare tyre'],i:'tow',items:[
  S_('rd1','سطحة نقل فقط','Tow only','ننقل سيارتك لأي مكان داخل جدة','We move your car anywhere in Jeddah',150,'tow','tow','سطحة سطحه ونش نقل سيارة tow truck'),
  'el1',
  S_('rd2','توصيل بنزين','Fuel delivery','خلص البنزين؟ نجيب لك لين مكانك','Out of fuel? We bring it to you',60,'fuel','home','بنزين وقود خلص البنزين fuel'),
  S_('rd3','فتح السيارة','Car lockout','نسيت المفتاح داخل السيارة؟','Keys locked inside?',120,'key','home','فتح سيارة مفتاح نسيت المفتاح lockout'),
  S_('rd4','تركيب الكفر الاحتياط','Spare tyre change','نركّب الاحتياط مكان المبنشر','We fit your spare in place of the flat',50,'tire','home','احتياط سبير كفر احتياطي spare'),
  S_('rd5','تعبئة هواء الكفرات','Tyre air fill','نجيك ونعبّي هواء الكفرات ونضبط الضغط','We come and set your tyre pressure',35,'tire','home','هواء كفر تعبئة هواء ضغط الكفر نفس tyre air pressure')]}
];


/* Each service's own problems (iss) and its own parts and related services (parts). */
const FIX={
 me1:{iss:[['تسريب زيت','Oil leak'],['صوت طقطقة من المكينة','Ticking or knocking from the engine'],['المكينة ترجف','Engine shaking'],['ضعف بالعزم','Low power'],['دخان من الشكمان','Smoke from the exhaust'],['لمبة المكينة شغالة','Check engine light on']],parts:['oil','plug','coil','belt','gsk','mnt']},
 me2:{iss:[['القير يتأخر بالتعشيق','Slow to engage gear'],['ينتع وقت التبديل','Jerks when shifting'],['صوت من القير','Noise from the gearbox'],['تسريب زيت قير','Gearbox oil leak'],['لمبة القير شغالة','Gearbox warning light'],['السيارة ما تمشي','Car will not move']],parts:['per2','gfl','gmt','clu']},
 me3:{iss:[['طقطقة بالمطبات','Knocking over bumps'],['رجّة بالدركسون','Steering wheel shakes'],['الدركسون ثقيل','Heavy steering'],['السيارة تسحب لجهة','Pulls to one side'],['صوت وقت اللف','Noise when turning'],['السيارة مايلة','Car leans or sits low']],parts:['shk','rshk','arm','tie','stb','tr1']},
 me4:{iss:[['صفير وقت الفرامل','Squeal when braking'],['صوت حديد على حديد','Grinding metal sound'],['رجّة وقت الفرامل','Shaking when braking'],['الفرامل ضعيفة','Weak brakes'],['الدعسة تنزل لتحت','Soft brake pedal'],['لمبة الفرامل شغالة','Brake warning light']],parts:['bf','brp','disc','cal','per4']},
 me5:{iss:[['الحرارة ترتفع','Temperature goes up'],['ماء الرديتر ينقص','Losing coolant'],['تسريب ماء تحت السيارة','Water leaking under the car'],['دخان من الكبوت','Steam from the bonnet'],['مروحة الرديتر ما تشتغل','Radiator fan not working'],['المكيف يوقف لما تسخن','AC stops when it runs hot']],parts:['rad','thm','wp','fan','hose','per3']},
 me6:{iss:[['صوت الشكمان عالي','Loud exhaust'],['ريحة عادم داخل السيارة','Exhaust smell inside'],['دخان أسود أو أبيض','Black or white smoke'],['طقطقة تحت السيارة','Rattling under the car'],['لمبة المكينة شغالة','Check engine light on']],parts:['muf','cat','o2']},
 per2:{iss:[['القير يتأخر','Gearbox is slow'],['ما غيّرته من زمان','Not changed in a long time'],['لون الزيت غامق','Oil looks dark'],['تسريب زيت قير','Gearbox oil leak']],parts:['gfl','gmt']},
 tr1:{iss:[['السيارة تسحب لجهة','Pulls to one side'],['الدركسون مو مستقيم','Steering wheel off centre'],['رجّة على السرعة','Shaking at speed'],['الكفرات تاكل من جهة','Uneven tyre wear']],parts:['tire','tie','arm']},
 ac3:{iss:[['ريحة من المكيف','Smell from the AC'],['الهوا ضعيف','Weak airflow'],['يبرد شوي','Cools a little'],['غبار يطلع من الفتحات','Dust from the vents']],parts:['acf','cond','ac1']},
 ac4:{iss:[['المكيف ما يبرد أبد','AC not cooling at all'],['صوت من الكمبروسر','Noise from the compressor'],['يبرد ويوقف','Cools then stops'],['تسريب فريون','Gas leak']],parts:['comp','cond','belt','ac1']},
 el3:{iss:[['السيارة ما تشتغل','Car will not start'],['البطارية تفضى بسرعة','Battery drains fast'],['لمبة البطارية شغالة','Battery warning light'],['تكتكة وقت التشغيل','Clicking when starting'],['الأنوار تضعف','Lights go dim']],parts:['alt','str','bat','belt']},
 in3:{iss:[['لمبات محروقة','Bulbs out'],['الكفرات ماكلة','Worn tyres'],['الفرامل ضعيفة','Weak brakes'],['دخان من الشكمان','Smoke from the exhaust'],['رفضوها بالفحص قبل','Failed inspection before']],parts:['blb','wip','bf','tire','o2']},
 bd3:{iss:[['شرخ بالصدام','Cracked bumper'],['خدوش عميقة','Deep scratches'],['الصدام مفكوك','Bumper loose'],['الصبغ مقشّر','Peeling paint']],parts:['bmp','bd2']},
 bd4:{paper:1,iss:[['خدوش عميقة','Deep scratches'],['صدأ','Rust'],['اللون باهت','Faded paint'],['ضربة خفيفة','Light dent']],parts:['bd1','bd2']},
 pnt:{paper:1,iss:[['رش كامل بنفس اللون','Full respray, same colour'],['تغيير اللون','Colour change'],['بوية بعد حادث','Paint after an accident'],['اللون باهت أو مقشّر','Faded or peeling paint']],parts:['bd2','pr2']},
 bd5:{paper:1,iss:[['صدمة أمامية','Front impact'],['صدمة خلفية','Rear impact'],['صدمة جانبية','Side impact'],['عندي تقرير حادث','I have an accident report']],parts:['bmp','hl','mir','rad']},
 rd1:{iss:[['السيارة ما تشتغل','Car will not start'],['بعد حادث','After an accident'],['كفر مبنشر بدون احتياط','Flat tyre, no spare'],['نقل لبيت أو ورشة','Move to a home or workshop']],parts:['el1','rd4']},
 pr1:{q:1,iss:[['عازل حرارة قوي','Strong heat block'],['خصوصية أكثر','More privacy'],['شيل التظليل القديم','Remove old tint'],['الزجاج الأمامي بعد','Windshield too']],parts:['pr4','pr5']},
 pr2:{q:1,iss:[['البدي كامل','Whole body'],['الزجاج بعد','Glass too'],['الجنوط بعد','Wheels too'],['سيارة جديدة','New car']],parts:['w3','pr3']},
 pr3:{q:1,iss:[['الواجهة الأمامية بس','Front end only'],['السيارة كاملة','Whole car'],['مطفي (مات)','Matte finish'],['لامع','Gloss finish']],parts:['pr2','pr4']},
 pr4:{q:1,iss:[['حماية من الحصى','Stone protection'],['عازل حرارة','Heat block'],['سفر كثير','Lots of highway driving']],parts:['pr1','pr3']}
};

/* Guided check for people who don't know cars: where (zone), what they notice, when (for sounds).
   zi points to the matching problem in ZONES (or null). r is a typical repair range (samples). warn: don't drive it. */
const DSYM=[
 {k:'sound',i:'vol',n:['صوت','A sound']},{k:'vib',i:'shock',n:['رجفة أو رجّة','Shaking']},
 {k:'smell',i:'wind',n:['ريحة','A smell']},{k:'leak',i:'drop',n:['تسريب تحت السيارة','A leak under the car']},
 {k:'light',i:'alert',n:['لمبة في الطبلون','A dashboard light']}];
const DWHEN=[
 {k:'brake',i:'disc',n:['مع الفرامل','When braking']},{k:'turn',i:'tire',n:['وقت اللف','When turning']},
 {k:'drive',i:'road',n:['وقت المشي أو المطبات','When driving or over bumps']},{k:'idle',i:'engine',n:['والسيارة واقفة شغالة','Parked with the engine on']}];
const ALLZ=['front','mid','rear'];
const DIAG=[
 {z:['front'],s:'sound',w:['brake'],zi:0,snd:'squeal',n:['صفير حاد مع الفرامل','Sharp squeal when braking'],c:['فحمات الفرامل الأمامية قربت تخلص','Front brake pads are wearing out'],v:['فحص وتغيير فحمات الفرامل','Brake pad check and change'],r:[200,450]},
 {z:['front'],s:'sound',w:['brake'],zi:1,snd:'grind',n:['حديد يحك في حديد','Metal grinding'],c:['الفحمات خلصت والحديد يحك في الهوب','Pads are gone and metal rubs the discs'],v:['تغيير الفحمات وخرط أو تغيير الهوبات','New pads, and skim or replace the discs'],r:[350,800],warn:1},
 {z:['rear'],s:'sound',w:['brake'],zi:0,snd:'squeal',n:['صفير من ورا مع الفرامل','Squeal from the back when braking'],c:['فحمات الفرامل الخلفية قربت تخلص','Rear brake pads are wearing out'],v:['فحص وتغيير الفحمات الخلفية','Rear pad check and change'],r:[180,400]},
 {z:['front'],s:'sound',w:['idle','drive'],zi:2,snd:'knock',n:['طقطقة سريعة من المكينة','Fast ticking from the engine'],c:['زيت المكينة ناقص أو الصبابات تحتاج ضبط','Low engine oil or valves need adjusting'],v:['فحص المكينة والزيت','Engine and oil check'],r:[300,2500]},
 {z:['front'],s:'sound',w:['idle','turn'],zi:3,snd:'belt',n:['صرير عالي يطلع وينطفي','High screech that comes and goes'],c:['سير المكينة مرتخي أو قديم','The engine belt is loose or worn'],v:['تغيير سير المكينة','Engine belt change'],r:[120,350]},
 {z:['front'],s:'sound',w:['drive'],zi:4,snd:'clunk',n:['طقة بالمطبات','Knock over bumps'],c:['مساعدات أو مقصات أمامية تعبانة','Worn front shocks or control arms'],v:['فحص المقصات والمساعدات','Suspension check'],r:[250,900]},
 {z:['front'],s:'sound',w:['turn'],zi:5,snd:'whine',n:['صوت وقت ما تلف الدركسون','Noise as you turn the wheel'],c:['مضخة الدركسون أو عكوس الكفرات','Power steering pump or CV joints'],v:['فحص الدركسون والعكوس','Steering and CV joint check'],r:[200,700]},
 {z:['mid'],s:'sound',w:['drive'],zi:0,snd:'thud',n:['دقة مع تبديل القير','A thud when it changes gear'],c:['القير يحتاج فحص أو تغيير زيت','The gearbox needs a check or fluid change'],v:['فحص القير','Gearbox check'],r:[400,3500]},
 {z:['mid'],s:'sound',w:['drive'],zi:1,snd:'hum',n:['هدير يزيد مع السرعة','Hum that rises with speed'],c:['رمان بلي أو العادم','Wheel bearing or exhaust'],v:['فحص الرمان بلي والعادم','Bearing and exhaust check'],r:[250,900]},
 {z:['mid'],s:'sound',w:['idle','drive'],zi:2,snd:'rattle',n:['خشخشة من تحت','Rattle underneath'],c:['درع العادم أو قطعة مفكوكة تحت السيارة','Exhaust shield or a loose part underneath'],v:['فحص أسفل السيارة','Underbody check'],r:[150,500]},
 {z:['rear'],s:'sound',w:['drive'],zi:1,snd:'clunk',n:['طقة من ورا بالمطبات','Knock at the back over bumps'],c:['مساعدات خلفية تعبانة','Worn rear shocks'],v:['فحص المساعدات الخلفية','Rear suspension check'],r:[300,1000]},
 {z:['rear'],s:'sound',w:['drive'],zi:2,snd:'hum',n:['هدير من الكفر الخلفي','Hum from a rear wheel'],c:['رمان بلي خلفي','Rear wheel bearing'],v:['فحص وتغيير الرمان بلي','Bearing check and change'],r:[250,700]},
 {z:['rear'],s:'sound',w:['idle','drive'],zi:3,snd:'rattle',n:['خشخشة من ورا','Rattle at the back'],c:['العادم أو شي مفكوك ورا','Exhaust or something loose at the back'],v:['فحص العادم','Exhaust check'],r:[100,300]},
 {z:['front'],s:'vib',n:['الدركسون يرجف على السرعة','Steering wheel shakes at speed'],c:['الكفرات تحتاج ترصيص ووزن','Wheels need alignment and balancing'],v:['ترصيص ووزن أذرعة','Wheel alignment and balancing'],r:[80,200]},
 {z:['front'],s:'vib',n:['رجّة وقت الفرامل','Shaking when braking'],c:['هوبات الفرامل معوجة','Warped brake discs'],v:['خرط أو تغيير الهوبات','Skim or replace the discs'],r:[200,600]},
 {z:['front','mid'],s:'vib',n:['السيارة ترجف وهي واقفة','Car shakes while parked'],c:['كراسي المكينة أو البواجي','Engine mounts or spark plugs'],v:['فحص كراسي المكينة والبواجي','Engine mount and plug check'],r:[200,900]},
 {z:['mid'],s:'vib',zi:3,n:['رجّة على السرعة من الوسط','Shaking at speed from the middle'],c:['عمود الدوران أو وزن الكفرات','Driveshaft or wheel balance'],v:['فحص عمود الدوران والوزن','Driveshaft and balance check'],r:[150,600]},
 {z:['rear'],s:'vib',n:['رجّة من ورا على السرعة','Shaking from the back at speed'],c:['الكفرات الخلفية تحتاج وزن','Rear wheels need balancing'],v:['وزن الكفرات','Wheel balancing'],r:[60,150]},
 {z:['front'],s:'smell',n:['ريحة زيت محروق','Burning oil smell'],c:['تسريب زيت على المكينة','Oil leaking onto the engine'],v:['فحص تسريب الزيت','Oil leak check'],r:[150,800]},
 {z:['front'],s:'smell',n:['ريحة حلوة من قدام','Sweet smell from the front'],c:['تسريب ماء الرديتر','Coolant leak'],v:['فحص الرديتر والتبريد','Radiator and cooling check'],r:[150,900]},
 {z:['front','mid','rear'],s:'smell',n:['ريحة بنزين','Fuel smell'],c:['تسريب في خط البنزين','A fuel line leak'],v:['فحص خطوط البنزين','Fuel line check'],r:[150,700],warn:1},
 {z:['mid'],s:'smell',n:['ريحة حريق من تحت','Burning smell underneath'],c:['الكلتش أو فرامل اليد علقانة','Clutch or a stuck handbrake'],v:['فحص الكلتش وفرامل اليد','Clutch and handbrake check'],r:[150,1500]},
 {z:['rear'],s:'smell',n:['ريحة عادم قوية','Strong exhaust smell'],c:['شرخ في العادم','A crack in the exhaust'],v:['فحص العادم','Exhaust check'],r:[150,600]},
 {z:['front'],s:'leak',n:['سائل بني أو أسود','Brown or black fluid'],c:['تسريب زيت المكينة','Engine oil leak'],v:['فحص تسريب الزيت','Oil leak check'],r:[150,800]},
 {z:['front'],s:'leak',n:['سائل أخضر أو وردي','Green or pink fluid'],c:['تسريب ماء الرديتر','Coolant leak'],v:['فحص الرديتر والتبريد','Radiator and cooling check'],r:[150,900]},
 {z:['front','mid'],s:'leak',n:['ماء شفاف بدون ريحة','Clear water, no smell'],c:['غالباً ماء المكيف، وهذا طبيعي','Usually water from the AC, which is normal'],v:['فحص سريع للاطمئنان','A quick check for peace of mind'],r:[0,0],ok:1},
 {z:['mid'],s:'leak',n:['سائل أحمر','Red fluid'],c:['تسريب زيت القير','Gearbox fluid leak'],v:['فحص القير والتسريب','Gearbox and leak check'],r:[200,900]},
 {z:['rear','front'],s:'leak',n:['سائل زيتي عند الكفر','Oily fluid by a wheel'],c:['تسريب زيت الفرامل','Brake fluid leak'],v:['فحص الفرامل','Brake check'],r:[150,600],warn:1},
 {z:ALLZ,s:'light',li:'engine',n:['المكينة','Check engine'],c:['حساس أو عطل يحتاج فحص كمبيوتر','A sensor or fault that needs a computer scan'],v:['فحص كمبيوتر','Computer diagnostic'],r:[100,1500]},
 {z:ALLZ,s:'light',li:'oil',n:['الزيت','Oil pressure'],c:['ضغط الزيت ناقص','Low oil pressure'],v:['فحص الزيت والمكينة','Oil and engine check'],r:[100,2500],warn:1},
 {z:ALLZ,s:'light',li:'temp',n:['الحرارة','Engine temperature'],c:['المكينة تسخن','The engine is overheating'],v:['فحص التبريد والرديتر','Cooling system check'],r:[150,1500],warn:1},
 {z:ALLZ,s:'light',li:'bat',n:['البطارية','Battery'],c:['الدينمو أو البطارية','Alternator or battery'],v:['فحص الدينمو والبطارية','Alternator and battery check'],r:[150,900]},
 {z:ALLZ,s:'light',li:'brake',n:['الفرامل','Brakes'],c:['زيت الفرامل ناقص أو فرامل اليد مرفوعة','Low brake fluid or the handbrake is on'],v:['فحص الفرامل','Brake check'],r:[100,700],warn:1},
 {z:ALLZ,s:'light',li:'abs',n:['ABS','ABS'],c:['حساس ABS أو وحدته، والفرامل العادية غالباً تشتغل','An ABS sensor or unit; normal brakes usually still work'],v:['فحص نظام ABS','ABS check'],r:[150,900]},
 {z:ALLZ,s:'light',li:'tpms',n:['ضغط الكفرات','Tyre pressure'],c:['كفر ضغطه ناقص أو فيه بنشر','A tyre is low or has a puncture'],v:['فحص الكفرات والهواء','Tyre and pressure check'],r:[30,400]},
 {z:ALLZ,s:'light',li:'airbag',n:['الإيرباق','Airbag'],c:['عطل في نظام الإيرباق أو حساس الكرسي','A fault in the airbag system or a seat sensor'],v:['فحص نظام الإيرباق','Airbag system check'],r:[150,1200]},
 {z:ALLZ,s:'light',li:'steer',n:['الدركسون','Power steering'],c:['نظام الدركسون الكهربائي أو زيته','The power steering system or its fluid'],v:['فحص الدركسون','Steering check'],r:[150,1500],warn:1},
 {z:ALLZ,s:'light',li:'esc',n:['التحكم بالثبات','Stability control'],c:['حساس الثبات أو ABS، ولو تومض وقت الزلق فهذا طبيعي','A stability or ABS sensor; flashing on a slippery road is normal'],v:['فحص حساسات الثبات','Stability sensor check'],r:[150,900]},
 {z:ALLZ,s:'light',li:'fuel',n:['البنزين','Low fuel'],c:['البنزين قرب يخلص','Fuel is running low'],v:['عبّي بنزين، ولو ما طفت نفحص العوامة','Fill up; if it stays on we check the fuel sender'],r:[0,0],ok:1},
 {z:ALLZ,s:'light',li:'glow',n:['شمعات الديزل','Diesel glow plug'],c:['لو تطلع ثواني مع التشغيل وتطفى فهذا طبيعي، ولو ترمش فشمعات الديزل فيها عطل','A few seconds at start-up is normal; if it flashes, the glow plugs have a fault'],v:['فحص شمعات الديزل','Glow plug check'],r:[150,800]},
 {z:ALLZ,s:'light',li:'trans',n:['حرارة القير','Gearbox temperature'],c:['زيت القير حار أو ناقص','Gearbox fluid is hot or low'],v:['فحص القير وزيته','Gearbox and fluid check'],r:[200,2500],warn:1},
 {z:ALLZ,s:'light',li:'pads',n:['تآكل الفحمات','Brake pad wear'],c:['فحمات الفرامل قربت تخلص','Brake pads are nearly worn out'],v:['تغيير فحمات الفرامل','Brake pad change'],r:[200,500]},
 {z:ALLZ,s:'light',more:1,li:'master',n:['تنبيه عام','Master warning'],c:['تنبيه عام، وغالباً معه رسالة في شاشة الطبلون','A general warning, usually with a message on the dash screen'],v:['فحص كمبيوتر','Computer diagnostic'],r:[100,800]},
 {z:ALLZ,s:'light',more:1,li:'service',n:['موعد الصيانة','Service due'],c:['موعد الصيانة الدورية','Your regular service is due'],v:['صيانة دورية وتغيير زيت','Regular service and oil change'],r:[150,500]},
 {z:ALLZ,s:'light',more:1,li:'coolant',n:['ماء الرديتر','Coolant level'],c:['ماء الرديتر ناقص','Coolant is low'],v:['فحص وتعبئة ماء الرديتر','Coolant check and top-up'],r:[50,600]},
 {z:ALLZ,s:'light',more:1,li:'washer',n:['ماء المساحات','Washer fluid'],c:['ماء المساحات ناقص','Washer fluid is low'],v:['تعبئة ماء المساحات','Washer fluid top-up'],r:[0,0],ok:1},
 {z:ALLZ,s:'light',more:1,li:'bulb',n:['لمبة محترقة','Bulb out'],c:['لمبة من أنوار السيارة محترقة','One of the car lights is out'],v:['تغيير اللمبة','Bulb change'],r:[30,250]},
 {z:ALLZ,s:'light',more:1,li:'key',n:['المفتاح','Key'],c:['بطارية الريموت ضعيفة أو المفتاح بعيد','Weak key battery or the key is out of range'],v:['تغيير بطارية الريموت','Key battery change'],r:[20,100]},
 {z:ALLZ,s:'light',more:1,li:'security',n:['منع السرقة','Immobiliser'],c:['السيارة ما تعرّفت على المفتاح','The car does not recognise the key'],v:['فحص المفتاح ونظام منع السرقة','Key and immobiliser check'],r:[100,900]},
 {z:ALLZ,s:'light',more:1,li:'epc',n:['EPC','EPC'],c:['عطل في دواسة البنزين أو البوابة','A fault in the throttle or accelerator pedal'],v:['فحص كمبيوتر','Computer diagnostic'],r:[150,1200]},
 {z:ALLZ,s:'light',more:1,li:'dpf',n:['فلتر الديزل','Diesel filter'],c:['فلتر عادم الديزل مسدود','The diesel exhaust filter is clogged'],v:['تنظيف فلتر الديزل','Diesel filter clean'],r:[200,1500]},
 {z:ALLZ,s:'light',more:1,li:'adblue',n:['AdBlue','AdBlue'],c:['سائل AdBlue ناقص','AdBlue fluid is low'],v:['تعبئة AdBlue','AdBlue top-up'],r:[50,150]},
 {z:ALLZ,s:'light',more:1,li:'lane',n:['مساعد المسار','Lane assist'],c:['حساس مساعد المسار أو الكاميرا','The lane assist sensor or camera'],v:['فحص الحساسات والكاميرا','Sensor and camera check'],r:[100,800]},
 {z:ALLZ,s:'light',more:1,li:'belt',n:['حزام الأمان','Seat belt'],c:['حزام الأمان مو مربوط','A seat belt is not fastened'],v:['اربط الحزام، ولو ما طفت نفحص الحساس','Fasten it; if it stays on we check the sensor'],r:[0,0],ok:1},
 {z:ALLZ,s:'light',more:1,li:'door',n:['باب مفتوح','Door open'],c:['باب أو الشنطة مو مسكّرة زين','A door or the boot is not fully closed'],v:['سكّر الأبواب، ولو ما طفت نفحص الحساس','Close them; if it stays on we check the sensor'],r:[0,0],ok:1},
 {z:ALLZ,s:'light',more:1,li:'high',n:['الأنوار العالية','High beam'],c:['الأنوار العالية شغالة، وهذي لمبة عادية','High beams are on; this light is normal'],v:['ما يحتاج شي','Nothing needed'],r:[0,0],ok:1},
 {z:ALLZ,s:'light',more:1,li:'fog',n:['أنوار الضباب','Fog lights'],c:['أنوار الضباب شغالة، وهذي لمبة عادية','Fog lights are on; this light is normal'],v:['ما يحتاج شي','Nothing needed'],r:[0,0],ok:1},
 {z:ALLZ,s:'light',more:1,li:'cruise',n:['مثبت السرعة','Cruise control'],c:['مثبت السرعة شغال، وهذي لمبة عادية','Cruise control is on; this light is normal'],v:['ما يحتاج شي','Nothing needed'],r:[0,0],ok:1},
 {z:ALLZ,s:'light',more:1,li:'eco',n:['وضع التوفير','Eco mode'],c:['وضع التوفير شغال، وهذي لمبة عادية','Eco mode is on; this light is normal'],v:['ما يحتاج شي','Nothing needed'],r:[0,0],ok:1}];
/* Repair flow: where is the problem? Each problem has a sample sound type and a typical repair range (samples). */
const INSPECT=149;
const ZONES=[
 {k:'front',n:['المقدمة','Front'],i:'car',iss:[
  {n:['صفير الفرامل','Brake squeal'],snd:'squeal',r:[200,450]},
  {n:['حديد على حديد بالفرامل','Brake grinding'],snd:'grind',r:[350,800]},
  {n:['طقطقة من المكينة','Engine ticking'],snd:'knock',r:[300,2500]},
  {n:['صرير السير','Belt squeal'],snd:'belt',r:[120,350]},
  {n:['طقة بالمطبات','Knock over bumps'],snd:'clunk',r:[250,900]},
  {n:['صوت وقت اللف','Noise when turning'],snd:'whine',r:[200,700]}]},
 {k:'mid',n:['النص','Middle'],i:'cog',iss:[
  {n:['القير ينتع','Gearbox jerks'],snd:'thud',r:[400,3500]},
  {n:['هدير من تحت','Rumble underneath'],snd:'hum',r:[250,900]},
  {n:['خشخشة تحت السيارة','Rattle underneath'],snd:'rattle',r:[150,500]},
  {n:['رجّة على السرعة','Shaking at speed'],snd:'wobble',r:[150,600]}]},
 {k:'rear',n:['الخلف','Rear'],i:'car',iss:[
  {n:['صفير الفرامل الخلفية','Rear brake squeal'],snd:'squeal',r:[180,400]},
  {n:['طقة بالمطبات من ورا','Rear knock over bumps'],snd:'clunk',r:[300,1000]},
  {n:['هدير من الكفر الخلفي','Rear wheel hum'],snd:'hum',r:[250,700]},
  {n:['خشخشة من ورا','Rattle at the back'],snd:'rattle',r:[100,300]}]},
 {k:'idk',n:['ما أدري','Not sure'],i:'search',iss:[]}];
/* Car size for wash prices, by model: s small, m medium, l large. */
const SZ={"toy":{"Camry":"m","Corolla":"m","Yaris":"s","Land Cruiser":"l","Prado":"l","Hilux":"l","Fortuner":"l","RAV4":"m","Avalon":"m","FJ Cruiser":"l","Sequoia":"l","Crown":"m","Hiace":"l","Rush":"m","Raize":"s","C-HR":"m","Supra":"m","GR86":"s"},"lex":{"ES":"m","LS":"m","IS":"m","RX":"m","NX":"m","LX":"l","GX":"l","UX":"s","RC":"m","LC":"m"},"hyu":{"Elantra":"m","Sonata":"m","Accent":"s","Tucson":"m","Santa Fe":"l","Creta":"s","Azera":"m","Palisade":"l","Kona":"s","Staria":"l","Venue":"s","Ioniq 5":"m"},"kia":{"Cerato":"m","K5":"m","Optima":"m","Rio":"s","Pegas":"s","Sportage":"m","Sorento":"l","Telluride":"l","Carnival":"l","Seltos":"s","Sonet":"s","K8":"m","Stinger":"m"},"nis":{"Sunny":"s","Altima":"m","Maxima":"m","Sentra":"m","Patrol":"l","Xterra":"l","X-Trail":"m","Pathfinder":"l","Navara":"l","Kicks":"s","Armada":"l","Z":"m","GT-R":"m"},"hon":{"Accord":"m","Civic":"m","City":"s","CR-V":"m","Pilot":"l","HR-V":"s","Odyssey":"l","Civic Type R":"m"},"chv":{"Tahoe":"l","Suburban":"l","Malibu":"m","Caprice":"m","Impala":"m","Silverado":"l","Traverse":"l","Captiva":"m","Blazer":"m","Trailblazer":"m","Groove":"s","Spark":"s","Camaro":"m","Corvette":"m"},"gmc":{"Yukon":"l","Sierra":"l","Acadia":"l","Terrain":"m","Savana":"l"},"frd":{"Taurus":"m","Explorer":"l","Expedition":"l","F-150":"l","Ranger":"l","Edge":"m","Escape":"m","Bronco":"l","Territory":"m","Fusion":"m","Crown Victoria":"m","Mustang":"m"},"dod":{"Challenger":"m","Charger":"m","Durango":"l","Dart":"m"},"ram":{"1500":"l","2500":"l"},"jep":{"Wrangler":"l","Grand Cherokee":"l","Cherokee":"m","Compass":"m","Gladiator":"l","Renegade":"s","Wagoneer":"l"},"chr":{"300C":"m","Pacifica":"l"},"maz":{"Mazda3":"m","Mazda6":"m","CX-3":"s","CX-30":"s","CX-5":"m","CX-9":"l","CX-90":"l","MX-5":"s"},"mit":{"Lancer":"m","Pajero":"l","Attrage":"s","ASX":"s","Outlander":"m","L200":"l","Xpander":"m","Montero Sport":"l"},"suz":{"Swift":"s","Dzire":"s","Vitara":"s","Jimny":"s","Ciaz":"s","Baleno":"s","Ertiga":"m","Fronx":"s"},"isu":{"D-Max":"l","MU-X":"l"},"bmw":{"3 Series":"m","5 Series":"m","7 Series":"m","X1":"s","X3":"m","X5":"l","X6":"l","X7":"l","M4":"m","Z4":"s"},"mer":{"C-Class":"m","E-Class":"m","S-Class":"m","GLE":"l","GLS":"l","G-Class":"l","GLC":"m","A-Class":"s","CLA":"m","AMG GT":"m"},"aud":{"A4":"m","A6":"m","A8":"m","Q3":"s","Q5":"m","Q7":"l","Q8":"l","R8":"m"},"vw":{"Jetta":"m","Passat":"m","Golf":"s","Tiguan":"m","Touareg":"l","Teramont":"l"},"por":{"Cayenne":"l","Macan":"m","Panamera":"m","911":"m","Taycan":"m","Cayman":"s"},"lr":{"Range Rover":"l","Range Rover Sport":"l","Velar":"m","Evoque":"s","Defender":"l","Discovery":"l"},"inf":{"Q50":"m","QX50":"m","QX60":"l","QX80":"l"},"gen":{"G70":"m","G80":"m","G90":"m","GV70":"m","GV80":"l"},"cad":{"Escalade":"l","XT4":"m","XT5":"m","XT6":"l","CT5":"m"},"lin":{"Navigator":"l","Aviator":"l","Nautilus":"m","Corsair":"m"},"mg":{"MG5":"s","ZS":"s","HS":"m","RX5":"m","RX8":"l","GT":"s"},"cha":{"Alsvin":"s","CS35":"s","CS75":"m","CS85":"m","CS95":"l","UNI-K":"m","UNI-T":"m","Eado":"m"},"gee":{"Emgrand":"s","Coolray":"s","Tugella":"m","Monjaro":"m","Azkarra":"m","Okavango":"l"},"hav":{"H6":"m","Jolion":"s","H9":"l","Dargo":"m"},"che":{"Tiggo 4":"s","Tiggo 7":"m","Tiggo 8":"l","Arrizo 6":"m"},"jet":{"X70":"m","X90":"l","Dashing":"m","T2":"l"},"gac":{"GS3":"s","GS8":"l","GA4":"s","Emkoo":"m"},"byd":{"Song Plus":"m","Han":"m","Atto 3":"s","Seal":"m"},"peu":{"2008":"s","3008":"m","5008":"l","508":"m","301":"s"},"ren":{"Duster":"s","Koleos":"m","Megane":"s","Symbol":"s"},"sub":{"Forester":"m","Outback":"m","Crosstrek":"s","WRX":"m","BRZ":"s"},"vol":{"XC90":"l","XC60":"m","XC40":"s","S90":"m","S60":"m"},"min":{"Cooper":"s","Countryman":"s"},"tes":{"Model 3":"m","Model Y":"m","Model S":"m","Model X":"l"},"luc":{"Air":"m","Gravity":"l"},"fer":{"Roma":"m","296":"m","SF90":"m","Purosangue":"l"},"lam":{"Urus":"l","Huracan":"m","Revuelto":"m"},"ben":{"Bentayga":"l","Continental GT":"m","Flying Spur":"m"},"rr":{"Cullinan":"l","Ghost":"m","Phantom":"l","Spectre":"m"}};
const SZF={s:1,m:1.25,l:1.5};

/* Rough district centres in Jeddah, for tow distance (approximate). */
const GEO={'الروضة':[21.553,39.158],'الصفا':[21.582,39.205],'السامر':[21.594,39.245],'النعيم':[21.611,39.155],'الزهراء':[21.573,39.135],'الشاطئ':[21.590,39.110],'الحمراء':[21.515,39.160],'السلامة':[21.585,39.150],'البوادي':[21.600,39.180],'الفيصلية':[21.546,39.183],'الربوة':[21.578,39.188],'المروة':[21.618,39.205],'النسيم':[21.500,39.225],'الأجاويد':[21.640,39.240],'أبحر الشمالية':[21.770,39.110],'أبحر الجنوبية':[21.705,39.110],'الحمدانية':[21.690,39.200],'الرحاب':[21.550,39.215],'العزيزية':[21.540,39.200],'مشرفة':[21.528,39.200],'النهضة':[21.623,39.130],'المحمدية':[21.630,39.150],'الخالدية':[21.540,39.150],'الأندلس':[21.525,39.170],'البساتين':[21.660,39.140],'الصواري':[21.680,39.130],'الياقوت':[21.700,39.130],'الرياض':[21.670,39.200],'طيبة':[21.735,39.180],'الأمير فواز':[21.420,39.250]};
/* Tow price by distance (sample): base fare + rate per km, both ways. */
const TOWRATE={flat:{b:60,k:3},hyd:{b:90,k:4},box:{b:250,k:6}};
const ISS=[['صوت بالفرامل','Brake noise'],['المكيف ما يبرد','AC not cooling'],['القير يتأخر','Gearbox slipping'],['لمبة بالطبلون','Dashboard warning light'],['السيارة ما تشتغل','Car will not start'],['السيارة تسخن','Overheating'],['صوت بالمقدمة','Suspension noise'],['تسريب زيت','Oil leak'],['رجّة وقت المشي','Shaking while driving'],['مشكلة كهرباء','Electrical problem'],['ما أدري، خلّ الفني يفحص','Not sure, let the tech check']];
const WHEN=[['الحين','Now'],['بعد ساعتين','In 2 hours'],['بكرة الصبح','Tomorrow morning'],['بكرة العصر','Tomorrow afternoon']];
const GETS=[['سعر ثابت مكتوب قبل الشغل','A fixed written price before work'],['فيديو من الفني يوريك العطل','A video from the technician showing the fault'],['صور قبل وبعد الإصلاح','Before and after photos'],['القطعة القديمة ترجع لك','Your old part comes back to you'],['السيارة ترجع لين باب البيت','The car comes back to your door']];
const FLOW=[['tow',['سطحة','Pickup']],['video',['فيديو الفني','Tech video']],['tag',['سعر ثابت','Fixed price']],['cam',['صور قبل وبعد','Photos']],['door',['لين بابك','To your door']]];
const SHOPS=[{n:['ورشة الركن (مثال)','Al Rukn Workshop (sample)'],a:['الصفا','Al Safa'],r:'4.8',spec:1},{n:['مركز المسار (مثال)','Al Masar Center (sample)'],a:['السامر','Al Samer'],r:'4.7'},{n:['ورشة الإتقان (مثال)','Al Itqan Workshop (sample)'],a:['الفيصلية','Al Faisaliyah'],r:'4.6'}];

/* Order steps per type. Shared by the app and the admin page. */
const STEPS={
 repair:[
  {t:['استلمنا طلبك','Order received'],d:['جاري ترتيب السطحة','Arranging the tow truck']},
  {t:['السطحة في الطريق لك','Tow truck on the way'],d:['السائق جايك','The driver is on the way']},
  {t:['استلمنا سيارتك','Car picked up'],d:['تتصوّر السيارة من كل الجهات قبل التحميل','Photographed from every side before loading']},
  {t:['الفحص في الورشة','Inspection at the workshop'],d:['الفني يصوّر لك العطل بالفيديو','The technician films the fault for you']},
  {t:['السعر بانتظار موافقتك','Price waiting for your OK'],d:['السعر ثابت ومكتوب، ما يزيد','Fixed and written, it will not go up']},
  {t:['جاري الإصلاح','Repair in progress'],d:['صور قبل وبعد توصلك هنا','Before and after photos land here']},
  {t:['سيارتك راجعة لك','Your car is on its way back'],d:['القطعة القديمة ترجع معك','Your old part comes back with you']},
  {t:['تم التسليم','Delivered'],d:['الضمان على القطع والشغل (مثال)','Warranty on parts and labour (sample)']}],
 part:[
  {t:['استلمنا طلبك','Order received'],d:['نأكد توفر القطعة','Checking the part is in stock']},
  {t:['تأكد الموعد','Time confirmed'],d:['القطعة محجوزة لك','The part is reserved for you']},
  {t:['الفني في الطريق','Technician on the way'],d:['جايب القطعة معه','Bringing the part']},
  {t:['جاري التركيب','Fitting in progress'],d:['يصوّر لك العلبة قبل التركيب','Photographs the box before fitting']},
  {t:['تم','Done'],d:['شكراً لك','Thank you']}],
 service:[
  {t:['استلمنا طلبك','Order received'],d:['نرتّب لك الفني','Arranging your technician']},
  {t:['تأكد الموعد','Time confirmed'],d:['نذكّرك قبل الموعد','We remind you before the time']},
  {t:['الفني في الطريق','Technician on the way'],d:['يوصل لعنوانك','Heading to your address']},
  {t:['جاري التنفيذ','In progress'],d:['صور قبل وبعد توصلك','Before and after photos come to you']},
  {t:['تم','Done'],d:['شكراً لك','Thank you']}],
 /* a repair order where a mobile inspector comes to the customer (no tow). Same count as repair. */
 mobile:[
  {t:['استلمنا طلبك','Order received'],d:['نرتّب لك الفني','Arranging your inspector']},
  {t:['الفني في الطريق لك','Inspector on the way'],d:['يوصل لعنوانك','Heading to your address']},
  {t:['الفني عندك','Inspector with you'],d:['يصوّر السيارة قبل لا يبدأ','Photographs the car before starting']},
  {t:['الفحص','Inspection'],d:['الفني يصوّر لك العطل بالفيديو','The inspector films the fault for you']},
  {t:['السعر بانتظار موافقتك','Price waiting for your OK'],d:['السعر ثابت ومكتوب، ما يزيد','Fixed and written, it will not go up']},
  {t:['جاري الإصلاح','Repair in progress'],d:['عندك، أو بالسطحة للورشة لو يحتاج','At your place, or towed to the workshop if needed']},
  {t:['نجرّب السيارة معك','Checking the car with you'],d:['نتأكد إن المشكلة انحلت','Making sure the problem is fixed']},
  {t:['تم','Done'],d:['شكراً لك','Thank you']}],
 sub:[
  {t:['استلمنا طلب الاشتراك','Plan request received'],d:['نرتّب جدولك','Setting up your schedule']},
  {t:['تأكد الاشتراك','Plan confirmed'],d:['أول غسلة بموعدها','First wash on schedule']},
  {t:['الاشتراك شغّال','Plan active'],d:['غسلاتك بموعدها كل أسبوع','Your washes run every week']}]
};

const TIMES=[['9:00 ص','9:00 AM'],['12:00 م','12:00 PM'],['4:00 م','4:00 PM'],['6:00 م','6:00 PM'],['8:00 م','8:00 PM'],['10:00 م','10:00 PM'],['11:30 م','11:30 PM',1],['12:30 ص','12:30 AM',1],['1:30 ص','1:30 AM',1]];
const PLANS=[{k:'p4',n:['4 غسلات بالشهر','4 washes a month'],d:['غسلة كل أسبوع','One wash a week'],p:199,c:4},{k:'p8',n:['8 غسلات بالشهر','8 washes a month'],d:['مرتين بالأسبوع','Twice a week'],p:349,c:8},{k:'p2',n:['غسلتين بالشهر','2 washes a month'],d:['كل أسبوعين','Every two weeks'],p:109,c:2}];
const AREAS=[['الروضة','Al Rawdah'],['الصفا','Al Safa'],['السامر','Al Samer'],['النعيم','Al Naeem'],['الزهراء','Al Zahra'],['الشاطئ','Al Shati'],['الحمراء','Al Hamra'],['السلامة','Al Salamah'],['البوادي','Al Bawadi'],['الفيصلية','Al Faisaliyah'],['الربوة','Al Rabwah'],['المروة','Al Marwah'],['النسيم','Al Naseem'],['الأجاويد','Al Ajawid'],['أبحر الشمالية','North Obhur'],['أبحر الجنوبية','South Obhur'],['الحمدانية','Al Hamdaniyah'],['الرحاب','Al Rehab'],['العزيزية','Al Aziziyah'],['مشرفة','Mushrifah'],['النهضة','Al Nahdah'],['المحمدية','Al Mohammadiyah'],['الخالدية','Al Khalidiyah'],['الأندلس','Al Andalus'],['البساتين','Al Basateen'],['الصواري','Al Sawari'],['الياقوت','Al Yaqoot'],['الرياض','Al Riyadh'],['طيبة','Taibah'],['الأمير فواز','Prince Fawaz']];
const POPULAR=['oil','tire','pr1','bat','w2','in2','ac1','in1'];

/* «انضم إلينا»: the kinds of partner that can apply from the site */
const JOIN=[{k:'shop',n:['ورشة','Workshop'],i:'wrench'},{k:'wash',n:['غسيل','Car wash'],i:'wash'},{k:'road',n:['خدمات الطريق (فتح سيارات وبطاريات)','Roadside (lockout and batteries)'],i:'key'},{k:'acc',n:['زينة وإكسسوارات','Accessories and styling'],i:'spark'},{k:'tow',n:['سطحة','Tow truck'],i:'tow'},{k:'insp',n:['فحص متنقل','Mobile inspection'],i:'search'}];
/* the steps of an order: repair orders with a mobile inspector use their own wording */
const stepsOf=o=>{const m=o&&o.details&&o.details.mode,mm=Array.isArray(m)?m[0]:m;return o&&o.type==='repair'&&mm==='mobile'?STEPS.mobile:(STEPS[o&&o.type]||STEPS.service)};
/* the workshop's advice on each problem in the inspection report */
const ADV={now:['ضبّطها الحين','Fix it now'],soon:['ضبّطها في أقرب وقت','Fix it soon'],later:['تقدر تمشي عليها فترة بسيطة','It can wait a little']};
/* emergency section on the home page: each problem opens a short second choice.
   o = [service key, own label or null]. t = arrival time in minutes (sample guess, the owner sets it in admin). */
const EMG=[
 {k:'tire',n:['كفرك بنشر','Flat tyre'],i:'tire',o:[['rd5',null],['rd4',null],['tr2',['رقعة للكفر','Patch the tyre']],['tr2',['ما أدري، خل الفني يشوف','Not sure, let the technician check']]]},
 {k:'bat',n:['البطارية خلصت','Dead battery'],i:'bat',o:[['el1',null],['bat',['تغيير البطارية','Replace the battery']]]},
 {k:'fuel',n:['خلص البنزين','Out of fuel'],i:'fuel',o:[['rd2',null]]},
 {k:'lock',n:['المفتاح داخلها','Keys locked in'],i:'key',o:[['rd3',null]]},
 {k:'dead',n:['ما تشتغل','Will not start'],i:'bolt',o:[['el1',['يمكن البطارية: اشتراك','Maybe the battery: jump start']],['in5',['فني يجيك يفحصها','A technician comes to check it']],['rd1',['سطحة توديها للورشة','Tow it to a workshop']]]},
 {k:'hot',n:['تسخّنت','Overheating'],i:'temp',o:[['in5',['فني يجيك يفحصها','A technician comes to check it']],['rd1',['سطحة توديها للورشة','Tow it to a workshop']]]},
 {k:'light',n:['طلعت لمبة','Warning light on'],i:'alert',o:[['in1',['فحص كمبيوتر مكانك','Computer check where you are']],['in5',['فني يجيك يفحصها','A technician comes to check it']],['rd1',['سطحة توديها للورشة','Tow it to a workshop']]]},
 {k:'crash',n:['صار حادث','Accident'],i:'car',o:[['rd1',['سطحة تنقلها','Tow it away']],['bd5',['سطحة لورشة تصلّحها','Tow to a workshop for repair']]]},
 {k:'tow',n:['أبي سطحة بس','Just a tow'],i:'tow',o:[['rd1',null]]}
];
const EMGT={rd5:30,rd4:40,tr2:45,el1:40,bat:60,rd2:45,rd3:40,in5:90,rd1:60,in1:60,bd5:60};
const EMGH=[8,2];
window.DAB={EMG,EMGT,EMGH,ADV,JOIN,GEO,TOWRATE,BR,YEARS,TOW,PT,FIX,ZONES,INSPECT,SZ,SZF,TN,TD,TB,CATS,ISS,WHEN,GETS,FLOW,SHOPS,STEPS,stepsOf,TIMES,PLANS,AREAS,POPULAR,DSYM,DWHEN,DIAG};
})();
