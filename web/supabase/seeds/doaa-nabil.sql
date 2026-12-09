-- Agent site: Doaa Nabil (دعاء نبيل) · Abu Dhabi off-plan
-- Seeded on its own so the demo seed (../seed.sql) stays fictional. Same shape as shuhab-al-shehhi.sql.
-- Local only. Run it on any local database that has the migrations:
--   docker exec -i supabase_db_estatesite psql -U postgres -d postgres < supabase/seeds/doaa-nabil.sql
-- Safe to run again: it removes this agent's user and site first, then recreates them.
--
-- Login (local platform only): doaa_nabil@gmail.com / password below,
-- email already confirmed. Site: http://localhost:3100/s/doaa-nabil (Arabic: /ar).
--
-- Portrait: the studio photo she supplied, cropped square around the face (640px): doaa-nabil-avatar.jpg, next to
-- this file. Storage isn't seeded by SQL, so upload it once:
--   curl -X POST http://127.0.0.1:54321/storage/v1/object/media/d0a0a000-0000-4000-8000-000000000001/avatar.jpg \
--     -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" -H "x-upsert: true" -H "Content-Type: image/jpeg" \
--     --data-binary @supabase/seeds/doaa-nabil-avatar.jpg
-- In production, upload it from the dashboard (Theme > Portrait) instead; portraitUrl below is the local address.
--
-- Every figure below comes from the three abudhabioffplan.ae project pages she chose, read on 9 Dec 2026
-- (each page lists the developer's published prices, plan and handover). Fields no page publishes stay empty
-- (the site hides empty fields): roi. Price growth shows the published starting prices on both sides (launch prices are not published), with demo availability counts. The demo deals at the bottom are invented and labelled as demo on the page.
-- Images are the same pages' gallery renders, linked from their CDN (swap for her own uploads when she has them).
-- NOTE: the Yas Park Place gallery on its page is filed under "Canal Gardens" file names; they are that page's own images.
-- Her office address and contact details are not known yet: add them in the dashboard.

begin;

delete from public.tenants where slug = 'doaa-nabil';
delete from auth.users where id = 'd0a0a000-0000-4000-8000-0000000000a1' or email = 'doaa_nabil@gmail.com';

-- ───────────── platform user (email confirmed) ─────────────
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token)
values ('00000000-0000-0000-0000-000000000000', 'd0a0a000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated',
  'doaa_nabil@gmail.com', extensions.crypt('Doaa@2027', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{"name":"Doaa Nabil"}', now(), now(),
  '', '', '', '', '', '');

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
values (gen_random_uuid(), 'd0a0a000-0000-4000-8000-0000000000a1', 'd0a0a000-0000-4000-8000-0000000000a1', 'email',
  '{"sub":"d0a0a000-0000-4000-8000-0000000000a1","email":"doaa_nabil@gmail.com","email_verified":true}', now(), now(), now());

-- ───────────── site ─────────────
insert into public.tenants (id, slug, name, name_ar, tagline, tagline_ar, default_locale, locales, plan, theme, ai_config, contact, nav) values
('d0a0a000-0000-4000-8000-000000000001', 'doaa-nabil', 'Doaa Nabil', 'دعاء نبيل',
 'Real estate advisor · Abu Dhabi', 'مستشارة عقارية · أبوظبي', 'en', '{en,ar}', 'free',
 '{"preset":"luxury-gold","layout":"lounge","portraitUrl":"http://127.0.0.1:54321/storage/v1/object/public/media/d0a0a000-0000-4000-8000-000000000001/avatar.jpg?v=1","backdropUrl":"https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6b07ffc271af7a971a8d7b4a_Waterfront-By-Missoni-Pool-Deck-at-Golden-Hour.webp","ctaLabel":"Get in touch","ctaLabel_ar":"تواصلي معي","ctaHref":"/contact","fontArabic":"IBM Plex Sans Arabic"}',
 '{"provider":"auto","assistantName":"Doaa''s Concierge","assistantName_ar":"مساعدة دعاء","suggestions":["Projects in Abu Dhabi","Payment plans","Handover dates","Prices by unit type"],"suggestions_ar":["مشاريع في أبوظبي","خطط الدفع","مواعيد التسليم","الأسعار حسب نوع الوحدة"],"greeting":"Hi, I am Doaa''s assistant. Ask me about Yas Park Place, Waterfront by Missoni or The Canopies Sanctuary: prices, sizes, payment plans and handover.","greeting_ar":"مرحباً، أنا مساعدة دعاء. اسألني عن ياس بارك بليس أو ووترفرونت باي ميسوني أو ذا كانوبيز سانكتشواري: الأسعار والمساحات وخطط الدفع والتسليم.","instructions":"You represent Doaa Nabil, a real estate advisor in Abu Dhabi. Be warm and concise. Quote only the figures in the project inventory and say where a figure is not published. Ask about budget, bedrooms and timeline, then offer to put the visitor in touch with Doaa.","temperature":0.4}',
 '{"socials":{}}',
 '[{"label":"Home","label_ar":"الرئيسية","href":"/"},{"label":"Projects","label_ar":"المشاريع","href":"/projects"},{"label":"Listings","label_ar":"العقارات","href":"/track-record"},{"label":"Contact","label_ar":"تواصلي معي","href":"/contact"}]'
);

insert into public.tenant_members (tenant_id, user_id, role)
values ('d0a0a000-0000-4000-8000-000000000001', 'd0a0a000-0000-4000-8000-0000000000a1', 'owner');

-- ───────────── pages ─────────────
insert into public.pages (tenant_id, slug, title, title_ar, description, description_ar, sort, sections) values
('d0a0a000-0000-4000-8000-000000000001', '', 'Home', 'الرئيسية',
 'Doaa Nabil, real estate advisor in Abu Dhabi: Yas Park Place, Waterfront by Missoni and The Canopies Sanctuary.',
 'دعاء نبيل، مستشارة عقارية في أبوظبي: ياس بارك بليس وووترفرونت باي ميسوني وذا كانوبيز سانكتشواري.', 0, '[
  {"id":"h1","type":"hero-split","props":{"eyebrow":"Real estate advisor · Abu Dhabi","eyebrow_ar":"مستشارة عقارية · أبوظبي","title":"Off-plan homes on Yas Island and Al Reem Island, with the numbers up front.","title_ar":"منازل على المخطط في جزيرة ياس وجزيرة الريم، والأرقام أمامك من البداية.","subtitle":"Prices, payment plans and handover dates for every project, taken from the developers. Ask anything, or leave your details and I will come back to you.","subtitle_ar":"الأسعار وخطط الدفع ومواعيد التسليم لكل مشروع، مأخوذة من المطوّرين. اسألي عن أي شيء، أو اترك بياناتك وسأعود إليك.","image":"https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6b07f6cfdfe3c0d380f98dbc_Waterfront-By-Missoni-Beach-and-Tower-from-the-Sea.webp","askPlaceholder":"e.g. What is the payment plan at The Canopies Sanctuary?","askPlaceholder_ar":"مثلاً: ما خطة الدفع في ذا كانوبيز سانكتشواري؟"}},
  {"id":"f1","type":"featured-projects","props":{"title":"Projects","title_ar":"المشاريع","subtitle":"Three Abu Dhabi projects, with the figures buyers ask for on every card.","subtitle_ar":"ثلاثة مشاريع في أبوظبي، مع الأرقام التي يسأل عنها المشترون على كل بطاقة.","limit":3}},
  {"id":"l1","type":"quick-links","props":{"items":[{"title":"Browse projects","title_ar":"تصفّح المشاريع","body":"Yas Park Place, Waterfront by Missoni and The Canopies Sanctuary","body_ar":"ياس بارك بليس وووترفرونت باي ميسوني وذا كانوبيز سانكتشواري","href":"/projects","icon":"building"},{"title":"Get in touch","title_ar":"تواصل معي","body":"Send your budget and the unit you want","body_ar":"أرسل ميزانيتك والوحدة التي تريدها","href":"/contact","icon":"chat"}]}},
  {"id":"c1","type":"cta","props":{"title":"Looking at one of these projects?","title_ar":"تفكّرين في أحد هذه المشاريع؟","body":"Tell me your budget, bedrooms and timeline, and I will come back to you.","body_ar":"أخبريني بميزانيتك وعدد الغرف وإطارك الزمني، وسأعود إليك.","ctaLabel":"Get in touch","ctaLabel_ar":"تواصلي معي","ctaHref":"/contact"}}
]'),
('d0a0a000-0000-4000-8000-000000000001', 'contact', 'Contact', 'تواصلي معي', 'Contact Doaa Nabil', 'تواصل مع دعاء نبيل', 1, '[
  {"id":"k1","type":"contact","props":{"title":"Get in touch","title_ar":"تواصلي معي","subtitle":"Questions about a project? Leave your details and I will come back to you.","subtitle_ar":"لديك سؤال عن مشروع؟ اترك بياناتك وسأعود إليك."}}
]');

-- ───────────── projects ─────────────
insert into public.projects (id, tenant_id, title, title_ar, developer, developer_ar, area, area_ar, city, city_ar,
  property_type, property_type_ar, status, bedrooms, bedrooms_ar, price_from, currency, handover, handover_ar,
  payment_plan, payment_plan_ar, roi, roi_ar, description, description_ar, amenities, amenities_ar, images,
  brochure_url, price_growth, for_sale, featured, sort) values

-- 1. Yas Park Place — https://abudhabioffplan.ae/yas-island/yas-park-place-aldar-yas-island-abu-dhabi
--    From AED 1,390,000; 50/50 plan (5% down, 45% during construction, 50% on handover); handover Q1 2030; 780 residences;
--    495–2,788 sq ft; 2% ADM fee waiver. Sizes from its FAQ: studio ~495, 1 BR 958, 2 BR 1,851, 3 BR + maid 2,379, 2 BR duplex + maid 2,788 sq ft.
--    PLACEHOLDER roi: no yield published.
('d0a0a000-0000-4000-8000-000000000101', 'd0a0a000-0000-4000-8000-000000000001', 'Yas Park Place', 'ياس بارك بليس', 'Aldar', 'الدار',
 'Yas Island', 'جزيرة ياس', 'Abu Dhabi', 'أبوظبي',
 'Apartment, Duplex', 'شقة، دوبلكس', 'off-plan', 'Studio, 1, 2, 3', 'استوديو، 1، 2، 3', 1390000, 'AED', 'Q1 2030', 'الربع الأول 2030',
 '50/50: 5% down payment, 45% during construction, 50% on handover. 2% ADM fee waiver', '50/50: ‏5% دفعة أولى، و45% خلال الإنشاء، و50% عند التسليم. إعفاء من رسوم دائرة البلديات والنقل بنسبة 2%',
 null, null,
 'Aldar''s community of 780 residences on Yas Island, built around parks, walking trails, an outdoor cinema, a co-working space and a dog park. Studios, one- and two-bedroom apartments, three-bedroom residences with a maid''s room, and two-bedroom duplexes with a maid''s room, from 495 to 2,788 sq ft. Sizes: studio about 495 sq ft, 1 BR 958, 2 BR 1,851, 3 BR + maid 2,379, 2 BR duplex + maid 2,788. Yas Mall, Ferrari World and Yas Waterworld are 5–15 minutes away; Zayed International Airport about 15 minutes. Yas Island is a freehold zone open to buyers of any nationality.',
 'مجتمع من الدار يضم 780 وحدة في جزيرة ياس، مبني حول الحدائق ومسارات المشي وسينما مفتوحة ومساحة عمل مشتركة وحديقة للكلاب. استوديوهات وشقق بغرفة وغرفتين، وإقامات بثلاث غرف مع غرفة خادمة، ودوبلكس بغرفتين مع غرفة خادمة، بمساحات من 495 إلى 2,788 قدم². المساحات: استوديو نحو 495 قدم²، غرفة نوم 958، غرفتان 1,851، ثلاث غرف مع غرفة خادمة 2,379، دوبلكس بغرفتين مع غرفة خادمة 2,788. ياس مول وفيراري وورلد وياس ووترورلد على بُعد 5–15 دقيقة، ومطار زايد الدولي نحو 15 دقيقة. جزيرة ياس منطقة تملّك حر مفتوحة للمشترين من كل الجنسيات.',
 '{"Adults-only infinity pool","Family pool","Kids'' pool and splash pad","BBQ areas","Gym and wellness studio","Outdoor cinema","Dog park","Co-working space","Walking trails","24/7 security and concierge"}',
 '{"مسبح إنفينيتي للبالغين فقط","مسبح عائلي","مسبح ومنطقة رذاذ للأطفال","مناطق شواء","نادٍ رياضي واستوديو عافية","سينما مفتوحة","حديقة للكلاب","مساحة عمل مشتركة","مسارات مشي","أمن وكونسيرج على مدار الساعة"}',
 '{"https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6a354105af5d8cc6dfccac12_69df48bd49043ccb00d93d0c_ALDAR_CanalGardens_CGI04_07noPPL_12K.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6a354106af5d8cc6dfccac31_69df48bd06d6cdf242367916_ALDAR_CanalGardens_CGI06_08noPPL_10K.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6a354105af5d8cc6dfccac0a_69df48a9ca33f83e024d3a64_ALDAR_CanalGardens_CGI02_07_NoPPL_12k.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6a354104af5d8cc6dfccabf7_69df48b674e86e9a3df7c0e1_4426_Living_Dining_Dark_Draft_02_CG.webp"}',
 null,
 '{"label":"Yas Park Place","label_ar":"ياس بارك بليس","beforeLabel":"Launch","beforeLabel_ar":"الإطلاق","nowLabel":"Today","nowLabel_ar":"اليوم",
   "note":"DEMO: units available are illustrative for this demo site. Launch prices are not published, so launch and today both show the published starting prices (abudhabioffplan.ae, 9 Dec 2026)",
   "note_ar":"تجريبي: الوحدات المتاحة توضيحية لهذا الموقع التجريبي. أسعار الإطلاق غير منشورة، لذا يعرض الإطلاق واليوم أسعار البداية المنشورة (abudhabioffplan.ae، 9 ديسمبر 2026)",
   "units":[
    {"unit":"Starting price","unit_ar":"السعر الابتدائي","before":1390000,"now":1390000,"available":5}]}',
 true, true, 0),

-- 2. Waterfront by Missoni — https://abudhabioffplan.ae/al-reem-island/waterfront-by-missoni-al-reem-island-abu-dhabi
--    From AED 1,900,000 (1 BR); FAQ: 2 BR from 2.6M, 3 BR from 5.5M, 4 BR from 8.5M, penthouse on request. 40/60 plan:
--    5% on booking (2026), seven 5% instalments Jan 2027–Dec 2029, 60% on handover Q2 2030. 2% ADGM registration; service charge AED 23/sq ft/yr.
--    250 residences, 668–4,442 sq ft (floor plans: 1 BR 1,096; 2 BR 1,586; 3 BR 2,517; 4 BR 2,949; penthouse 4,442 sq ft).
('d0a0a000-0000-4000-8000-000000000102', 'd0a0a000-0000-4000-8000-000000000001', 'Waterfront by Missoni', 'ووترفرونت باي ميسوني', 'Emirates Developments', 'إمارات للتطوير',
 'Shams Abu Dhabi, Al Reem Island', 'شمس أبوظبي، جزيرة الريم', 'Abu Dhabi', 'أبوظبي',
 'Apartment, Penthouse', 'شقة، بنتهاوس', 'off-plan', '1, 2, 3, 4, 5', '1، 2، 3، 4، 5', 1900000, 'AED', 'Q2 2030', 'الربع الثاني 2030',
 '40/60: 5% on booking, seven 5% instalments from Jan 2027 to Dec 2029, 60% on handover', '40/60: ‏5% عند الحجز، وسبع دفعات بنسبة 5% من يناير 2027 حتى ديسمبر 2029، و60% عند التسليم',
 null, null,
 'The first Missoni address in Abu Dhabi: a single tower of 250 fully fitted branded residences in Shams Abu Dhabi, Al Reem Island, with no second phase. Missoni''s zigzag runs through the cladding, interiors and common areas. One- to four-bedroom apartments and two penthouses face the sea, canal, city or community, with direct beach access across a landscaped plaza. Starting prices: 1 BR AED 1.9M, 2 BR AED 2.6M, 3 BR AED 5.5M, 4 BR AED 8.5M; penthouse on request. Floor plans: 1 BR 1,096 sq ft, 2 BR 1,586, 3 BR 2,517, 4 BR 2,949, penthouse 4,442. A 2% ADGM registration fee applies; service charge AED 23 per sq ft per year.',
 'أول عنوان لميسوني في أبوظبي: برج واحد يضم 250 وحدة فاخرة مجهّزة بالكامل ضمن علامة تجارية في شمس أبوظبي بجزيرة الريم، دون مرحلة ثانية. يمتد زيجزاج ميسوني عبر الواجهات والتصاميم الداخلية والمساحات المشتركة. شقق من غرفة إلى أربع غرف وبنتهاوسان تطلّ على البحر أو القناة أو المدينة أو المجتمع، مع وصول مباشر إلى الشاطئ عبر ساحة منسّقة. أسعار البداية: غرفة نوم 1.9 مليون درهم، غرفتان 2.6 مليون، ثلاث غرف 5.5 مليون، أربع غرف 8.5 مليون؛ والبنتهاوس عند الطلب. المخططات: غرفة 1,096 قدم²، غرفتان 1,586، ثلاث غرف 2,517، أربع غرف 2,949، بنتهاوس 4,442. تُطبّق رسوم تسجيل 2% في سوق أبوظبي العالمي، ورسوم الخدمة 23 درهماً للقدم² سنوياً.',
 '{"Swimming pool","Padel court","Fitness centre","Spa","Cinema","VR room","Business lounge","Clubhouse","Kids'' room","BBQ area","Public terraces","Direct beach access"}',
 '{"مسبح","ملعب بادل","مركز لياقة","سبا","سينما","غرفة واقع افتراضي","صالة أعمال","نادٍ للسكان","غرفة أطفال","منطقة شواء","تراسات عامة","وصول مباشر إلى الشاطئ"}',
 '{"https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6b07fe599ef4a616ea79d267_Waterfront-By-Missoni-Aerial-View-Tower-Sea-Canal-and-Community.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6b07f6cfdfe3c0d380f98dbc_Waterfront-By-Missoni-Beach-and-Tower-from-the-Sea.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6b07ffc1c9a7e1f024395d0c_Waterfront-By-Missoni-Tower-at-Night.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6b07ffc271af7a971a8d7b4a_Waterfront-By-Missoni-Pool-Deck-at-Golden-Hour.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6b07ff8b9a9d4ec93dcceee6_Waterfront-By-Missoni-Living-Room.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6b07ff8b3dc7d65b5a07c034_Waterfront-By-Missoni-Master-Bedroom-View-to-Canal.webp"}',
 null,
 '{"label":"Waterfront by Missoni","label_ar":"ووترفرونت باي ميسوني","beforeLabel":"Launch","beforeLabel_ar":"الإطلاق","nowLabel":"Today","nowLabel_ar":"اليوم",
   "note":"DEMO: units available are illustrative for this demo site. Launch prices are not published, so launch and today both show the published starting prices (abudhabioffplan.ae, 9 Dec 2026)",
   "note_ar":"تجريبي: الوحدات المتاحة توضيحية لهذا الموقع التجريبي. أسعار الإطلاق غير منشورة، لذا يعرض الإطلاق واليوم أسعار البداية المنشورة (abudhabioffplan.ae، 9 ديسمبر 2026)",
   "units":[
    {"unit":"1 BR","unit_ar":"غرفة نوم","before":1900000,"now":1900000,"available":6},
    {"unit":"2 BR","unit_ar":"غرفتا نوم","before":2600000,"now":2600000,"available":8},
    {"unit":"3 BR","unit_ar":"3 غرف نوم","before":5500000,"now":5500000,"available":3},
    {"unit":"4 BR","unit_ar":"4 غرف نوم","before":8500000,"now":8500000,"available":2}]}',
 true, true, 1),

-- 3. The Canopies Sanctuary — https://abudhabioffplan.ae/yas-island/the-canopies-sanctuary-aldar-yas-point-yas-island-abu-dhabi
--    From AED 1,660,000 (studio); FAQ: 1 BR from 2.3M, 2 BR 3.4M, 2 BR + maid 3.9M, 3 BR + maid + study 5.2M.
--    55/45 plan: 5% on booking, five 10% construction instalments, 45% on handover Q1 2031. 388 residences, from 484 sq ft.
('d0a0a000-0000-4000-8000-000000000103', 'd0a0a000-0000-4000-8000-000000000001', 'The Canopies Sanctuary', 'ذا كانوبيز سانكتشواري', 'Aldar', 'الدار',
 'Yas Point, Yas Island', 'ياس بوينت، جزيرة ياس', 'Abu Dhabi', 'أبوظبي',
 'Apartment', 'شقة', 'off-plan', 'Studio, 1, 2, 3', 'استوديو، 1، 2، 3', 1660000, 'AED', 'Q1 2031', 'الربع الأول 2031',
 '55/45: 5% on booking, five 10% instalments during construction, 45% on handover', '55/45: ‏5% عند الحجز، وخمس دفعات بنسبة 10% خلال الإنشاء، و45% عند التسليم',
 null, null,
 'The next residential chapter at Yas Point, Aldar''s waterfront destination on Yas Island: 388 studio to three-bedroom residences, including layouts with maid''s rooms and studies, set among landscaped gardens, shaded canopies and spaces for work, exercise and socialising. Steps from the waterfront promenade and moments from the island''s theme parks. Starting prices: studio AED 1.66M, 1 BR AED 2.3M, 2 BR AED 3.4M, 2 BR + maid AED 3.9M, 3 BR + maid + study AED 5.2M. From 484 sq ft.',
 'الفصل السكني التالي في ياس بوينت، وجهة الدار المطلّة على الواجهة المائية في جزيرة ياس: 388 وحدة من الاستوديو حتى ثلاث غرف نوم، تشمل تصاميم بغرفة خادمة وغرفة دراسة، وسط حدائق منسّقة ومظلات ظليلة ومساحات للعمل والرياضة والتواصل. على خطوات من ممشى الواجهة المائية وقريبة من مدن الألعاب في الجزيرة. أسعار البداية: استوديو 1.66 مليون درهم، غرفة نوم 2.3 مليون، غرفتان 3.4 مليون، غرفتان مع غرفة خادمة 3.9 مليون، ثلاث غرف مع غرفة خادمة ودراسة 5.2 مليون. المساحات من 484 قدم².',
 '{"Landscaped podium gardens","Swimming pools","Children''s splash pads","Cabanas and canopy lounge","BBQ areas","Kids'' play areas","Gym","Outdoor fitness zone","Co-working lounge","Residents'' club"}',
 '{"حدائق منسّقة على المنصّة","مسابح","مناطق رذاذ للأطفال","كابانا وصالة ظليلة","مناطق شواء","مناطق لعب للأطفال","نادٍ رياضي","منطقة لياقة خارجية","صالة عمل مشتركة","نادٍ للسكان"}',
 '{"https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6af6d314dcc033cddd77cbc6_ALDAR_Canopies02_CGI16_03.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6af6d3147cdfe8f33d66ffc2_ALDAR_Canopies02_CGI21_Pool_04_noppl.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6af6d314288e39eee3245c63_ALDAR_Canopies02_CGI20_Balcony_04_noppl.webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6af6d30a90e5085e0c89c6ef_4446_WUSSOM%20BAY_APARTMENTS_LIVING_FINAL%20(1).webp","https://cdn.prod.website-files.com/65b8ae9b3af43cf735dab067/6af6d30af7f5cdfcf05c213a_4481_THE%20CANOPIES%202_INTERIOR_AMENITIES_GYM_FINAL_JF.webp"}',
 null,
 '{"label":"The Canopies Sanctuary","label_ar":"ذا كانوبيز سانكتشواري","beforeLabel":"Launch","beforeLabel_ar":"الإطلاق","nowLabel":"Today","nowLabel_ar":"اليوم",
   "note":"DEMO: units available are illustrative for this demo site. Launch prices are not published, so launch and today both show the published starting prices (abudhabioffplan.ae, 9 Dec 2026)",
   "note_ar":"تجريبي: الوحدات المتاحة توضيحية لهذا الموقع التجريبي. أسعار الإطلاق غير منشورة، لذا يعرض الإطلاق واليوم أسعار البداية المنشورة (abudhabioffplan.ae، 9 ديسمبر 2026)",
   "units":[
    {"unit":"Studio","unit_ar":"استوديو","before":1660000,"now":1660000,"available":5},
    {"unit":"1 BR","unit_ar":"غرفة نوم","before":2300000,"now":2300000,"available":6},
    {"unit":"2 BR","unit_ar":"غرفتا نوم","before":3400000,"now":3400000,"available":4},
    {"unit":"2 BR + maid","unit_ar":"غرفتان مع غرفة خادمة","before":3900000,"now":3900000,"available":3},
    {"unit":"3 BR + maid + study","unit_ar":"3 غرف مع غرفة خادمة ودراسة","before":5200000,"now":5200000,"available":2}]}',
 true, true, 2);

-- DEMO DEALS (user's request, 9 Dec 2026; local demo only). Invented sales, not Doaa's real track record:
-- every description says so and the buyers are "Demo buyer". Bought prices are each project's published starting
-- price; "worth today" is an invented demo figure. No photos of their own, so each shows its project's.
insert into public.deals (tenant_id, project_id, unit, unit_ar, project_name, project_name_ar, area, area_ar,
  property_type, property_type_ar, bedrooms, bathrooms, size, description, description_ar, amenities, amenities_ar,
  client_name, bought_price, current_value, paid, closed_on, valued_on, show_on_site, show_price, availability) values
('d0a0a000-0000-4000-8000-000000000001', 'd0a0a000-0000-4000-8000-000000000101', 'Demo: Studio, Yas Park Place', 'تجريبي: استوديو، ياس بارك بليس',
 'Yas Park Place', 'ياس بارك بليس', 'Yas Island', 'جزيرة ياس', 'Studio', 'استوديو', null, '1', '495 sq ft',
 'DEMO DEAL for this sample site, not a real sale. A studio bought at the starting price on the 50/50 plan.',
 'صفقة تجريبية لهذا الموقع النموذجي وليست بيعاً حقيقياً. استوديو اشتُري بسعر البداية بخطة 50/50.',
 '{"Off-plan","50/50 plan","Handover Q1 2030"}', '{"على المخطط","خطة 50/50","التسليم الربع الأول 2030"}',
 'Demo buyer A', 1390000, 1530000, 69500, '2026-09-10', '2026-12-09', true, true, 'sale'),
('d0a0a000-0000-4000-8000-000000000001', 'd0a0a000-0000-4000-8000-000000000102', 'Demo: 1 BR, Waterfront by Missoni', 'تجريبي: شقة غرفة نوم، ووترفرونت باي ميسوني',
 'Waterfront by Missoni', 'ووترفرونت باي ميسوني', 'Al Reem Island', 'جزيرة الريم', 'Apartment', 'شقة', '1', '2', '1,096 sq ft',
 'DEMO DEAL for this sample site, not a real sale. A 1-bedroom bought at the starting price on the 40/60 plan.',
 'صفقة تجريبية لهذا الموقع النموذجي وليست بيعاً حقيقياً. شقة بغرفة نوم اشتُريت بسعر البداية بخطة 40/60.',
 '{"Off-plan","40/60 plan","Handover Q2 2030"}', '{"على المخطط","خطة 40/60","التسليم الربع الثاني 2030"}',
 'Demo buyer B', 1900000, 2090000, 95000, '2026-08-20', '2026-12-09', true, true, 'sale'),
('d0a0a000-0000-4000-8000-000000000001', 'd0a0a000-0000-4000-8000-000000000103', 'Demo: 2 BR, The Canopies Sanctuary', 'تجريبي: شقة غرفتين، ذا كانوبيز سانكتشواري',
 'The Canopies Sanctuary', 'ذا كانوبيز سانكتشواري', 'Yas Point, Yas Island', 'ياس بوينت، جزيرة ياس', 'Apartment', 'شقة', '2', '3', null,
 'DEMO DEAL for this sample site, not a real sale. A 2-bedroom bought at the starting price on the 55/45 plan.',
 'صفقة تجريبية لهذا الموقع النموذجي وليست بيعاً حقيقياً. شقة بغرفتين اشتُريت بسعر البداية بخطة 55/45.',
 '{"Off-plan","55/45 plan","Handover Q1 2031"}', '{"على المخطط","خطة 55/45","التسليم الربع الأول 2031"}',
 'Demo buyer C', 3400000, 3740000, 170000, '2026-10-05', '2026-12-09', true, true, 'sale'),
('d0a0a000-0000-4000-8000-000000000001', 'd0a0a000-0000-4000-8000-000000000103', 'Demo: Studio, investor unit', 'تجريبي: استوديو، وحدة استثمارية',
 'The Canopies Sanctuary', 'ذا كانوبيز سانكتشواري', 'Yas Point, Yas Island', 'ياس بوينت، جزيرة ياس', 'Studio', 'استوديو', null, '1', '484 sq ft',
 'DEMO DEAL for this sample site, not a real sale. A studio bought for rental income; the buyer asked to keep the price private.',
 'صفقة تجريبية لهذا الموقع النموذجي وليست بيعاً حقيقياً. استوديو اشتُري للدخل الإيجاري، وطلب المشتري إبقاء السعر خاصاً.',
 '{"Off-plan","Rental investment"}', '{"على المخطط","استثمار إيجاري"}',
 'Demo buyer D', 1660000, 1830000, null, '2026-10-22', '2026-12-09', true, false, 'sale');

commit;
