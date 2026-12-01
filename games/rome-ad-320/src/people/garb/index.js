// Garments of the people of Rome, AD 320. Importing this module defines every part below (looks.js imports it).
// Who wears what: outfits.js, outfits2.js. Colours: palette.js. Cloth shading: ../cloth_glsl.js, deco_glsl.js, wear_glsl.js.
//
// PART NAMES                                                                  (slot; body regions hidden; colour slots used)
//   tunics (slot 'garment'; cloth = GARMENT, belt = LEATHER / cord = THIRD, buckle = METAL, decoration = TRIM)
//     tunic_short     short, cord belt, the cloth bloused over it; short open sleeves: workers, slaves   (hides torso)
//     tunic_knee      to the knee, belted, short wide sleeves: the old plain tunic                       (torso)
//     tunic_long      to the knee, belted, long tight sleeves with cuffs: the usual tunic of men         (torso, uarms, farms)
//     dalmatic        wide, unbelted, to the calf, broad sleeves to the forearm                          (torso, uarms)
//     tunic_f         women: to the feet, girded under the breast, tight sleeves                         (torso, uarms, farms, thighs)
//     dalmatic_f      women: unbelted, to the instep, broad sleeves                                      (torso, uarms, thighs)
//     tunic_nursing   women: the long tunic let down from the left shoulder, sleeveless                  (thighs)
//     tunic_child     short, loose, unbelted                                                             (torso)
//     loincloth, loincloth_f   cloth wound round the hips, rolled top, an end hanging in front           (nothing)
//     breastband      women's breast band, with loincloth_f at the baths                                 (nothing)
//     bracae          close trousers to the ankle (cloth = THIRD)                                        (thighs, shins)
//   over-garments (slot 'over'; cloth = SECOND)
//     paenula, paenula_up   hooded cape to the knee, hood on the back / up     (_up hides hair)
//     birrus, birrus_up     the same to the hips
//     cape, cape_up         shoulder cape with its hood
//     sagum           rectangular cloak pinned on the right shoulder with a crossbow brooch (METAL), to the knee
//     chlamys         the same to the calf, with the tablion (TRIM) on both front edges: officials
//     palla           women's mantle over both shoulders, an end thrown across to the left shoulder
//     palla_veil      the same drawn over the head                              (hides hair)
//     toga, toga_praetexta   the banded toga of the 4th century; with the purple border (TRIM)
//   head (slot 'head')
//     veil            women's head veil falling to the shoulders (SECOND)      (hides hair)
//     pilleus         flat-topped fur cap (LEATHER), with the hair below it     (hides hair)
//     hat_straw       broad straw sun hat (THIRD), with the hair below it       (hides hair)
//     fillet          wool band tied round the head, ends hanging (TRIM)        wreath   leaves round the head (THIRD)
//   feet (slot 'feet'; LEATHER)
//     sandals         sole and straps (the bare foot shows)                     shoes    closed, to the ankle (hides feet)
//     boots           to the calf, laced (hides feet)                           fasciae  leg wrappings, ankle to knee (THIRD)
//   gear (slot 'gear')
//     belt_mil        broad belt with bronze stiffeners, buckle plate and hanging strap end (LEATHER, METAL)
//     belt_broad      the gladiator's broad bronze belt (METAL, LEATHER)       corset   thongs round the ribs: charioteers (LEATHER)
//     purse, knife    hung from the belt, right and left hip (LEATHER, METAL)
//     apron           baker's linen apron tied at the waist (THIRD)             apron_smith   hide apron with bib and neck strap (LEATHER)
//   stand-ins for missing body parts (standin.js): x_torso_m x_torso_f x_uarms x_farms x_hands x_thighs_m x_thighs_f x_shins x_feet
//
// At level 2 the small things (belts, purse, knife, corset, fillet, wreath, sandals) are empty meshes.
// A cloak or mantle goes over any tunic; trousers under any tunic; fasciae over trousers or bare legs, with shoes.
import './standin.js';
import './tunics.js';
import './cloaks.js';
import './legs.js';
import './feet.js';
import './head.js';
import './gear.js';
