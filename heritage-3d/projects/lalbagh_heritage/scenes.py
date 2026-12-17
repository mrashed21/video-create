"""লালবাগ কেল্লা — Heritage 3D sample (একটা ভবন, একাধিক জীবন)
Every cue uses a DIFFERENT shot (scene changes with the narration):
exterior -> riverfront -> construction -> map -> tomb closeup -> ruin ->
street -> restoration -> barracks interior -> museum -> montage -> aerial.
120s, 12 cues x 10s, 9:16. Formula: hook -> era by era -> summary -> emotional close -> comment question.
Facts verified 17 Dec 2026: begun 1678 by Muhammad Azam Shah (son of Aurangzeb),
Pari Bibi died 1684, Shaista Khan halted work, capital moved to Murshidabad,
named Lalbagh in 1844, Archaeology Dept care from 1910, police barracks
1947-1970, museum today, mosque still in use, UNESCO tentative list (not WHS).
"""
from vc_heritage import make_heritage_scenes, heritage_thumbnail

BADGE = 'একটা ভবন, একাধিক জীবন'

SPECS = [
    dict(era='present', year='আজকের ঢাকা', era_name='লালবাগ কেল্লা',
         headline='এই কেল্লা আসলে\nশেষই হয়নি!',
         subtitle='ঢাকার লালবাগ কেল্লা দেখে মনে হয় সম্পূর্ণ একটা দুর্গ, কিন্তু সত্যি হলো, এটা কোনোদিন শেষই হয়নি।',
         shot='exterior_era', building='fort', build=(1, 1), camera='zoom_in', badge=BADGE, seed=11),
    dict(era='mughal', year='১৬৭৮', era_name='মোগল আমল',
         subtitle='ষোলোশো আটাত্তর সালে, সম্রাট আওরঙ্গজেবের ছেলে শাহজাদা মোহাম্মদ আজম শাহ বুড়িগঙ্গার পাড়ে কেল্লা বানানো শুরু করেন।',
         shot='riverfront', building='fort', build=(0.3, 0.62), camera='pan', badge=BADGE, seed=12),
    dict(era='mughal', year='কেল্লা-ই-আওরঙ্গাবাদ', era_name='স্বপ্নের রাজপ্রাসাদ',
         subtitle='নাম দেওয়া হলো কেল্লা ই আওরঙ্গাবাদ। পরিকল্পনায় ছিল মসজিদ, দরবার হল, হাম্মামখানা আর বিশাল প্রাচীর।',
         shot='construction', building='fort', build=(0.62, 0.85), camera='orbit', badge=BADGE, seed=13),
    dict(era='mughal', year='পনেরো মাস', era_name='শাহজাদা ফিরে গেলেন',
         subtitle='কিন্তু মাত্র পনেরো মাস পর বাবার ডাকে শাহজাদাকে ঢাকা ছাড়তে হলো, কাজ রয়ে গেল অর্ধেক পথে।',
         shot='map_context', building='fort', build=(0.85, 0.88), camera='zoom_out', badge=BADGE, seed=14),
    dict(era='mughal', year='১৬৮৪', era_name='পরী বিবির মৃত্যু',
         subtitle='এরপর দায়িত্ব নিলেন শায়েস্তা খাঁ। কিন্তু ষোলোশো চুরাশি সালে তাঁর মেয়ে পরী বিবি মারা গেলেন এই কেল্লাতেই।',
         shot='detail_closeup', variant='tomb', building='fort', build=(0.88, 0.9), camera='zoom_in', badge=BADGE, seed=15),
    dict(era='mughal', year='অশুভ কেল্লা', era_name='কাজ বন্ধ হয়ে গেল',
         subtitle='কথিত আছে, শোকাহত শায়েস্তা খাঁ কেল্লাটাকে অশুভ ভাবতে শুরু করেন, আর নির্মাণকাজ চিরদিনের জন্য বন্ধ হয়ে যায়।',
         shot='ruin_decay', building='fort', build=(0.9, 0.9), condition='weathered', camera='orbit', badge=BADGE, seed=16),
    dict(era='british', year='১৮৪৪', era_name='ব্রিটিশ আমল',
         subtitle='রাজধানী মুর্শিদাবাদে সরে গেলে কেল্লা পরিত্যক্ত হয়ে পড়ে। আঠারোশো চুয়াল্লিশ সালে এলাকার নাম হয় লালবাগ।',
         shot='street_life', building='fort', build=(0.9, 0.9), condition='ruined', camera='pan', badge=BADGE, seed=17),
    dict(era='british', year='১৯১০', era_name='প্রত্নতত্ত্ব বিভাগ',
         subtitle='উনিশশো দশ সালে প্রত্নতত্ত্ব বিভাগ কেল্লার দায়িত্ব নেয়, শুরু হয় সংরক্ষণের কাজ, ধীরে ধীরে ফিরতে থাকে প্রাণ।',
         shot='restoration', building='fort', build=(0.9, 0.93), condition='weathered', camera='orbit', badge=BADGE, seed=18),
    dict(era='pakistan', year='১৯৪৭–১৯৭০', era_name='পাকিস্তান আমল',
         subtitle='পাকিস্তান আমলে কেল্লার ভেতরটা পুলিশ ব্যারাক হিসেবেও ব্যবহৃত হয়েছে, অনেক জায়গায় উঠে গিয়েছিল নতুন ঘরবাড়ি।',
         shot='interior', variant='barracks', building='fort', build=(0.93, 0.94), condition='weathered', camera='pan', badge=BADGE, seed=19),
    dict(era='bangladesh', year='বাংলাদেশ', era_name='জাদুঘর আর পার্ক',
         subtitle='স্বাধীনতার পর কেল্লা হয় সংরক্ষিত ঐতিহ্য। দরবার হলে বসেছে জাদুঘর, মসজিদে আজও নামাজ হয় প্রতিদিন।',
         shot='museum_today', building='fort', build=(0.94, 0.97), condition='restored', camera='orbit', badge=BADGE, seed=20),
    dict(era='present', year='একটা কেল্লা', era_name='চারটা জীবন',
         subtitle='একটা কেল্লা, চারটা জীবন, শাহজাদার স্বপ্ন, পরী বিবির সমাধি, পরিত্যক্ত ধ্বংসস্তূপ, আর আজকের জাদুঘর।',
         shot='summary_montage', panels=[dict(era='mughal', label='১৬৭৮', build=0.85), dict(era='british', label='১৮৪৪', condition='ruined'), dict(era='pakistan', label='১৯৪৭'), dict(era='present', label='আজ')], building='fort', build=(0.97, 1.0), condition='restored', camera='still', badge=BADGE, seed=21),
    dict(era='present', year='আপনি কি জানতেন?', era_name='কমেন্টে লিখুন',
         subtitle='তিনশো বছরের বেশি সময় ধরে অসমাপ্ত এই কেল্লাই আজ ঢাকার গর্ব। আপনি কি জানতেন? কোন ভবনের গল্প শুনতে চান?',
         shot='aerial_establishing', building='fort', build=(1.0, 1.0), condition='restored', camera='aerial', badge=BADGE, seed=22),
]

SCENES = make_heritage_scenes(SPECS)

if __name__ == '__main__':
    heritage_thumbnail(SPECS[0], 'এই কেল্লা আসলে শেষই হয়নি!', badge=BADGE, path='thumbnail.jpg')
    print('thumbnail.jpg written')
