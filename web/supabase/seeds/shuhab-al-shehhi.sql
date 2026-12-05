-- Agent site: Shuhab Al Shehhi (شهاب الشحي) · Instagram @7d_shehab
-- A real agent, seeded on its own so the demo seed (../seed.sql) stays fictional.
-- Local only. Run it after `pnpm db:reset` (or on any local database that has the migrations):
--   docker exec -i supabase_db_<project> psql -U postgres -d postgres < supabase/seeds/shuhab-al-shehhi.sql
-- Safe to run again: it removes this agent's user and site first, then recreates them.
--
-- Login (test values for the local platform only): shuhab_alshehhi@gmail.com / password below,
-- email already confirmed. Site: http://localhost:3100/s/shuhab-alshehhi (Arabic: /ar).
--
-- Avatar: his full Instagram profile picture (@7d_shehab, 150px, the only public size), enhanced
-- (stepwise de-blocked upscale to 512px, edge-only sharpening) and set at 80% on its own blue so it fits
-- the round frame. File kept next to this one: shuhab-al-shehhi-avatar.jpg. Storage isn't seeded by SQL, so upload it once:
--   curl -X POST http://127.0.0.1:54321/storage/v1/object/media/5c0ab000-0000-4000-8000-000000000001/avatar.jpg \
--     -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" -H "x-upsert: true" -H "Content-Type: image/jpeg" \
--     --data-binary @supabase/seeds/shuhab-al-shehhi-avatar.jpg
-- In production, upload it from the dashboard (Theme > Portrait) instead; portraitUrl below is the local address.
--
-- Every figure below comes from a public source, named next to it, read on 5 Dec 2026.
-- PLACEHOLDER marks a figure no source published; it stays empty (the site hides empty fields)
-- until the agent fills it in the dashboard.

begin;

delete from public.tenants where slug = 'shuhab-alshehhi';
delete from auth.users where email = 'shuhab_alshehhi@gmail.com';

-- ───────────── platform user (email confirmed) ─────────────
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token)
values ('00000000-0000-0000-0000-000000000000', '5c0ab000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated',
  'shuhab_alshehhi@gmail.com', extensions.crypt('Shuhab2027', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{"name":"Shuhab Al Shehhi"}', now(), now(),
  '', '', '', '', '', '');

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
values (gen_random_uuid(), '5c0ab000-0000-4000-8000-0000000000a1', '5c0ab000-0000-4000-8000-0000000000a1', 'email',
  '{"sub":"5c0ab000-0000-4000-8000-0000000000a1","email":"shuhab_alshehhi@gmail.com","email_verified":true}', now(), now(), now());

-- ───────────── site ─────────────
insert into public.tenants (id, slug, name, name_ar, tagline, tagline_ar, default_locale, locales, plan, theme, ai_config, contact, nav) values
('5c0ab000-0000-4000-8000-000000000001', 'shuhab-alshehhi', 'Shuhab Al Shehhi', 'شهاب الشحي',
 'Real estate agent · Abu Dhabi', 'وسيط عقاري · أبوظبي', 'en', '{en,ar}', 'free',
 '{"preset":"desert-sand","layout":"lounge","portraitUrl":"http://127.0.0.1:54321/storage/v1/object/public/media/5c0ab000-0000-4000-8000-000000000001/avatar.jpg?v=4","backdropUrl":"https://www.modon.com/images/modoncorporatelibraries/real-estate/tara-a/hero_image_nightlight_1080x600.jpg?sfvrsn=96a477e_1","ctaLabel":"Get in touch","ctaLabel_ar":"تواصل معي","ctaHref":"/contact","fontArabic":"IBM Plex Sans Arabic"}',
 '{"provider":"auto","assistantName":"Shuhab''s Concierge","assistantName_ar":"مساعد شهاب","suggestions":["Projects in Abu Dhabi","Payment plans","Handover dates","Prices by unit type"],"suggestions_ar":["مشاريع في أبوظبي","خطط الدفع","مواعيد التسليم","الأسعار حسب نوع الوحدة"],"greeting":"Hi, I am Shuhab''s assistant. Ask me about Sei Saadiyat, Tara Park or Granada 2: prices, sizes, payment plans and handover.","greeting_ar":"مرحباً، أنا مساعد شهاب. اسألني عن ساي السعديات أو تارا بارك أو جرانادا 2: الأسعار والمساحات وخطط الدفع والتسليم.","instructions":"You represent Shuhab Al Shehhi, a real estate agent in Abu Dhabi. Be warm and concise. Quote only the figures in the project inventory and say where a figure is not published. Ask about budget, bedrooms and timeline, then offer to put the visitor in touch with Shuhab.","temperature":0.4}',
 '{"socials":{"instagram":"https://www.instagram.com/7d_shehab/"}}',
 '[{"label":"Home","label_ar":"الرئيسية","href":"/"},{"label":"Projects","label_ar":"المشاريع","href":"/projects"},{"label":"Listings","label_ar":"العقارات","href":"/track-record"},{"label":"Contact","label_ar":"تواصل معي","href":"/contact"}]'
);

insert into public.tenant_members (tenant_id, user_id, role)
values ('5c0ab000-0000-4000-8000-000000000001', '5c0ab000-0000-4000-8000-0000000000a1', 'owner');

-- ───────────── pages ─────────────
insert into public.pages (tenant_id, slug, title, title_ar, description, description_ar, sort, sections) values
('5c0ab000-0000-4000-8000-000000000001', '', 'Home', 'الرئيسية',
 'Shuhab Al Shehhi, real estate agent in Abu Dhabi: Sei Saadiyat, Tara Park and Granada 2.',
 'شهاب الشحي، وسيط عقاري في أبوظبي: ساي السعديات وتارا بارك وجرانادا 2.', 0, '[
  {"id":"h1","type":"hero-split","props":{"eyebrow":"Real estate agent · Abu Dhabi","eyebrow_ar":"وسيط عقاري · أبوظبي","title":"Abu Dhabi homes from Aldar, Modon and Bloom, with the numbers up front.","title_ar":"منازل في أبوظبي من الدار ومدن وبلووم، والأرقام أمامك من البداية.","subtitle":"Prices, sizes, payment plans and handover dates for every project, taken from the developers. Ask anything, or message me on Instagram.","subtitle_ar":"الأسعار والمساحات وخطط الدفع ومواعيد التسليم لكل مشروع، مأخوذة من المطوّرين. اسأل عن أي شيء، أو راسلني على إنستغرام.","image":"https://asset.aldar.com/damascus/launch/mp-seisaadiyat/sei_saadiyat_showcase_slide_4_desktop.webp","askPlaceholder":"e.g. What is the payment plan at Granada 2?","askPlaceholder_ar":"مثلاً: ما خطة الدفع في جرانادا 2؟"}},
  {"id":"f1","type":"featured-projects","props":{"title":"Projects","title_ar":"المشاريع","subtitle":"Three Abu Dhabi projects, with the figures buyers ask for on every card.","subtitle_ar":"ثلاثة مشاريع في أبوظبي، مع الأرقام التي يسأل عنها المشترون على كل بطاقة.","limit":3}},
  {"id":"l1","type":"quick-links","props":{"items":[{"title":"Browse projects","title_ar":"تصفّح المشاريع","body":"Sei Saadiyat, Tara Park and Granada 2","body_ar":"ساي السعديات وتارا بارك وجرانادا 2","href":"/projects","icon":"building"},{"title":"Follow on Instagram","title_ar":"تابعني على إنستغرام","body":"@7d_shehab","body_ar":"@7d_shehab","href":"https://www.instagram.com/7d_shehab/","icon":"person"},{"title":"Get in touch","title_ar":"تواصل معي","body":"Send your budget and the unit you want","body_ar":"أرسل ميزانيتك والوحدة التي تريدها","href":"/contact","icon":"chat"}]}},
  {"id":"c1","type":"cta","props":{"title":"Looking at one of these projects?","title_ar":"تفكّر في أحد هذه المشاريع؟","body":"Tell me your budget, bedrooms and timeline, and I will come back to you.","body_ar":"أخبرني بميزانيتك وعدد الغرف وإطارك الزمني، وسأعود إليك.","ctaLabel":"Get in touch","ctaLabel_ar":"تواصل معي","ctaHref":"/contact"}}
]'),
('5c0ab000-0000-4000-8000-000000000001', 'contact', 'Contact', 'تواصل معي', 'Contact Shuhab Al Shehhi', 'تواصل مع شهاب الشحي', 1, '[
  {"id":"k1","type":"contact","props":{"title":"Get in touch","title_ar":"تواصل معي","subtitle":"Questions about a project? Leave your details, or message me on Instagram @7d_shehab.","subtitle_ar":"لديك سؤال عن مشروع؟ اترك بياناتك، أو راسلني على إنستغرام @7d_shehab."}}
]');

-- ───────────── projects ─────────────
-- "The numbers buyers ask for" = price_from + currency, handover, payment_plan, roi (expected yield).
-- "Price growth" = price_growth (launch vs today, per unit type).
insert into public.projects (id, tenant_id, title, title_ar, developer, developer_ar, area, area_ar, city, city_ar,
  property_type, property_type_ar, status, bedrooms, bedrooms_ar, price_from, currency, handover, handover_ar,
  payment_plan, payment_plan_ar, roi, roi_ar, description, description_ar, amenities, amenities_ar, images,
  brochure_url, price_growth, for_sale, featured, sort) values

-- available counts on all three projects are DEMO numbers (user's request, local demo only); no public per-type counts exist.
-- 1. Sei Saadiyat — https://www.aldar.com/properties/en/seisaadiyat (Arabic name from /properties/ar/seisaadiyat).
--    Aldar's page shows no figures in text; figures from Property Finder's project page
--    (https://www.propertyfinder.ae/en/new-projects/aldar-properties-pjsc/sei-saadiyat):
--    price_from 2,950,000: its FAQ ("start from AED 2,950,000"); its unit table says 1 BR from 3M.
--    1 BR from 3M, 2 BR 4.5M, 3 BR 8.4M, 2 BR duplex 7.5M (unit table). Handover Q4 2030. Plan 5/45/50.
--    PLACEHOLDER roi: no yield published.
--    price_growth: launch = real starting prices (Property Finder). TODAY = DEMO FIGURES (+10–15%), invented for
--    the demo site at the user's request and labelled as demo on the page. Replace before any real publishing.
--    Area context in the description: Saadiyat apartment values ~+21% YoY in H1 2026, cited by
--    https://www.mpinv.ae/saadiyat-island from a developer brochure (island-wide, not this project).
('5c0ab000-0000-4000-8000-000000000101', '5c0ab000-0000-4000-8000-000000000001', 'Sei Saadiyat', 'ساي السعديات', 'Aldar', 'الدار',
 'Saadiyat Cultural District, Saadiyat Island', 'المنطقة الثقافية، جزيرة السعديات', 'Abu Dhabi', 'أبوظبي',
 'Apartment, Duplex', 'شقة، دوبلكس', 'off-plan', '1, 2, 3', '1، 2، 3', 2950000, 'AED', 'Q4 2030', 'الربع الرابع 2030',
 '5/45/50: 5% at launch, 45% during construction, 50% on handover', '5/45/50: ‏5% عند الإطلاق، و45% خلال الإنشاء، و50% عند التسليم',
 null, null,
 'Aldar''s residential project in the Saadiyat Cultural District, inspired by balance, simplicity and a more mindful way of living, with calm interiors and spaces that leave room to breathe. One-, two- and three-bedroom apartments and two-bedroom duplexes. Listed starting prices: 1 BR from AED 3M, 2 BR from AED 4.5M, 2 BR duplex from AED 7.5M, 3 BR from AED 8.4M. Market context: Saadiyat Island apartment values rose about 21% year on year in H1 2026 (island-wide figure from a developer brochure, via mpinv.ae; not this project''s own prices).',
 'مشروع سكني من الدار في المنطقة الثقافية بجزيرة السعديات، مستوحى من التوازن والبساطة ونمط عيش أكثر هدوءاً، بتصاميم داخلية هادئة ومساحات تترك مجالاً للتنفّس. شقق بغرفة وغرفتين وثلاث غرف نوم، ودوبلكس بغرفتين. الأسعار المعلنة: غرفة نوم من 3 ملايين درهم، غرفتان من 4.5 مليون درهم، دوبلكس بغرفتين من 7.5 مليون درهم، ثلاث غرف من 8.4 مليون درهم. للمقارنة: ارتفعت قيمة الشقق في جزيرة السعديات بنحو 21% على أساس سنوي في النصف الأول من 2026 (رقم على مستوى الجزيرة من كتيّب أحد المطوّرين عبر mpinv.ae، وليس أسعار هذا المشروع).',
 '{"Indoor swimming pool","Landscaped gardens","Gym","Children''s play area","Restaurants","CCTV security"}',
 '{"مسبح داخلي","حدائق منسّقة","نادٍ رياضي","منطقة لعب للأطفال","مطاعم","مراقبة أمنية بالكاميرات"}',
 '{"https://asset.aldar.com/damascus/launch/mp-seisaadiyat/sei_saadiyat_showcase_slide_4_desktop.webp","https://asset.aldar.com/damascus/launch/mp-seisaadiyat/sei_saadiyat_showcase_slide_2_desktop.webp","https://asset.aldar.com/damascus/launch/mp-seisaadiyat/sei_saadiyat_specification_slide_2_desktop.webp","https://asset.aldar.com/damascus/launch/mp-seisaadiyat/sei_saadiyat_properties_carousel_1.webp"}',
 null,
 '{"label":"Sei Saadiyat","label_ar":"ساي السعديات","beforeLabel":"Launch","beforeLabel_ar":"الإطلاق","nowLabel":"Today","nowLabel_ar":"اليوم",
   "note":"DEMO FIGURES: today’s prices and units available are illustrative for this demo site, not actual prices. Launch: published starting prices",
   "note_ar":"أرقام تجريبية: أسعار اليوم والوحدات المتاحة توضيحية لهذا الموقع التجريبي وليست أسعاراً فعلية. الإطلاق: أسعار البداية المنشورة",
   "units":[
    {"unit":"1 BR","unit_ar":"غرفة نوم","before":3000000,"now":3360000,"available":6},
    {"unit":"2 BR","unit_ar":"غرفتا نوم","before":4500000,"now":5180000,"available":4},
    {"unit":"2 BR duplex","unit_ar":"دوبلكس بغرفتين","before":7500000,"now":8250000,"available":2},
    {"unit":"3 BR","unit_ar":"3 غرف نوم","before":8400000,"now":9490000,"available":3}]}',
 true, true, 0),

-- 2. Tara Park — https://www.modon.com/real-estate/tara-park (Factsheet + FAQ).
--    Factsheet averages: 1 BR 81–103 sqm, avg 1.68m; 2 BR 120–214 sqm, avg 2.68m; 3 BR 186–238 sqm, avg 3.68m.
--    Payment 40/60 (5% booking, 35% staggered, 60% on completion). Handover Q2 2030.
--    price_from 1,600,000: Property Finder launch price, 1 BR from 1.6M
--    (https://www.propertyfinder.ae/en/new-projects/modon-properties/tara-park); Modon publishes averages only.
--    Developer sell-out: Modon release, 29 Apr 2026 (834 apartments, six towers, nearing AED 2bn). Status stays
--    off-plan and for_sale = true for resale units (Property Finder: 41 resale properties; Dubizzle 2 BR asks).
--    PLACEHOLDER roi: no yield published.
--    price_growth: launch = real Property Finder "from" prices (1 BR 1.6M / 871 sq ft, 2 BR 2.6M / 1,302, 3 BR 3.6M / 1,571).
--    TODAY = DEMO FIGURES (+18–22%), invented for the demo site at the user's request and labelled as demo on the
--    page (the only real today figure is 2 BR resale asks of AED 2.5–2.9M on Dubizzle, Dec 2026).
--    Replace before any real publishing.
('5c0ab000-0000-4000-8000-000000000102', '5c0ab000-0000-4000-8000-000000000001', 'Tara Park', 'تارا بارك', 'Modon', 'مدن',
 'Reem Island', 'جزيرة الريم', 'Abu Dhabi', 'أبوظبي',
 'Apartment', 'شقة', 'off-plan', '1, 2, 3', '1، 2، 3', 1600000, 'AED', 'Q2 2030', 'الربع الثاني 2030',
 '40/60: 5% on booking, 35% during construction, 60% on completion', '40/60: ‏5% عند الحجز، و35% خلال الإنشاء، و60% عند الإنجاز',
 null, null,
 'Modon''s apartments on Reem Island, directly opposite Reem Mall, set around landscaped podiums with garden views; 5 minutes from Downtown Abu Dhabi and ADGM. Average prices from Modon: 1 BR (81–103 sqm) AED 1.68M, 2 BR (120–214 sqm) AED 2.68M, 3 BR (186–238 sqm) AED 3.68M. Freehold. Modon announced the sell-out in April 2026; ask about resale units.',
 'شقق من مدن في جزيرة الريم مقابل ريم مول مباشرة، حول منصّات منسّقة بإطلالات على الحدائق؛ على بُعد 5 دقائق من وسط أبوظبي وسوق أبوظبي العالمي. متوسط الأسعار من مدن: غرفة نوم (81–103 م²) ‏1.68 مليون درهم، غرفتان (120–214 م²) ‏2.68 مليون درهم، ثلاث غرف (186–238 م²) ‏3.68 مليون درهم. تملّك حر. أعلنت مدن بيع المشروع بالكامل في أبريل 2026؛ اسأل عن وحدات إعادة البيع.',
 '{"Swimming pools","Gym","Padel","Multi-sports court","Yoga studio","Children''s playroom","Coworking and study zone","Shaded garden lounge"}',
 '{"مسابح","نادٍ رياضي","بادل","ملعب متعدد الرياضات","استوديو يوغا","غرفة لعب للأطفال","مساحة عمل ودراسة","استراحة حديقة مظلّلة"}',
 '{"https://www.modon.com/images/modoncorporatelibraries/real-estate/tara-a/hero_image_nightlight_1080x600.jpg?sfvrsn=96a477e_1","https://www.modon.com/images/modoncorporatelibraries/real-estate/tara-a/gallery/exterior/tara-park-swimming-pool-view.jpg?sfvrsn=c1c16395_5","https://www.modon.com/images/modoncorporatelibraries/real-estate/tara-a/gallery/interior/tara-park-lobby.jpg?sfvrsn=4065ea95_1"}',
 null,
 '{"label":"Tara Park","label_ar":"تارا بارك","beforeLabel":"Launch","beforeLabel_ar":"الإطلاق","nowLabel":"Today","nowLabel_ar":"اليوم",
   "note":"DEMO FIGURES: today’s prices and units available are illustrative for this demo site, not actual prices. Launch: published starting prices",
   "note_ar":"أرقام تجريبية: أسعار اليوم والوحدات المتاحة توضيحية لهذا الموقع التجريبي وليست أسعاراً فعلية. الإطلاق: أسعار البداية المنشورة",
   "units":[
    {"unit":"1 BR","unit_ar":"غرفة نوم","size":"871 sq ft","size_ar":"871 قدم²","before":1600000,"now":1950000,"available":5},
    {"unit":"2 BR","unit_ar":"غرفتا نوم","size":"1,302 sq ft","size_ar":"1,302 قدم²","before":2600000,"now":3100000,"available":3},
    {"unit":"3 BR","unit_ar":"3 غرف نوم","size":"1,571 sq ft","size_ar":"1,571 قدم²","before":3600000,"now":4250000,"available":2}]}',
 true, true, 1),

-- 3. Granada 2 — brochure https://bloomholding.com/application/files/7317/4496/5671/Granada_2_E-Brochure.pdf
--    (floor plans; sizes = total sellable area incl. max terrace). The brochure has no prices.
--    Today's prices + payment plan: Bloom's Granada II unit pages
--    (https://bloomholding.com/what-we-do/properties/bloom-living/{studio-granada-2-1,one-bedroom-granada-2,two-bedrooms-granada-2,three-bedrooms-granada-2}):
--    Studio from 720,000 (366 sq ft), 1 BR from 1,120,000 (624), 2 BR from 1,710,000 (1,065), 3 BR from 2,570,000 (1,808).
--    Handover Q1 2028: Bloom press release, 5 May 2025. Launch "from" prices: studio = project starting price
--    AED 630,000 in that release; 1/2/3 BR = Property Finder (third-party) launch prices 690K / 990K / 1.8M
--    (https://www.propertyfinder.ae/en/new-projects/bloom-properties/bloom-living-granada-2).
--    PLACEHOLDER roi: no yield published.
('5c0ab000-0000-4000-8000-000000000103', '5c0ab000-0000-4000-8000-000000000001', 'Granada 2', 'جرانادا 2', 'Bloom Holding', 'بلوم القابضة',
 'Bloom Living, Zayed City', 'بلووم ليفينج، مدينة زايد', 'Abu Dhabi', 'أبوظبي',
 'Apartment', 'شقة', 'off-plan', 'Studio, 1, 2, 3', 'استوديو، 1، 2، 3', 720000, 'AED', 'Q1 2028', 'الربع الأول 2028',
 '5/45/50: 5% down payment, 45% during construction, 50% on handover', '5/45/50: ‏5% دفعة أولى، و45% خلال الإنشاء، و50% عند التسليم',
 null, null,
 'The second phase of Granada: Mediterranean-inspired apartments across eight low-rise buildings in Bloom Living, Zayed City, close to Zayed International Airport. Studios to three bedrooms with high ceilings, large windows and wide balconies. Sizes from the brochure (total incl. terrace): studio 50–58 sqm, 1 BR 58–102 sqm, 2 BR 94–148 sqm, 2 BR + maid 130–186 sqm, 3 BR 167–253 sqm.',
 'المرحلة الثانية من جرانادا: شقق مستوحاة من العمارة المتوسطية في ثمانية مبانٍ منخفضة الارتفاع ضمن بلووم ليفينج في مدينة زايد، قرب مطار زايد الدولي. من الاستوديو حتى ثلاث غرف نوم، بأسقف عالية ونوافذ كبيرة وشرفات واسعة. المساحات من الكتيّب (الإجمالية مع الشرفة): استوديو 50–58 م²، غرفة نوم 58–102 م²، غرفتان 94–148 م²، غرفتان مع غرفة خادمة 130–186 م²، ثلاث غرف 167–253 م².',
 '{"Swimming pools","Fitness spaces","Cafés","Lounge areas","Kids play areas","Shaded playgrounds"}',
 '{"مسابح","مساحات للياقة البدنية","مقاهٍ","صالات جلوس","مناطق لعب للأطفال","ملاعب مظلّلة"}',
 '{"https://bloomholding.com/application/files/cache/thumbnails/ea2ff367e5eb84cba258cb7c8a477ff1.jpg","https://bloomholding.com/application/files/cache/thumbnails/f1e83b49df1e77bb4c3dcb34110309b0.jpg","https://bloomholding.com/application/files/cache/thumbnails/f82070562f3d513066c8ddc0a2f3d19f.webp"}',
 'https://bloomholding.com/application/files/7317/4496/5671/Granada_2_E-Brochure.pdf',
 '{"label":"Granada 2","label_ar":"جرانادا 2","beforeLabel":"Launch","beforeLabel_ar":"الإطلاق","nowLabel":"Today","nowLabel_ar":"اليوم",
   "note":"DEMO: units available are illustrative for this demo site. Starting prices. Today: Bloom Holding Granada II pages, Dec 2026. Launch: studio from Bloom''s May 2025 launch release (AED 630,000 project starting price); 1–3 BR from Property Finder''s launch prices",
   "note_ar":"تجريبي: الوحدات المتاحة توضيحية لهذا الموقع التجريبي. أسعار البداية. اليوم: صفحات جرانادا 2 لدى بلوم القابضة، ديسمبر 2026. الإطلاق: الاستوديو من بيان الإطلاق لبلوم في مايو 2025 (سعر بداية المشروع 630,000 درهم)؛ والغرف 1–3 من أسعار الإطلاق في بروبرتي فايندر",
   "units":[
    {"unit":"Studio","unit_ar":"استوديو","size":"from 366 sq ft","size_ar":"من 366 قدم²","before":630000,"now":720000,"available":4},
    {"unit":"1 BR","unit_ar":"غرفة نوم","size":"from 624 sq ft","size_ar":"من 624 قدم²","before":690000,"now":1120000,"available":6},
    {"unit":"2 BR","unit_ar":"غرفتا نوم","size":"from 1,065 sq ft","size_ar":"من 1,065 قدم²","before":990000,"now":1710000,"available":3},
    {"unit":"3 BR","unit_ar":"3 غرف نوم","size":"from 1,808 sq ft","size_ar":"من 1,808 قدم²","before":1800000,"now":2570000,"available":2}]}',
 true, true, 2);

-- DEMO DEALS (user's request, 5 Dec 2026; local demo only). Invented sales, not Shuhab's real track record:
-- every description says so and the buyers are "Demo buyer". Bought prices are the projects' published launch
-- prices; "worth today" is the seed's demo today-price (Granada 2: Bloom's real Dec 2026 price). No photos of
-- their own, so each shows its project's. Replace with Shuhab's real deals before any real publishing.
insert into public.deals (tenant_id, project_id, unit, unit_ar, project_name, project_name_ar, area, area_ar,
  property_type, property_type_ar, bedrooms, bathrooms, size, description, description_ar, amenities, amenities_ar,
  client_name, bought_price, current_value, paid, closed_on, valued_on, show_on_site, show_price, availability) values
('5c0ab000-0000-4000-8000-000000000001', '5c0ab000-0000-4000-8000-000000000101', '2 BR, Saadiyat Cultural District', 'شقة غرفتين، المنطقة الثقافية في السعديات',
 'Sei Saadiyat', 'ساي السعديات', 'Saadiyat Island', 'جزيرة السعديات', 'Apartment', 'شقة', '2', '3', null,
 'DEMO DEAL for this sample site, not a real sale. A 2-bedroom bought at the launch price on the 5/45/50 plan, now offered for resale.',
 'صفقة تجريبية لهذا الموقع النموذجي وليست بيعاً حقيقياً. شقة بغرفتين اشتُريت بسعر الإطلاق بخطة 5/45/50، ومعروضة الآن لإعادة البيع.',
 '{"Off-plan","5/45/50 plan","Handover Q4 2030"}', '{"على المخطط","خطة 5/45/50","التسليم الربع الرابع 2030"}',
 'Demo buyer A', 4500000, 5180000, 675000, '2025-10-15', '2026-12-05', true, true, 'sale'),
('5c0ab000-0000-4000-8000-000000000001', '5c0ab000-0000-4000-8000-000000000102', '1 BR, podium garden view', 'شقة غرفة نوم، إطلالة على حديقة البوديوم',
 'Tara Park', 'تارا بارك', 'Reem Island', 'جزيرة الريم', 'Apartment', 'شقة', '1', '2', '871 sq ft',
 'DEMO DEAL for this sample site, not a real sale. A 1-bedroom bought at launch on the 40/60 plan before the project sold out.',
 'صفقة تجريبية لهذا الموقع النموذجي وليست بيعاً حقيقياً. شقة بغرفة نوم اشتُريت عند الإطلاق بخطة 40/60 قبل نفاد المشروع.',
 '{"Off-plan","40/60 plan","Opposite Reem Mall"}', '{"على المخطط","خطة 40/60","مقابل ريم مول"}',
 'Demo buyer B', 1600000, 1950000, 400000, '2025-12-02', '2026-12-05', true, true, 'sale'),
('5c0ab000-0000-4000-8000-000000000001', '5c0ab000-0000-4000-8000-000000000103', '1 BR, courtyard side', 'شقة غرفة نوم، جهة الفناء',
 'Granada 2', 'جرانادا 2', 'Bloom Living, Zayed City', 'بلوم ليفينج، مدينة زايد', 'Apartment', 'شقة', '1', '2', '624 sq ft',
 'DEMO DEAL for this sample site, not a real sale. A 1-bedroom bought at launch in May 2025; Bloom''s price for the same type is now higher.',
 'صفقة تجريبية لهذا الموقع النموذجي وليست بيعاً حقيقياً. شقة بغرفة نوم اشتُريت عند الإطلاق في مايو 2025، وسعر بلوم للنوع نفسه أعلى الآن.',
 '{"Off-plan","5/45/50 plan","Handover Q1 2028"}', '{"على المخطط","خطة 5/45/50","التسليم الربع الأول 2028"}',
 'Demo buyer C', 690000, 1120000, 241500, '2025-05-20', '2026-12-05', true, true, 'sale'),
('5c0ab000-0000-4000-8000-000000000001', '5c0ab000-0000-4000-8000-000000000103', 'Studio, investor unit', 'استوديو، وحدة استثمارية',
 'Granada 2', 'جرانادا 2', 'Bloom Living, Zayed City', 'بلوم ليفينج، مدينة زايد', 'Studio', 'استوديو', null, '1', '366 sq ft',
 'DEMO DEAL for this sample site, not a real sale. A studio bought for rental income; the buyer asked to keep the price private.',
 'صفقة تجريبية لهذا الموقع النموذجي وليست بيعاً حقيقياً. استوديو اشتُري للدخل الإيجاري، وطلب المشتري إبقاء السعر خاصاً.',
 '{"Off-plan","Rental investment"}', '{"على المخطط","استثمار إيجاري"}',
 'Demo buyer D', 630000, 720000, null, '2025-06-10', '2026-12-05', true, false, 'sale');

commit;
