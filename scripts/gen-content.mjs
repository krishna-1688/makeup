import { writeFileSync, mkdirSync } from 'node:fs';
const w = (dir, id, obj) => { mkdirSync(`src/content/${dir}`, { recursive: true }); writeFileSync(`src/content/${dir}/${id}.json`, JSON.stringify(obj, null, 2)); };
const L = (id, o) => w('looks', id, { ...o, hero: `${id}-1`, gallery: [1,2,3,4,5,6].map(n => `${id}-${n}`) });
L('temple-gold', { order:1, name:{en:'Temple gold, soft matte',ta:'கோவில் தங்கம், மென்மையான மேட்'}, ceremony:'muhurtham', finish:'satin', style:'soft-glam', longevity:'8+ hours', tags:['Satin-matte','8 hr wear','Temple jewellery'], used:['Hydrating primer','Long-wear base','Cream contour','Waterproof kajal','Setting spray'], colourFamilies:['red','maroon','gold','green'] });
L('rosewood-glam', { order:2, name:{en:'Rosewood evening glam',ta:'ரோஸ்வுட் மாலை கிளாம்'}, ceremony:'reception', finish:'matte', style:'full-glam', longevity:'10 hrs, flash-tested', tags:['Matte','Flash-tested','Sculpted eyes'], used:['Mattifying primer','HD or airbrush base','Soft-focus powder','Strip lashes','Lip liner and stain'], colourFamilies:['pink','beige','gold','blue'] });
L('peach-silk', { order:3, name:{en:'Peach silk, dewy',ta:'பீச் பட்டு, பளபளப்பு'}, ceremony:'engagement', finish:'dewy', style:'natural', longevity:'6 hrs', tags:['Dewy','Light on skin','Everyday you'], used:['Skin-prep serum','Skin-tint base','Cream blush','Brow gel','Tinted lip balm'], colourFamilies:['peach','pink','green','yellow'] });
L('ivory-kohl', { order:4, name:{en:'Ivory and kohl',ta:'ஐவரி மற்றும் கண்மை'}, ceremony:'nikah', finish:'satin', style:'soft-glam', longevity:'8 hrs', tags:['Satin','Defined kohl','Modest and elegant'], used:['Primer','Satin base','Kohl and soft shimmer','Cream highlight','Long-wear lip'], colourFamilies:['white','ivory','red','gold'] });
L('veil-and-pearl', { order:5, name:{en:'Veil and pearl',ta:'முக்காடு மற்றும் முத்து'}, ceremony:'church', finish:'satin', style:'natural', longevity:'7 hrs', tags:['Soft satin','Clean eyes','Photographs calmly'], used:['Primer','Skin-like base','Neutral palette','Lash lift','Rose lip'], colourFamilies:['white','ivory','blue'] });
L('marigold-haldi', { order:6, name:{en:'Marigold haldi glow',ta:'மஞ்சள் ஹல்தி ஒளி'}, ceremony:'haldi-mehendi', finish:'dewy', style:'natural', longevity:'4 hrs, mess-friendly', tags:['Dewy','Light and breezy','Turmeric-proof'], used:['Barrier primer','Sheer base','Cream bronzer','Waterproof mascara','Gloss'], colourFamilies:['yellow','orange','green','pink'] });

const P = (key, order, en, ta, bl, bt, inc) => w('packages', key, { key, order, name:{en,ta}, blurb:{en:bl,ta:bt}, includes: inc });
const all = ['Makeup','Hairdo','Saree draping','Jewellery setting','Flowers fixing','Lashes','Touch-up kit'];
P('muhurtham', 1, 'Muhurtham Bridal', 'முகூர்த்த மணப்பெண்', 'The full morning: skin prep to final pleat.', 'தோல் தயாரிப்பு முதல் கடைசி மடிப்பு வரை முழு காலை.', all);
P('reception', 2, 'Reception', 'வரவேற்பு', 'Camera-ready glam for the evening.', 'மாலைக்கான கேமரா தயார் கிளாம்.', all.filter(x => x !== 'Flowers fixing'));
P('engagement', 3, 'Engagement', 'நிச்சயதார்த்தம்', 'Soft, photogenic and still you.', 'மென்மையான, படங்களில் அழகான, நீங்களே.', ['Makeup','Hairdo','Saree draping','Lashes','Touch-up kit']);
P('family', 4, 'Family add-on', 'குடும்ப சேர்க்கை', 'Per person: mother, sister, friends.', 'ஒருவருக்கு: அம்மா, சகோதரி, தோழிகள்.', ['Makeup','Hairdo','Saree draping']);

const F = (i, qe, qt, ae, at) => w('faqs', `q${i}`, { order:i, q:{en:qe,ta:qt}, a:{en:ae,ta:at} });
F(1,'How early should I book?','எவ்வளவு முன்பே முன்பதிவு செய்ய வேண்டும்?','Peak muhurtham months (Aug–Feb) fill 4 to 6 months ahead. Check your date above, then send an enquiry.','முகூர்த்த காலங்கள் (ஆக–பிப்) 4–6 மாதங்களுக்கு முன்பே நிரம்பிவிடும். மேலே தேதியை பாருங்கள்.');
F(2,'Is a trial included?','டிரையல் உண்டா?','A trial is a separate booking so we can test finish, longevity and photos together. The fee is credited to your package if you confirm.','டிரையல் தனி முன்பதிவு. உறுதி செய்தால் கட்டணம் தொகுப்பில் கழிக்கப்படும்.');
F(3,'What time will you arrive?','எத்தனை மணிக்கு வருவீர்கள்?','The planner above works it out from your muhurtham time, hair style and family count. A 6 AM muhurtham usually means arriving around 2:30 AM.','மேலே உள்ள திட்டமிடுபவர் உங்கள் முகூர்த்த நேரத்தை வைத்து கணக்கிடும்.');
F(4,'Do you charge extra for early mornings?','அதிகாலைக்கு கூடுதல் கட்டணமா?','Arrivals before 5 AM carry a flat early-morning charge, shown in your planner result.','காலை 5 மணிக்கு முன் வருகைக்கு நிலையான கூடுதல் கட்டணம் உண்டு.');
F(5,'Do you travel?','பயணம் செய்வீர்களா?','Yes, across Tamil Nadu. Free within the base radius, then a per-km charge. Try the coverage map.','ஆம், தமிழ்நாடு முழுவதும். தூரத்திற்கு ஏற்ப கட்டணம்.');
F(6,'Are draping and hair included?','சேலை கட்டுதல், கூந்தல் சேர்ந்ததா?','Yes, in bridal packages: hairdo, saree draping, jewellery setting and flowers fixing.','ஆம், மணப்பெண் தொகுப்புகளில் அனைத்தும் அடங்கும்.');
F(7,'How long does the makeup last?','எவ்வளவு நேரம் நீடிக்கும்?','Built for 8+ hours of rituals, heat and hugs. Airbrush adds comfort in long, humid events.','8+ மணி நேர சடங்குகள், வெப்பத்திற்கு ஏற்றது.');
F(8,'How should I prep my skin?','தோலை எப்படி தயார் செய்வது?','Hydrate, sleep, keep to your usual routine and avoid new products or facials in the last week. For skin concerns, consult a dermatologist.','நீர் அருந்துங்கள், புதிய பொருட்களை தவிர்க்கவும். தோல் பிரச்சனைக்கு மருத்துவரை அணுகவும்.');
F(9,'What advance do you take?','முன்பணம் எவ்வளவு?','30% to hold the date, the rest a week before. Sample policy, set by each artist.','தேதியை உறுதி செய்ய 30%. மீதி ஒரு வாரத்திற்கு முன்.');

const T = (i, n, pl, en, ta) => w('testimonials', `t${i}`, { order:i, name:n, place:pl, text:{en,ta} });
T(1,'Sample bride, Priya','Trichy','She asked about my 6 AM muhurtham before my colour. My base survived the heat and every hug.','என் நிறத்திற்கு முன் முகூர்த்த நேரத்தை கேட்டார். வெப்பத்திலும் மேக்கப் நிலைத்தது.');
T(2,'Sample bride, Ayesha','Thanjavur','Nikah photos in daylight looked calm and real. I looked like me, finished.','பகல் புகைப்படங்களில் இயல்பாக, முடிந்தவாறு தெரிந்தேன்.');
T(3,'Sample bride, Anita','Madurai','The timeline she sent made my whole family relax. Everyone was ready before the band arrived.','அவர் அனுப்பிய நேரத்திட்டம் குடும்பத்தை நிம்மதியாக்கியது.');
T(4,'Sample bride, Merlin','Karur','Church lights are tricky. Her flash test saved my photos.','சர்ச் விளக்குகள் சிரமம். அவரது ஃப்ளாஷ் சோதனை உதவியது.');

w('bookedDates', 'sample', { dates: ['2027-01-15','2027-01-16','2027-01-22','2027-01-29','2027-02-05','2027-02-06','2027-02-12','2027-02-19','2027-03-05','2027-03-06','2027-03-12','2027-03-26','2027-04-09','2027-04-10'] });
const A = (id, en, ta, lat, lng) => w('serviceAreas', id, { name:{en,ta}, lat, lng });
A('trichy','Trichy','திருச்சி',10.7905,78.7047); A('thanjavur','Thanjavur','தஞ்சாவூர்',10.787,79.1378); A('pudukkottai','Pudukkottai','புதுக்கோட்டை',10.3797,78.8205);
A('karur','Karur','கரூர்',10.9601,78.0766); A('perambalur','Perambalur','பெரம்பலூர்',11.2342,78.8807); A('kumbakonam','Kumbakonam','கும்பகோணம்',10.9617,79.3881);
A('madurai','Madurai','மதுரை',9.9252,78.1198); A('salem','Salem','சேலம்',11.6643,78.146); A('coimbatore','Coimbatore','கோயம்புத்தூர்',11.0168,76.9558);
A('chennai','Chennai','சென்னை',13.0827,80.2707); A('tirunelveli','Tirunelveli','திருநெல்வேலி',8.7139,77.7567); A('erode','Erode','ஈரோடு',11.341,77.7172);
console.log('content ok');
