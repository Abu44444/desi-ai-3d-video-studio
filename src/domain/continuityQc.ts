export const QC_ITEMS=[
{id:'character',label:'कैरेक्टर का चेहरा, बाल, दाढ़ी, मूँछ, कपड़े और अनुपात approved reference से मेल खाते हैं।'},
{id:'acting',label:'चेहरे के भाव, आँखों की दिशा, gestures और body acting स्वाभाविक तथा shot के अनुरूप हैं।'},
{id:'anatomy',label:'हाथ, उँगलियाँ, चेहरे और शरीर की बनावट में विकृति या अनचाहे बदलाव नहीं हैं।'},
{id:'motion',label:'चलना, gestures, वस्तुओं का संपर्क और motion physics सहज हैं; अनचाहा jitter नहीं है。'},
{id:'temporal',label:'लगातार frames में flicker, face drift, costume drift या अचानक shape बदलना नहीं है।'},
{id:'render',label:'बाल, दाढ़ी, त्वचा, कपड़े और surfaces में साफ़ detail तथा coherent materials हैं।'},
{id:'lighting',label:'Lighting, shadows, exposure, colour contrast और depth of field shot के अनुरूप हैं।'},
{id:'composition',label:'Framing, subject scale, focus और camera movement cinematic तथा readable हैं।'},
{id:'voice',label:'आवाज़, बोलने का अंदाज़ और dialogue continuity समान है।'},
{id:'location',label:'लोकेशन, बैकग्राउंड, लाइटिंग और समय में अनचाहा बदलाव नहीं है।'},
{id:'props',label:'प्रॉप्स और accessories की स्थिति तथा हाथ/दिशा सही है।'},
{id:'axis',label:'180° camera axis और screen direction बनी हुई है।'},
{id:'frames',label:'Start Frame पिछले End Frame से मेल खाता है।'},
{id:'audio',label:'केवल स्वीकृत dialogue, ambience और SFX हैं; अनचाहा BGM नहीं।'},
{id:'duration',label:'हर clip अधिकतम 10 सेकंड और कुल वीडियो 45–60 सेकंड है।'},
{id:'format',label:'आउटपुट vertical 9:16 है और कोई अनचाहा text/logo नहीं है।'},
{id:'approval',label:'Final review के बाद ही asset approved mark किया गया है।'},
] as const
export type QcChecks=Record<string,boolean>
export function qcProgress(checks:QcChecks){const passed=QC_ITEMS.filter(item=>checks[item.id]===true).length;return {passed,total:QC_ITEMS.length,complete:passed===QC_ITEMS.length,percent:Math.round(passed/QC_ITEMS.length*100)}}
