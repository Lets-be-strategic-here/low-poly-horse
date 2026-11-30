# Bring the g1 (batches 1-2) and g4 (batches 9-11) patches in line with the verification votes
# (skeptic + blind reader + tie-breaker; decisions-g1g4.json). Rules used:
#  - 'apply': keep the proposed value; 'apply-other': use the value the readers agreed on; 'keep-old' / 'disputed': drop the change.
#  - an unchanged field that two independent blind readers both read differently from the data (and like each other) is changed too;
#    one reader alone only adds a note to `uncertain`.
import json, os, sys
base = os.path.dirname(os.path.abspath(__file__)) + '/'

def load(g): return json.load(open(base + g + '-patches.json', encoding='utf-8'))
def save(g, p): json.dump(p, open(base + g + '-patches.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def add_unc(e, *items):
    e.setdefault('addUncertain', [])
    e['addUncertain'] += [x for x in items if x not in e['addUncertain']]
def add_src(e, *items):
    e.setdefault('addSources', [])
    e['addSources'] += [x for x in items if x not in e['addSources']]

# ---------------- g1 ----------------
p = load('g1'); by = {e['id']: e for e in p}

e = by['speed-symboli']            # LH, RH pastern: apply. The blind reader also saw a small star and LF up to the pastern.
e['removeUncertain'] = ['legs.LH', 'legs.RH']
e['addUncertain'] = ['face.type (one check saw a small star in the JRA gallery)', 'legs.LF height (one check read pastern, not coronet)']

e = by['symboli-rudolf']           # proposed sock; all three readers read fetlock
e['set'] = {'legs.LH': "'fetlock'"}

e = by['sirius-symboli']           # owner and silks wording confirmed by the skeptic and the blind reader (plain green sleeves, no red hoop)
e['set'] = {'silks.owner': "'和田共弘'", 'silks.desc': "'緑、白襷 (green, white sash)'"}

e = by['gold-city']                # LF stocking (3 readers), RF pastern, RH sock; face: both blind readers read a blaze; hood white
e['set']['legs.LF'] = "'stocking'"
e['set']['face.type'] = "'blaze'"
e['set']['face.notes'] = "'\"額から鼻筋へ白い流星\" (四白流星): one unbroken band of white from under the forelock down the nose, fairly narrow at eye level, widening below the noseband to cover the front of the muzzle and the nostrils; about a third of the face wide, so a blaze (unhooded 1989 photo; the white nose shows below the hood in the 1987 Derby photo).'"
e['addUncertain'] = ['legs sides (medium)', 'legs.LH height (one check read pastern)', 'gear.hoodColors.trim (one check saw pale blue-grey edging round the eye cups of the white hood)']
add_src(e, 'https://mille37717.livedoor.blog/archives/19778153.html')

e = by['bamboo-memory']            # LF, RF, LH sock: apply; RH: both blind readers read sock
e['set']['legs.RH'] = "'sock'"
e['addUncertain'] = ['legs.RF height (one check read stocking)']

e = by['mejiro-ardan']             # hood: all three readers found NO hood in the signature race, so nothing changes
e.pop('set', None); e.pop('change', None)

# ---------------- g4 ----------------
p4 = load('g4'); by4 = {e['id']: e for e in p4}

e = by4['king-halo']               # both hinds white: RH fetlock (3 readers); LH pastern or fetlock (2-2): the two blind readers' fetlock is used
e['set'] = {'legs.LH': "'fetlock'", 'legs.RH': "'fetlock'"}
e['addUncertain'] = ['legs.LH height (pastern or fetlock; checkers split 2-2, the white sits a little lower than on the RH)']
add_src(e, 'https://www.jbis.or.jp/horse/0000294840/', 'https://en.netkeiba.com/db/horse/horse_photo_list.html?id=1995103211'.replace('1995103211', '1995108676') if False else 'https://www.jbis.or.jp/horse/0000294840/')

e = by4['special-week']            # face: apply; hind legs: all three readers confirm the data (LH none, RH pastern)
e['set'].pop('legs.LH', None); e['set'].pop('legs.RH', None)
e.pop('addUncertain', None)
add_src(e, 'https://en.netkeiba.com/db/horse/horse_photo_list.html?id=1995103211')

e = by4['calstone-light-o']        # RH: all three readers read stocking; LH: both blind readers read a coronet
e['set'] = {'legs.RH': "'stocking'", 'legs.LH': "'coronet'"}
e['addUncertain'] = ['legs.RH height (the first check read sock; three later checks read stocking)']

e = by4['dantsu-flame']            # which hind is higher: 2-2, so the data stays (LH fetlock, RH sock)
e.pop('set', None); e.pop('change', None)
e['removeUncertain'] = ['legs.LH / legs.RH']
e['addUncertain'] = ['legs.LH / legs.RH (both hinds white, one to the fetlock and one to mid-cannon; four checks split 2-2 on which is which, so the data keeps LH fetlock, RH sock)']
add_src(e, 'https://uma-furi.com/wp-content/uploads/2023/06/FH020021.jpg')

e = by4['durandal']                # the data had the whites mirrored: white is on RF and LH, not LF and RH; face is a star-stripe-snip
e['set'] = {
    'legs.LF': "'none'", 'legs.RF': "'fetlock'", 'legs.LH': "'sock'", 'legs.RH': "'none'",
    'face.type': "'star-stripe-snip'",
    'face.notes': "'Unhooded stud photos (uma-furusato, netkeiba): a wider star between the eyes narrows to a thin stripe down the nasal bone and reaches the muzzle, with pink skin between the nostrils. It stays well under the width of the nasal bone, so a stripe, not a blaze. Legs: white on the RF and the LH only (diagonal), the LH clearly higher; the front views settle the sides (white fore on the viewer’s left, white hind on the viewer’s right).'",
}
e['removeUncertain'] = ['legs', 'face.type']
e['addUncertain'] = ['legs.RF height (pastern or fetlock; checkers split)', 'legs.LH height (fetlock or sock; checkers split)']
add_src(e, 'https://uma-furusato.com/search_horse/0000619835.html?gallery', 'https://en.netkeiba.com/db/horse/horse_photo_list.html?id=1999106756')

e = by4['fine-motion']             # LH fetlock, RH none: apply. The blind reader also read a stripe on the face and both fores a step higher.
e['removeUncertain'] = ['legs']
e['addUncertain'] = ['face.type (one check saw a stripe joining the star and the snip)', 'legs.LF / legs.RF heights (one check read fetlock, not pastern)']

# tidy the king-halo source helper above
by4['king-halo']['addSources'] = [u for u in dict.fromkeys(by4['king-halo']['addSources'])]

save('g1', p); save('g4', p4)
print('ok')
