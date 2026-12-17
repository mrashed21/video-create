"""Heritage 3D scene template — "একটা ভবন, একাধিক জীবন".
One spec dict per SRT cue (12 cues x 10s = 120s default).
Formula: hook (misconception) -> era by era -> summary -> emotional close -> comment question.
Full guide: references/heritage-guide.md  |  Topic bank: references/heritage-topics.md

SHOT RULE (most important): the picture must CHANGE with the narration.
Never repeat the same shot two cues in a row — one building sitting
centre-frame for 120s kills retention. Rotate shots to match each beat:
  exterior_era        building + era flag/vehicle (hook / establishing)
  riverfront          river, boats, ghat; building on far bank
  construction        scaffolding, workers, brick piles, pulley crane
  map_context         parchment map, district highlight, pin, route
  detail_closeup      gate/dome/tomb/inscription filling frame (variant=)
  interior            arched hall (variant=court|barracks|mosque|hall)
  ruin_decay          vines, rubble, crows, broken wall, dull light
  street_life         era shops, crowd, vehicles; building behind
  restoration         scaffold, half-cleaned wall, sign board, workers
  museum_today        display cases, artifacts, visitors, rope barrier
  night_lights        lit windows, lamps, string lights, water reflection
  summary_montage     era panels side by side (panels=[dict(era=,label=),...])
  aerial_establishing top-down plan: walls, courtyard, river, roads (ending)
"""
from vc_heritage import make_heritage_scenes, heritage_thumbnail

BADGE = 'একটা ভবন, একাধিক জীবন'
BUILDING = 'fort'   # fort | palace | hall | minar | station | bridge

SPECS = [
    # 1 HOOK — break a misconception in the first 3 seconds
    dict(era='present', year='আজকের ঢাকা', era_name='পরিচিত জায়গা, অজানা গল্প',
         headline='এই ভবনটা আসলে\nশেষই হয়নি!',
         subtitle='প্রতিদিন হাজার মানুষ এই ভবনের পাশ দিয়ে যায়, কিন্তু জানে না, এটা কোনোদিন শেষই হয়নি।',
         shot='exterior_era', building=BUILDING, build=(1.0, 1.0), camera='zoom_in', badge=BADGE),
    # 2 FIRST ERA — where/when it began (river or map context)
    dict(era='mughal', year='১৬৭৮', era_name='মোগল আমল',
         subtitle='গল্পের শুরু সতেরো শতকে, যখন ঢাকা ছিল বাংলার রাজধানী, বুড়িগঙ্গার পাড়ে জমজমাট শহর।',
         shot='riverfront', building=BUILDING, build=(0.1, 0.4), camera='pan', badge=BADGE),
    # 3 CONSTRUCTION — who built it, how
    dict(era='mughal', year='নির্মাণ শুরু', era_name='হাজারো শ্রমিকের হাতে',
         subtitle='হাজারো শ্রমিক দিনরাত কাজ করে গড়ে তুলছিলেন বিশাল প্রাচীর আর গম্বুজ।',
         shot='construction', building=BUILDING, build=(0.4, 0.75), camera='orbit', badge=BADGE),
    # 4 TURNING POINT — interior or detail close-up of the key place/person
    dict(era='mughal', year='মোড় ঘুরলো', era_name='যে ঘটনায় সব বদলে গেল',
         subtitle='কিন্তু একটা ঘটনায় সব বদলে গেল, কাজ থেমে গেল মাঝপথে।',
         shot='detail_closeup', variant='tomb', building=BUILDING, build=(0.85, 0.88),
         camera='zoom_in', badge=BADGE),
    # ... continue era by era, ROTATING shots: ruin_decay -> street_life ->
    # restoration -> interior -> museum_today / night_lights ...
    # 11 SUMMARY — era panels
    dict(era='present', year='একটা ভবন', era_name='চারটা জীবন',
         subtitle='একটা ভবন, চারটা জীবন, স্বপ্ন, শোক, ধ্বংসস্তূপ, আর আজকের জাদুঘর।',
         shot='summary_montage',
         panels=[dict(era='mughal', label='১৬৭৮'), dict(era='british', label='১৮৪৪', condition='ruined'),
                 dict(era='pakistan', label='১৯৪৭'), dict(era='present', label='আজ')],
         building=BUILDING, build=(1.0, 1.0), camera='still', badge=BADGE),
    # 12 CLOSE — aerial pull-back + comment question
    dict(era='present', year='আপনি কি জানতেন?', era_name='কমেন্টে লিখুন',
         subtitle='তিনশো বছরের গল্প বুকে নিয়ে দাঁড়িয়ে আছে এই ভবন। আপনি কি জানতেন? কোন ভবনের গল্প শুনতে চান?',
         shot='aerial_establishing', building=BUILDING, build=(1.0, 1.0), camera='aerial', badge=BADGE),
]

SCENES = make_heritage_scenes(SPECS)

if __name__ == '__main__':
    heritage_thumbnail(SPECS[0], 'এই ভবনটা আসলে শেষই হয়নি!', badge=BADGE, path='thumbnail.jpg')
    print('thumbnail.jpg written')
