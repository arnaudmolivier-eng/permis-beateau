-- Balisa : import des 20 fiches de cours du CRR, au statut brouillon.
-- Fichier généré par scripts/generer-imports-crr.mjs à partir de contenu/crr/fiches/fiches_crr.json.
-- À coller dans Supabase > SQL Editor, puis « Run », APRÈS le script migrations/20261214000000_crr.sql.
-- Peut être relancé : chaque fiche est mise à jour (titre, contenu, ordre) sans créer de doublon.
-- Le statut n'est jamais modifié par un nouvel import : une fiche publiée reste publiée.
insert into public.fiches (theme_id, titre, contenu, ordre, statut, cle_import)
select t.id, v.titre, v.contenu, v.ordre, 'brouillon', 'crr/' || v.theme_slug
from (values
  ('crr-reglementation', 'Le cadre réglementaire : OMI, SOLAS, UIT et le CRR', 'Avant de parler dans une VHF, il faut savoir qui fixe les règles et quel titre vous autorise à émettre. Bonne nouvelle : ce cadre tient en quelques noms.

## Les organisations internationales

| Organisation | Ce qu''elle fait |
|---|---|
| **OMI** (Organisation maritime internationale) | Agence de l''ONU dédiée à la sécurité en mer. Elle porte la convention **SOLAS**. |
| **SOLAS** (Safety Of Life At Sea) | Convention qui fixe les normes minimales des navires de commerce. Son **chapitre IV** liste les équipements radio obligatoires, sur la base du SMDSM. |
| **UIT** (Union internationale des télécommunications) | Agence de l''ONU qui coordonne les télécommunications mondiales. Elle publie le **Règlement des radiocommunications (RR)** : fréquences, procédures d''appel, certificats, licences. |

Pour retenir la différence : l''OMI s''occupe des **navires**, l''UIT des **ondes**.

## Le CRR et ses équivalents

Le CRR (certificat restreint de radiotéléphoniste) est défini par un arrêté du 18 mai 2005. Son équivalent international s''appelle le **Short Range Certificate (SRC)**. Avec le CRR, vous pouvez utiliser **tous les types de VHF marine** : fixe ou portative, avec ou sans ASN, en France comme à l''étranger. Il est aussi valable **en fluvial**.

## Quel titre pour quelle VHF ?

| Où naviguez-vous ? | Quelle VHF ? | Titre exigé |
|---|---|---|
| Eaux étrangères ou internationales | Toutes | **CRR** (ou équivalent) |
| Eaux françaises | Portative **sans ASN**, 6 W maximum | Aucun |
| Eaux françaises | VHF **fixe**, ou portative **avec ASN** | **Permis plaisance ou CRR** |

Quel que soit le cas, le bateau doit aussi avoir une **licence de station** (voir la fiche suivante). Le titre concerne la personne, la licence concerne le bateau.

## À retenir

- OMI = sécurité des navires, porte SOLAS. UIT = télécommunications, publie le RR.
- CRR = SRC à l''international ; valable en mer et en fluvial.
- À l''étranger, le CRR est obligatoire.
- En France, seule la petite portative sans ASN (6 W maximum) se passe de titre.

## Le piège
La fonction **ASN** change tout : une portative avec ASN demande au minimum le permis plaisance ou le CRR, même dans les eaux françaises.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 5-6.*
', 1),
  ('crr-licence-equipements', 'Licence, MMSI, documents et équipements de bord', 'Le CRR, c''est votre « permis » de radio. La **licence**, c''est l''autorisation donnée au **bateau**. Les deux sont nécessaires, et les contrôleurs peuvent demander à les voir.

## La licence de station de navire

Toute VHF, balise de détresse ou autre émetteur à bord exige une licence. Elle est délivrée par l''**ANFR** (Agence nationale des fréquences).

- **Gratuite**, **valable un an**, **renouvelée chaque année**.
- Il faut un bateau immatriculé ou enregistré en France.
- Elle indique le titulaire, le bateau, son **MMSI**, son **indicatif d''appel** et la liste du matériel radio.
- Un changement de matériel, de propriétaire ou de coordonnées doit être signalé.

## Indicatif d''appel et MMSI

| Identifiant | Ce que c''est | À savoir |
|---|---|---|
| **Indicatif d''appel** (call sign) | Le « nom radio » du bateau, en lettres et chiffres | Il reste attaché au **bateau**, même s''il change de propriétaire, tant qu''il garde le pavillon français. |
| **MMSI** | Un numéro unique de **9 chiffres** | Il permet aux secours d''identifier le bateau et son propriétaire. **Interdit** de le réutiliser sur un autre bateau. |

## Quels équipements emporter ? (plaisance, 24 m maximum)

| Zone de navigation | Matériel radio obligatoire |
|---|---|
| Jusqu''à 6 milles d''un abri | Aucun |
| De 6 à 60 milles (semi-hauturier) | **VHF fixe** |
| Au-delà de 60 milles (hauturier) | **VHF fixe + VHF portative + balise EPIRB** |

Avec une VHF **ASN**, la position GPS doit être fournie **automatiquement et en permanence**, pour figurer dans l''alerte de détresse.

Un bateau est dit **astreint** quand la réglementation l''oblige à avoir de la radio et à passer des visites de contrôle. C''est le cas de la plupart des navires professionnels et des yachts de **plus de 24 mètres**.

## Les documents à présenter en contrôle

- La **licence originale de l''année en cours**.
- Le **CRR** (ou le permis plaisance dans les eaux françaises).

## Le matériel et les règles

- Le matériel de plaisance doit respecter la directive européenne **RED**.
- Les bateaux astreints relèvent de la directive **MED**, dont le marquage est une **barre de gouvernail**.
- **Secret des correspondances** : il est interdit de répéter ou d''utiliser ce qu''on a entendu sur une voie radio. C''est un délit.
- **CIAC** : code de l''organisme qui facture les appels téléphoniques passés par une station côtière. Il est formé de 2 lettres et 2 chiffres (ex. FR01) et figure sur la licence. Ce service n''existe plus en France.

## À retenir

- Licence : gratuite, 1 an, renouvelée chaque année, délivrée par l''ANFR.
- MMSI : 9 chiffres, un par bateau, jamais réutilisé ailleurs.
- 6 milles → VHF fixe ; 60 milles → VHF fixe + portative + EPIRB.

## Astuce mémo
**6 et 60** : au-delà de 6 milles, la VHF fixe ; au-delà de 60 milles, on ajoute la portative et la balise.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 7-9.*
', 2),
  ('crr-service-mobile', 'Le service mobile maritime, les stations et les CROSS', 'La VHF n''est pas une seule « ligne » : c''est une série de **voies** (canaux), chacune ayant un usage. Savoir laquelle utiliser, et qui écoute à l''autre bout, c''est la base.

## Les voies à connaître

| Voie | Usage |
|---|---|
| **16** | Appel, **détresse**, urgence et sécurité **en phonie**. Tout le monde l''écoute. |
| **70** | Messages **numériques ASN** uniquement. On n''y parle jamais. |
| **9** | Ports de plaisance (la plus utilisée en France). |
| **6, 8, 72, 77** | Conversations de **routine entre bateaux**. |

## Deux façons de communiquer

Une VHF avec ASN offre deux modes :

- la **voix** (radiotéléphonie), sur la voie choisie ;
- le **numérique automatique** (ASN), sur la **voie 70**, via des menus.

## Qui est qui ?

| Station | Définition |
|---|---|
| **Station de navire** | VHF installée à bord d''un bateau qui n''est pas amarré en permanence. |
| **Station côtière** | Station à terre du service maritime. |
| **Station portuaire** | Station côtière dédiée aux opérations d''un port. |
| **Centre de coordination des secours** | Station côtière responsable du sauvetage dans une zone. En France : les **CROSS**. |

## Les CROSS

Les **CROSS** (centres régionaux opérationnels de surveillance et de sauvetage) coordonnent les secours **24 h sur 24**. Il y en a **cinq en métropole** :

| CROSS | Zone |
|---|---|
| Gris-Nez | Manche Est, Pas-de-Calais |
| Jobourg | Manche centrale |
| Corsen | Manche Ouest, mer d''Iroise |
| Étel | Atlantique |
| La Garde | Méditerranée |

- Par téléphone (fixe ou portable) : le **196**.
- La **SNSM** est une association de **bénévoles**, souvent engagée par les CROSS.
- Si un émetteur est en panne, les **sémaphores** de la Marine nationale peuvent relayer les CROSS.
- Les CROSS surveillent aussi la navigation, les pollutions et les pêches, et diffusent les informations de sécurité.

## À retenir

- 16 = voix et détresse ; 70 = ASN ; 9 = ports ; 6-8-72-77 = entre bateaux.
- 5 CROSS en métropole ; numéro d''urgence en mer : 196.
- Les CROSS coordonnent, la SNSM intervient.

## Astuce mémo
Les CROSS du nord au sud : « **G**ros **J**ambon, **C**ornichons, **É**chalotes, **G**arde-manger » → Gris-Nez, Jobourg, Corsen, Étel, La Garde.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 10-11.*
', 3),
  ('crr-frequences-energie', 'Ondes, voies VHF, modes d''exploitation et batteries', 'Un peu de physique, mais rien de compliqué : l''examen demande surtout quelques chiffres et le vocabulaire simplex / duplex.

## Fréquence et longueur d''onde

Les ondes radio voyagent à **300 000 km/s**. La fréquence se calcule par **f = c / λ** (vitesse divisée par longueur d''onde) et se mesure en **hertz (Hz)**.

- 1 kHz = 1 000 Hz
- 1 MHz = 1 000 000 Hz
- 1 GHz = 1 000 000 000 Hz

| Abréviation | Nom | Fréquences | Longueur d''onde |
|---|---|---|---|
| MF | Ondes hectométriques | 300 kHz – 3 MHz | 1 000 – 100 m |
| HF | Ondes décamétriques | 3 – 30 MHz | 100 – 10 m |
| **VHF** | **Ondes métriques** | **30 – 300 MHz** | **10 – 1 m** |
| UHF | Ondes décimétriques | 300 MHz – 3 GHz | 1 – 0,1 m |
| SHF | Ondes centimétriques | 3 – 30 GHz | 0,1 – 0,01 m |

## La bande VHF marine

- La plupart des VHF fonctionnent entre **156 et 162 MHz**.
- **57 voies**, numérotées de **01 à 28** et de **60 à 88**.
- En **fluvial**, les voies n''ont pas les mêmes usages, la **puissance réduite** est obligatoire et l''**ASN est interdite**.

## Simplex, duplex, semi-duplex

| Mode | Principe | Exemple |
|---|---|---|
| **Simplex** | Une seule fréquence : on parle **chacun son tour** | Voie 6, entre bateaux |
| **Duplex** | Deux fréquences : on parle et on écoute **en même temps**, comme au téléphone | Voie 79, météo |
| **Semi-duplex** | Le bateau est en simplex, la station à terre en duplex | Liaison avec une station côtière |

## Les batteries

La batterie est la **dernière source d''énergie** à bord quand tout le reste est en panne.

- Les batteries au **plomb** se **déchargent toutes seules** quand on ne s''en sert pas : il faut les recharger régulièrement.
- Mesurer la tension **au repos** (ni en charge, ni en utilisation).
- Nettoyer les cosses et les protéger avec de la **graisse neutre (vaseline)**.
- Les placer dans un endroit **ventilé**, propres et sèches, dans un **bac étanche**.

## À retenir

- VHF = ondes métriques, 30 à 300 MHz.
- VHF marine = 156 à 162 MHz, 57 voies (01-28 et 60-88).
- Simplex = chacun son tour ; duplex = comme au téléphone.

## Astuce mémo
« **M**étrique » comme **M**er : la VHF marine, ce sont les ondes métriques.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 12-13.*
', 4),
  ('crr-smdsm-sar', 'Le SMDSM, les zones A1 à A4 et le sauvetage (SAR, Cospas-Sarsat)', 'Le **SMDSM** (en anglais **GMDSS**) est le système mondial qui permet à un bateau en difficulté d''être entendu, où qu''il soit. C''est l''ossature de tout le chapitre 3.

## Les neuf fonctions

Tout navire soumis au SMDSM doit pouvoir :

1. Envoyer une alerte vers la terre par **au moins deux moyens différents et indépendants**.
2. Recevoir des alertes venant de la terre.
3. Envoyer et recevoir des alertes entre navires.
4. Communiquer pour coordonner la recherche et le sauvetage.
5. Communiquer sur les lieux de l''accident.
6. Émettre et recevoir des signaux de repérage.
7. Recevoir et émettre les renseignements de sécurité maritime (RSM).
8. Passer des communications générales.
9. Communiquer **de passerelle à passerelle**.

Ces règles sont obligatoires depuis **1999** pour les navires relevant de SOLAS.

## Les quatre zones

| Zone | Couverture | Portée |
|---|---|---|
| **A1** | Station côtière **VHF** avec ASN | **20 à 30 milles** en métropole |
| **A2** | Station côtière **MF** avec ASN, hors A1 | 150 à 300 milles |
| **A3** | Satellites **Inmarsat**, entre 76° N et 76° S | Hors A1 et A2 |
| **A4** | Tout le reste (régions polaires) | HF et balises Cospas-Sarsat |

En plaisance côtière, vous êtes en zone **A1** : c''est la VHF qui vous relie aux secours.

## Les outils du SMDSM au programme

- **Radiotéléphonie** : la voix sur VHF.
- **ASN** : l''appel numérique (voie 70 en VHF).
- **Cospas-Sarsat** : satellites qui reçoivent les balises de détresse, **dans toutes les zones**.
- **NAVTEX** : diffusion automatique des informations de sécurité.
- **SART** : répondeur radar pour retrouver un radeau.

Les équipements MF, HF et Inmarsat ne sont pas au programme de l''examen.

## L''organisation du sauvetage (SAR)

La convention **SAR** (Search And Rescue) organise les secours **sans tenir compte des frontières**. Les mers sont découpées en **13 zones**, elles-mêmes divisées en régions confiées chacune à un État. Chaque État y installe des **MRCC** (centres de coordination du sauvetage maritime).

En France, **les CROSS sont les MRCC**. Le **CROSS Gris-Nez** sert en plus de point de contact avec les MRCC étrangers.

## Cospas-Sarsat en 4 étapes

1. La balise est déclenchée.
2. Elle émet sur **406 MHz** vers les satellites (et sur 121,5 MHz pour le repérage final).
3. Pour la France, les données arrivent au **FMCC de Toulouse**.
4. L''alerte est transmise au **CROSS** compétent.

## À retenir

- SMDSM = GMDSS ; 9 fonctions ; 4 zones ; obligatoire depuis 1999 (SOLAS).
- Zone A1 = VHF, 20 à 30 milles des côtes.
- MRCC = CROSS en France ; Gris-Nez = contact international.
- Balises : 406 MHz et 121,5 MHz ; centre français à Toulouse.

## Le piège
**Deux** moyens indépendants pour alerter, **neuf** fonctions, **quatre** zones, **treize** zones SAR. Ne mélangez pas ces chiffres.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 14-16.*
', 5),
  ('crr-alphabet', 'Alphabet phonétique et vocabulaire normalisé', 'À la radio, « B » et « D » se confondent facilement. L''**alphabet phonétique international** remplace chaque lettre par un mot convenu, compris par tous les marins du monde. On s''en sert pour épeler le nom du bateau, son indicatif ou une abréviation.

## La table

| Lettre | Mot | Lettre | Mot |
|---|---|---|---|
| A | ALFA | N | NOVEMBER |
| B | BRAVO | O | OSCAR |
| C | CHARLIE | P | PAPA |
| D | DELTA | Q | QUEBEC |
| E | ECHO | R | ROMEO |
| F | FOXTROT | S | SIERRA |
| G | GOLF | T | TANGO |
| H | HOTEL | U | UNIFORM |
| I | INDIA | V | VICTOR |
| J | JULIETT | W | WHISKEY |
| K | KILO | X | X-RAY |
| L | LIMA | Y | YANKEE |
| M | MIKE | Z | ZULU |

Exemple : l''indicatif **FXFA** se dit « FOXTROT, X-RAY, FOXTROT, ALFA ».

## L''anglais, langue commune

L''anglais est la langue que parlent les opérateurs radio du monde entier. L''OMI publie un petit guide bilingue, le **Vocabulaire normalisé de la navigation maritime**, très utile près des côtes étrangères.

## À retenir

- Un mot convenu par lettre, le même dans toutes les langues.
- On épelle l''indicatif d''appel dans chaque message de détresse, d''urgence ou de sécurité.

## Le piège
L''orthographe officielle compte à l''examen : **ALFA** s''écrit avec un **F** et **JULIETT** avec **deux T**.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 17.*
', 6),
  ('crr-vhf-commandes', 'Les commandes de la VHF : squelch, puissance, double veille, alternat', 'Toutes les VHF, simples ou avec ASN, ont les mêmes commandes de base. On les règle presque toujours dans cet ordre.

| Commande | À quoi elle sert |
|---|---|
| **POWER** | Allumer et éteindre. |
| **VOL** | Régler le volume. |
| **SQL** (squelch) | Couper le souffle quand personne ne parle. |
| **Sélection des voies** | Molette ou touches ▲▼. Une touche **16** donne toujours un accès direct à la voie 16. |
| **H/L** (High/Low) | Puissance normale **25 W** ou réduite **1 W**. |
| **DUAL / DW** | **Double veille** : écouter la voie 16 tout en restant sur une autre voie. |
| **PTT** (Push To Talk) | La touche du combiné : **appuyée** on parle, **relâchée** on écoute. |

## Régler le squelch, pas à pas

1. Se placer sur la **voie 16**.
2. Mettre le squelch **au minimum** : on entend un fort souffle.
3. Le remonter doucement jusqu''au **silence complet**.
4. Revenir **très légèrement** en arrière.

Le réglage est bon quand on n''entend plus qu''un petit « cloc » de temps en temps. Un squelch trop haut fait **manquer les appels faibles**.

## Quelle puissance choisir ?

- En puissance normale (25 W), la portée est de **20 à 30 milles**, parfois plus. Elle dépend surtout de la **hauteur de l''antenne**.
- Au port et pour parler à un bateau proche, on passe en **puissance réduite (1 W)**. On évite ainsi de brouiller les bateaux qui utilisent la même voie quelques milles plus loin, et on économise la batterie.

## La double veille
Vous discutez sur la voie 72 avec la double veille activée. Si un appel arrive sur la 16, la VHF reste sur la 16 le temps de l''appel, puis revient sur la 72. Certains modèles proposent une **triple veille (TW)**.

## À retenir

- Squelch : se régler sur la voie 16, au minimum, remonter jusqu''au silence, puis revenir un peu en arrière.
- H/L : 25 W ou 1 W ; puissance réduite au port.
- PTT appuyée = je parle ; relâchée = j''écoute.

## Le piège
Garder la touche PTT enfoncée bloque la voie : vous n''entendez plus personne, et personne d''autre ne peut parler.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 18-19.*
', 1),
  ('crr-vhf-portative-antenne', 'La VHF portative et l''antenne', '## La VHF portative

| Caractéristique | Valeur |
|---|---|
| Puissance maximale | **6 W** |
| Portée | Environ **10 milles** |
| Autonomie | Environ **8 heures** |
| Voies | Jusqu''aux 57 voies |
| Étanchéité conseillée | **IPx7 ou IPx8**, et qu''elle flotte |

Son atout : elle vous suit partout à bord et peut partir **dans le radeau de survie** pour alerter et guider les bateaux proches. Pensez à la garder chargée et à prévoir une batterie de secours.

## L''antenne

L''antenne VHF est un **fouet vertical**. En émission, elle transforme le courant électrique en ondes ; en réception, elle fait l''inverse.

Les ondes VHF se propagent **en ligne droite**. Plus l''antenne est haute, plus la portée est grande. Sur un voilier, on la place donc **en tête de mât**.

Une bonne antenne est :

- **dédiée** à sa VHF ;
- **conçue pour la mer** ;
- **accordée** sur la bande de la VHF ;
- placée **à 4 m au moins** de tout gros objet métallique (deux longueurs d''onde, en théorie) ;
- bien **dégagée**.

Une **antenne de secours** à bord peut sauver la mise en cas de démâtage.

## À retenir

- Portative : 6 W, environ 10 milles, environ 8 h, étanche et flottante.
- Antenne : fouet vertical, le plus haut possible, à 4 m du métal.

## Astuce mémo
Les ondes VHF vont tout droit, comme un regard : pour voir loin, on monte en haut du mât.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 19.*
', 2),
  ('crr-priorites', 'Détresse, urgence, sécurité, routine : choisir le bon message', 'Les messages qui touchent à la **sauvegarde de la vie humaine** passent en priorité, sur la **voie 16**. Chacun commence par un mot compris dans toutes les langues. Ils sont émis sur ordre du **chef de bord**.

| Priorité | Mot | Situation | Exemples |
|---|---|---|---|
| 1 | **MAYDAY** (« m''aider ») | **Détresse** : danger grave et imminent, aide immédiate nécessaire | Incendie, voie d''eau importante, échouement dangereux, homme à la mer |
| 2 | **PAN PAN** (« panne, panne ») | **Urgence** : la sécurité du bateau ou d''une personne est en jeu, sans danger immédiat | Panne moteur avec demande de remorquage, blessé ou malade à bord, besoin d''un avis médical |
| 3 | **SÉCURITÉ** | **Sécurité** : danger pour la navigation ou alerte météo | Conteneur à la dérive, phare éteint, vent de plus de force 7 non annoncé |
| 4 | — | **Routine** : tout le reste | Parler à un ami, réserver une place au port |

Le message **SÉCURITÉ** précède aussi les **BMS** (bulletins météo spéciaux) et les **AVURNAV** (avis urgents aux navigateurs).

## Comment choisir ? Une seule question

- « Des vies sont-elles menacées **maintenant** ? » → **MAYDAY**.
- « J''ai un problème à bord, mais pas de danger immédiat ? » → **PAN PAN**.
- « J''ai vu un danger pour **les autres** ? » → **SÉCURITÉ**.

## À retenir

- Ordre de priorité : MAYDAY > PAN PAN > SÉCURITÉ > routine.
- Les trois premiers se lancent sur la voie 16.
- Le chef de bord décide de les émettre.

## Le piège
Un **blessé** à bord n''est pas automatiquement un MAYDAY : c''est un **PAN PAN** si le bateau n''est pas en danger. À l''inverse, un **homme à la mer** est un MAYDAY.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 20.*
', 3),
  ('crr-mayday', 'La détresse en phonie : MAYDAY, accusé, relais, silence', 'C''est la procédure la plus importante de l''examen et la plus utile en mer. Elle se fait sur la **voie 16**.

## 1. L''appel de détresse

| Élément | Nombre de fois |
|---|---|
| MAYDAY | **3** |
| ICI (en anglais : THIS IS) | 1 |
| Nom du bateau | **3** |
| Indicatif d''appel, épelé avec l''alphabet phonétique | **1** |

## 2. Le message, juste après

On redit une fois MAYDAY, le nom et l''indicatif, puis on donne :

1. **la position** : en coordonnées, ou par rapport à un point connu (« 2 milles à l''ouest de Quiberon ») ;
2. **la nature de la détresse** (feu, voie d''eau…) ;
3. **l''aide demandée** ;
4. **le nombre de personnes à bord** ;
5. **les intentions** du chef de bord (« nous quittons le bateau ») ;
6. tout renseignement utile (couleur de la coque…).

On termine par « **À vous** ». On répète l''appel et le message **jusqu''à obtenir une réponse**.

**Mémo : « Où, Quoi, Aide, Qui, Intentions ».**

## 3. Vous entendez un MAYDAY

1. **Arrêter d''émettre et écouter.**
2. **Noter** le message en restant sur la voie 16.
3. **Laisser du temps** à une station côtière pour répondre.
4. Si personne ne répond et que vous pouvez aider : accuser réception, et essayer de prévenir une station côtière.

L''accusé de réception se dit ainsi : **MAYDAY** (1 fois), nom et indicatif du bateau en détresse, **ICI**, votre nom et votre indicatif, puis **REÇU MAYDAY** (en anglais : RECEIVED MAYDAY). Ajoutez votre position et le temps qu''il vous faut pour arriver.

## 4. Relayer : MAYDAY RELAY

Vous **devez** relayer quand :

- personne n''a accusé réception **au bout de 5 minutes** ;
- ou le bateau en détresse n''arrive pas à joindre la terre (portée trop faible, radio en panne).

Formule : **MAYDAY RELAY** ×3, **À TOUS** (ALL STATIONS) ×3, **ICI**, votre nom ×3 et votre indicatif ×1, puis **MAYDAY**, le nom et l''indicatif du bateau en détresse, et enfin son message.

## 5. Le silence radio

- **SILENCE MAYDAY** : la station qui coordonne les secours ordonne aux autres de **se taire** sur la voie 16.
- **SILENCE FINI** : la même station annonce la **fin de la détresse**. La voie 16 redevient libre.

## À retenir

- MAYDAY ×3, ICI, nom ×3, indicatif ×1.
- Message : position, nature, aide, personnes, intentions.
- Accusé de réception : « REÇU MAYDAY ». Relais après 5 minutes sans réponse : « MAYDAY RELAY ».
- SILENCE MAYDAY = taisez-vous ; SILENCE FINI = c''est terminé.

## Le piège
Dans l''**appel**, MAYDAY se dit **3 fois** ; dans l''**accusé de réception**, **une seule fois**.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 20-22.*
', 4),
  ('crr-panpan-securite', 'Urgence (PAN PAN), sécurité (SÉCURITÉ) et consultation radiomédicale', 'Ces deux messages suivent le même schéma que le MAYDAY. Seul le mot de tête change, et le destinataire peut être choisi.

## PAN PAN : l''urgence

**Appel**, sur la voie 16 :

- PAN PAN ×3 ;
- la station appelée, ou **À TOUS** (ALL STATIONS) ×3 ;
- ICI, nom du bateau ×3, indicatif ×1.

**Message** : position, nature de l''urgence, aide demandée, intentions, renseignements utiles.

On peut l''adresser **à tous** ou **à une station précise**. Si le message est long, on annonce sur la voie 16 une **voie de dégagement** où on le transmet.

**Exemple** : « Gouvernail cassé, nous dérivons, demandons remorquage, voilier coque blanche, 3 personnes à bord. À vous. »

## La consultation médicale par radio

Si l''état de santé d''une personne à bord inquiète, on lance un **PAN PAN**. Une station côtière ou un CROSS vous met en relation avec le **Centre de consultation médicale maritime (CCMM) de Toulouse** ou avec un SAMU côtier. Si nécessaire, une **évacuation sanitaire** est organisée.

## SÉCURITÉ : prévenir les autres

**Appel** : SÉCURITÉ ×3, À TOUS ×3, ICI, nom du bateau ×3, indicatif ×1.

- On l''adresse en général **à tous**.
- Sur la voie 16 si le message est court ; sinon, on annonce une voie de dégagement.
- On répète le message jusqu''à ce qu''une **station côtière** en accuse réception. Elle transmet ensuite l''information aux services qui publient les **AVURNAV**.

**Exemple** : « Conteneur à la dérive, 1 mille au nord du cap Corse. Terminé. »

## « À vous » ou « Terminé » ?

- **À vous** (Over) : j''attends votre réponse.
- **Terminé** (Out) : la communication est finie.

## À retenir

- Pour les deux : mot de tête ×3, destinataire ×3, ICI, nom ×3, indicatif ×1.
- PAN PAN = urgence, y compris médicale (CCMM de Toulouse).
- SÉCURITÉ = danger pour la navigation ou alerte météo, relayé en AVURNAV.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 22-23.*
', 5),
  ('crr-routine-meteo', 'Appels de routine, météo et correspondance publique', '## Appeler un autre bateau

S''il n''y a ni voie ni heure convenues à l''avance :

1. Appeler **brièvement sur la voie 16** ;
2. puis **passer sur une voie entre bateaux** : **6, 8, 72 ou 77**.

**Exemple :**

- Sur la 16 : « MARIE, MARIE, ICI JULES, JULES. Me recevez-vous ? À vous. »
- Réponse : « JULES, ICI MARIE, bonjour. Dégagez voie 72. À vous. »

« Dégagez voie 72 » veut dire : on continue la conversation sur la 72, pour libérer la 16.

## La météo à la VHF

- Les **CROSS** diffusent la météo **plusieurs fois par jour**, à heures fixes, sur les **voies 79 ou 80** selon la zone.
- Au-delà de **force 7** dans la bande côtière des 20 milles, un **BMS** (bulletin météo spécial) est émis. Il est diffusé **dès réception**, puis **toutes les heures** tant qu''il reste valable.

## La correspondance publique

C''est un appel qui passe par une **station côtière** pour joindre un **téléphone à terre**. Ce service n''existe plus en France, mais quelques stations étrangères le proposent encore.

1. Appel sur la voie 16 : le nom de la station ×3, ICI, le nom du bateau ×3.
2. La station indique une voie de dégagement.
3. Sur cette voie, l''opérateur demande votre **CIAC** et le numéro de votre correspondant.
4. L''appel prend fin quand votre correspondant **raccroche**.

## À retenir

- Routine : appel court sur la 16, puis 6, 8, 72 ou 77.
- Météo : voies 79 et 80 ; BMS au-delà de force 7, répété toutes les heures.
- Correspondance publique : il faut le CIAC ; le service n''existe plus en France.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 24.*
', 6),
  ('crr-asn-mmsi', 'L''ASN, la voie 70 et le MMSI', 'L''**ASN** (appel sélectif numérique, en anglais **DSC**) envoie des messages tout faits, sous forme de codes numériques. Ils s''affichent directement sur l''écran du destinataire. C''est rapide, automatique, et cela fonctionne même si personne ne parle.

## La voie 70

L''ASN utilise **uniquement la voie 70** (156,525 MHz). **On n''y parle jamais.** Elle transporte :

- les **alertes de détresse**, leurs relais et leurs accusés de réception ;
- les annonces d''**urgence** et de **sécurité** ;
- les appels de **routine** (contacter un bateau, faire un essai, demander une position).

Après l''appel numérique, on **parle** sur une autre voie : la voie 16 pour la détresse, ou la voie indiquée dans l''appel.

## Le MMSI : l''adresse de votre VHF

Le **MMSI** compte **9 chiffres**. Il contient le **MID** (3 chiffres), qui indique le pays. Pour la **France métropolitaine**, les MID sont **226, 227 et 228**. C''est l''**UIT** qui attribue les MID.

| Le MMSI commence par… | Il désigne… | Exemple |
|---|---|---|
| MID | Un **navire** | 227 132 120 |
| 0 + MID | Un **groupe de navires** (rare) | 0227 310 00 |
| **00** + MID | Une **station côtière** | 002275100 = CROSS Gris-Nez |
| **99** + MID | Une **aide à la navigation** (phare, bouée) | 99227… |
| **98** + MID | Une **annexe** rattachée à un bateau | 98227… |
| **111** + MID | Un **aéronef de sauvetage** | 111227… |

À ne pas confondre : l''**identifiant AIS** (ID-AIS), lui aussi de 9 chiffres, est gravé en usine. Il commence par **970, 972 ou 974**. Ce n''est **pas** un MMSI.

Les informations liées à votre MMSI (bateau, matériel, contacts à prévenir) sont dans la base de l''**ANFR**, que consultent les CROSS en cas d''alerte. D''où la règle : **un MMSI ne se recode jamais sur un autre bateau.**

## À retenir

- ASN = DSC ; voie 70 ; jamais de voix.
- MMSI = 9 chiffres ; MID 226, 227, 228 pour la métropole.
- 00 = station côtière ; 99 = balisage ; 98 = annexe ; 111 = aéronef.

## Astuce mémo
**00**, c''est la terre ferme : le MMSI d''une station côtière commence par deux zéros, comme deux pieds posés au sol.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 25-26.*
', 1),
  ('crr-asn-equipements', 'Les VHF ASN fixes et portatives', 'Une VHF ASN, c''est une VHF classique à laquelle on ajoute un **codeur-décodeur ASN** et un **récepteur qui écoute la voie 70 en permanence**.

## Ce qui la distingue

- Une touche **rouge DISTRESS**, souvent sous un **capot**, pour éviter les déclenchements accidentels. Un appui d''**au moins 5 secondes** envoie l''alerte.
- Un **menu** (CALL, DSC ou Tx Calls selon la marque) pour choisir le type d''appel :
  - **DISTRESS** ou **ALL SHIPS** : à tous ;
  - **INDIVIDUAL** : à une seule station, dont on saisit le MMSI.
- Un **GPS**, intégré ou relié à la VHF, pour que la **position parte automatiquement** dans l''alerte.

## Le MMSI, première chose à programmer
Sans MMSI programmé, l''ASN ne fonctionne pas. Faites attention à la saisie : sur certains modèles, **on ne peut saisir le MMSI qu''une fois**. En cas d''erreur, il faut un professionnel.

Un même bateau a **un seul MMSI**, programmé sur **tous** ses équipements : VHF fixe, portative ASN et balise.

## Les classes de VHF

| Classe | Utilisateurs | Particularité |
|---|---|---|
| **A** (et B) | Professionnels | Peuvent **accuser réception** et **relayer** une détresse par ASN |
| **D** | **Plaisanciers** | Accusent réception **à la voix**, sur la voie 16 |

## La portative ASN

- **6 W** maximum, comme toute portative.
- Codée avec le MMSI du bateau.
- Étanche, flottante, avec un **feu de repérage** d''homme à la mer.

Options possibles : carnet d''adresses, journal de bord, mode **ATIS** pour le fluvial, mini-récepteur AIS, bracelets homme à la mer (MOB).

## À retenir

- Touche rouge : au moins 5 secondes.
- Un bateau = un MMSI = programmé sur tous ses appareils.
- Plaisance = classe D ; l''accusé de réception se fait à la voix.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 26-27.*
', 2),
  ('crr-asn-detresse', 'L''alerte de détresse en ASN, de l''envoi au sauvetage', 'Voici le déroulé complet d''une détresse avec une VHF ASN, de l''appui sur le bouton rouge jusqu''aux secours.

## 1. Envoyer l''alerte

| | Méthode 1 : rapide | Méthode 2 : détaillée |
|---|---|---|
| Geste | Appui d''**au moins 5 s** sur DISTRESS | Menu → DISTRESS → choisir la nature → **SEND** |
| Nature transmise | « Undesignated » (non précisée) | Celle choisie dans la liste |
| Quand l''utiliser | Pas une seconde à perdre | Vous avez le temps de préciser |

L''alerte contient votre **MMSI**, votre **position** et l''**heure**. Elle part **5 fois de suite** sur la voie 70.

## La liste des détresses (en anglais sur l''écran)

| Écran | Signification |
|---|---|
| Undesignated | Non précisée |
| Fire, explosion | Incendie, explosion |
| Flooding | Voie d''eau |
| Collision | Abordage |
| Grounding | Échouement |
| Listing, in danger of capsizing | Gîte, risque de chavirer |
| Sinking | Le bateau coule |
| Disabled and adrift | Désemparé, à la dérive |
| Abandoning ship | Abandon du bateau |
| Man over board | Homme à la mer |
| Piracy / armed robbery | Piraterie, attaque armée |

## 2. Attendre l''accusé de réception

- Sans réponse, la VHF **renvoie l''alerte toutes les 4 minutes**.
- L''accusé arrive en général d''une **station côtière** (MMSI en **00**). La répétition s''arrête alors.

## 3. Passer à la voix
Dès l''accusé reçu, passez sur la **voie 16** et donnez votre message :

- **MAYDAY** (une seule fois) ;
- ICI, nom du bateau, MMSI, indicatif ;
- position, nature de la détresse et aide demandée, autres informations utiles ;
- « À vous ».

## 4. Vous recevez une alerte ASN

- Une **alarme sonore** retentit ; l''écran affiche le MMSI, la nature et la position.
- Passez sur la **voie 16** et écoutez.
- Avec une VHF de **classe D**, vous ne pouvez pas accuser réception par ASN : vous le faites **à la voix** sur la 16, si personne d''autre ne répond.

## 5. Ce qui se passe à terre
Le **MRCC** (le CROSS) coordonne les secours. Il évalue la situation selon **trois phases** :

| Phase | Quand ? |
|---|---|
| **Incertitude** | Une alerte arrive, ou un bateau n''est pas arrivé ou n''a pas donné sa position comme prévu |
| **Alerte** | Les tentatives de contact échouent, ou on pense que le bateau est en difficulté |
| **Détresse** | On sait que le bateau est en détresse, ou les tentatives de contact sont restées sans résultat |

À la demande du MRCC, une station côtière peut émettre un **relais de détresse** par ASN, « ALL SHIPS » ou vers certains navires.

**Sur les lieux** : la **voie 16** sert au trafic de détresse, la **voie 6** (ou une autre voie entre bateaux) aux échanges secondaires.

## À retenir

- Alerte ASN : 5 émissions de suite, répétées toutes les 4 minutes sans accusé.
- Accusé reçu → voie 16 → MAYDAY une seule fois.
- Classe D : accusé de réception à la voix seulement.
- Phases : incertitude → alerte → détresse.

## Le piège
**5** fois de suite à l''envoi, puis toutes les **4** minutes. Et en phonie après l''ASN, MAYDAY se dit **une seule fois**.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 28-33.*
', 3),
  ('crr-asn-urgence-routine', 'Urgence, sécurité et routine en ASN', '## Urgence et sécurité : toujours en deux temps

1. **L''annonce numérique**, sur la voie 70 : **URGENCY** pour l''urgence, **SAFETY** pour la sécurité. Elle peut viser tous les navires, une station précise ou une zone.
2. **L''appel et le message à la voix**, comme en radiotéléphonie classique : PAN PAN ×3 ou SÉCURITÉ ×3, À TOUS ×3, ICI, nom ×3, indicatif et MMSI.

**Vous recevez une annonce « à tous » ?** Vous **n''accusez pas réception**. Vous passez directement à l''écoute de la voie indiquée : la **voie 16** pour une urgence, la voie annoncée pour un message de sécurité.

| Ordre de priorité | |
|---|---|
| Détresse | passe avant tout |
| Urgence | passe avant tout, **sauf** la détresse |
| Sécurité | passe avant tout, **sauf** la détresse et l''urgence |

## La routine en ASN

Pour contacter un bateau ou une station dont vous connaissez le MMSI, **préférez l''ASN à la voie 16** : vous ne l''encombrez pas.

**Pas à pas** : voie 70 → menu appel → **INDIVIDUAL** → saisir le MMSI → catégorie **ROUTINE** → proposer une voie de travail (par ex. 06) → **SEND**.

- Le destinataire entend une sonnerie et accuse réception.
- Une station côtière vous indique dans son accusé la **voie à utiliser**.
- Pas de réponse ? Vous pouvez renvoyer l''appel **après 5 minutes**.

## L''historique

Tous les appels ASN reçus et envoyés sont **gardés en mémoire**. On les consulte par le menu ou la touche RECEIVE.

## À retenir

- URGENCY, SAFETY : annonce ASN, puis message à la voix.
- Annonce « à tous » reçue : pas d''accusé, on écoute la voie indiquée.
- Routine : INDIVIDUAL + ROUTINE, pour ne pas encombrer la 16.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 34-35.*
', 4),
  ('crr-protection-fausse-alerte', 'Protection des fréquences, essais et fausses alertes', 'Les voies 16 et 70 sauvent des vies. Les encombrer ou les brouiller, c''est retarder des secours.

## Les bons réflexes

- Une détresse est en cours ? **Arrêtez toute émission** qui pourrait la gêner et **restez à l''écoute**.
- Sur la voie 16, chaque émission doit être **courte : une minute au maximum**.
- Avant d''émettre sur une voie de détresse et de sécurité, **écoutez** : aucune détresse ne doit être en cours.
- Les **voies 75 et 76**, voisines de la 16, ne sont **pas utilisées** : ce sont des voies de garde.
- Sur les **voies 10 et 11**, faites attention à ne pas brouiller la **voie 70**.
- Utiliser les voies de détresse pour autre chose est un **brouillage préjudiciable**.

## Tester son matériel

- **ASN** : utilisez la **fonction de test** de la VHF, ou faites un appel **INDIVIDUAL / ROUTINE** vers une station côtière ou un autre bateau. Ne testez **jamais** avec le bouton DISTRESS.
- **Voix** : faites des essais **courts** et en **puissance réduite**.

## Fausse alerte : la procédure

Une fausse alerte peut entraîner des **poursuites**, même si elle vient d''une simple négligence. Mais ce qui compte, c''est de l''annuler **tout de suite**.

1. **Annuler par ASN**, si votre VHF le permet.
2. **Dans tous les cas**, annoncer l''annulation **à la voix sur la voie 16** :
   - À TOUS, À TOUS, À TOUS ;
   - ICI, nom du bateau ×3, indicatif, **MMSI** ;
   - « Veuillez annuler mon alerte de détresse du… » (date et **heure UTC**).
3. **Rester quelques minutes à l''écoute** de la voie 16 pour répondre aux questions.

## À retenir

- Émissions sur la 16 : 1 minute au maximum ; voies 75 et 76 inutilisées.
- Tests : fonction de test ou appel de routine, jamais DISTRESS.
- Fausse alerte : annulation par ASN si possible, et toujours à la voix sur la 16, puis rester à l''écoute.

## Le piège
Éteindre la VHF après une fausse alerte est la **pire** réaction : les secours vont chercher à vous joindre.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 36-37.*
', 5),
  ('crr-navtex', 'Le NAVTEX et les renseignements de sécurité maritime', 'Les **RSM** (renseignements sur la sécurité maritime) regroupent les avis aux navigateurs, la météo et les informations de recherche et de sauvetage. Le **NAVTEX** les reçoit **automatiquement** et les affiche à l''écran ou les imprime.

| Fréquence | Service |
|---|---|
| **518 kHz** | NAVTEX international, en **anglais** |
| **490 kHz** | NAVTEX national, dans la **langue du pays** (en français en France) |
| 4 209,5 kHz | Zones tropicales |

## Comment ça marche

- **Portée : 250 à 400 milles** ; le système couvre donc la zone **A2**.
- Les stations à terre émettent **à tour de rôle**, des messages de 10 minutes **toutes les 4 heures**, sur une seule fréquence, pour ne pas se brouiller.
- Le récepteur permet de choisir les stations et les types de messages. Trois catégories **ne peuvent pas être refusées** :
  - les avertissements de navigation (**AVURNAV**) ;
  - les avertissements météo (**BMS**) ;
  - les informations de **recherche et sauvetage**.

## En France
Ce sont les **CROSS La Garde et Corsen** qui assurent le NAVTEX, avec un service en **français sur 490 kHz**.

## À retenir

- 518 kHz = anglais ; 490 kHz = français.
- Portée de 250 à 400 milles (zone A2).
- AVURNAV, BMS et SAR ne peuvent pas être refusés.
- En France : CROSS La Garde et Corsen.

## Astuce mémo
**490**, c''est **la France** : le chiffre est plus petit que 518, comme une zone nationale plus petite que le monde.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 38.*
', 6),
  ('crr-balises-ais-sart', 'Balises EPIRB et PLB, AIS, AIS-SART et SART', '## L''EPIRB (radiobalise de localisation des sinistres)

Elle alerte les secours **par satellite** (Cospas-Sarsat). **Obligatoire au-delà de 60 milles** d''un abri en plaisance.

| Fréquence | Rôle |
|---|---|
| **406 MHz** | Transmet l''alerte aux satellites et **identifie** la balise |
| **121,5 MHz** | **Radioralliement** : guide les sauveteurs sur les derniers milles |

Beaucoup de balises ajoutent un émetteur **AIS** pour le repérage final et un **GPS** qui donne une position à quelques mètres près.

- **Codage** : un code **hexadécimal de 15 caractères**, calculé à partir du MMSI, inscrit sur la balise et reporté sur la **licence**.
- **Deux modèles** :
  - **de survie** : portable, déclenchée **à la main** ;
  - **de pont** : dans un support avec **largueur hydrostatique**, qui la libère et la déclenche **automatiquement** si le bateau coule (à moins de 4 m de profondeur).
- **Caractéristiques** : jaune ou orange, étanche jusqu''à 10 m, **48 h** d''autonomie.
- **Entretien** : utiliser l''**autotest** (sans risque de fausse alerte) ; la **pile dure environ 5 ans**, sa date de fin est inscrite sur la balise ; contrôler régulièrement le largueur.
- **Return Link System** (depuis 2023) : un voyant confirme que l''alerte a été **reçue**. Attention, ces balises sont aussi appelées « RLS », à ne pas confondre avec radiobalise de localisation des sinistres.

**Le trajet de l''alerte** : satellites → stations au sol (**LUT**) → **FMCC de Toulouse** → CROSS.

## La PLB (balise personnelle)

- Petite, **portée sur soi**, mêmes fréquences (406 et 121,5 MHz).
- Codée en usine, **sans MMSI** : il faut la **déclarer au FMCC de Toulouse** (registre406.cnes.fr).
- Pour qu''elle fonctionne, l''**antenne** doit être **déployée à la verticale**, hors de l''eau.

## L''AIS (système d''identification automatique)

- Il échange par VHF l''**identité**, la **position** et la **route** des bateaux proches (portée de 20 à 40 milles).
- Il utilise les voies **AIS1 (161,975 MHz)** et **AIS2 (162,025 MHz)**.
- L''AIS **ne fait pas partie du SMDSM**.
- Un émetteur AIS est codé avec le MMSI ; un simple **récepteur** AIS ne l''est pas.

## L''AIS-SART
Une fois déclenché, il émet votre **position GPS** sur AIS1 et AIS2 pendant **au moins 96 heures**. Vous apparaissez sur l''écran AIS des bateaux proches.

## Le SART (répondeur radar)
Il **répond aux radars** (9 200 à 9 500 MHz) en affichant **12 traits** alignés sur leur écran. Ce signal est reconnu partout comme une détresse. Portée : **5 à 10 milles**.

## À retenir

- EPIRB : 406 MHz pour l''alerte, 121,5 MHz pour le ralliement ; 48 h ; pile de 5 ans.
- PLB : se déclare au FMCC de Toulouse.
- AIS : hors SMDSM ; AIS-SART : 96 h ; SART : 12 traits, 5 à 10 milles.

## Le piège
**48 h** pour l''EPIRB, **96 h** pour l''AIS-SART. Et le chiffre **12** est celui des traits du SART, pas une durée.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 39-41.*
', 7),
  ('crr-fluvial-bonus', 'La VHF en navigation fluviale', '*Fiche bonus : ce sujet n''est pas à l''examen du CRR maritime, mais il est utile si vous naviguez aussi en fluvial. Le CRR maritime est valable sur les voies navigables.*

## Les règles qui changent en fluvial

- **ASN interdite**.
- **Puissance réduite** obligatoire : mettez la VHF en mode **« ATIS »** ou **« Fluvial »**.
- Les voies **16 et 70 sont interdites** sur les voies d''eau intérieures, sauf dans les zones proches de la mer. Particularité : la voie 16 est utilisée sur le **lac Léman**.
- Les messages de détresse, d''urgence et de sécurité passent en général sur la **voie 10**.
- Au lieu de coordonnées, on donne sa position par le **point kilométrique** (PK) de la voie d''eau.

## L''ATIS
Toute VHF utilisée en fluvial doit avoir l''**ATIS** (identification automatique de l''émetteur). Un code de **10 chiffres** part **automatiquement** chaque fois qu''on **relâche** la touche d''émission.

## Les voies principales

| Réseau | Puissance | Voies |
|---|---|---|
| Bateau – bateau | 1 W | Appel sur la **10** ; travail sur 6, 8, 13, 72, 77 |
| Bateau – autorité portuaire | 1 W | Appel selon le secteur ; travail sur 11, 12, 14, 71, 74 |

Les antennes « à gain » sont **interdites**.

## À retenir

- En fluvial : pas d''ASN, puissance réduite, mode ATIS.
- Voie 10 pour la sécurité ; voies 16 et 70 interdites, sauf près de la mer et sur le Léman.
- La position se donne en point kilométrique.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, annexe, p. 56.*
', 1)
) as v(theme_slug, titre, contenu, ordre)
join public.themes t on t.permis_id = 'crr' and t.slug = v.theme_slug
on conflict (cle_import) do update
  set theme_id = excluded.theme_id,
      titre    = excluded.titre,
      contenu  = excluded.contenu,
      ordre    = excluded.ordre;

-- Contrôle : attendu 20 fiches CRR
select count(*) as fiches_crr from public.fiches where cle_import like 'crr/%';
