# L'ASN, la voie 70 et le MMSI

L'**ASN** (appel sélectif numérique, en anglais **DSC**) envoie des messages tout faits, sous forme de codes numériques. Ils s'affichent directement sur l'écran du destinataire. C'est rapide, automatique, et cela fonctionne même si personne ne parle.

## La voie 70

L'ASN utilise **uniquement la voie 70** (156,525 MHz). **On n'y parle jamais.** Elle transporte :

- les **alertes de détresse**, leurs relais et leurs accusés de réception ;
- les annonces d'**urgence** et de **sécurité** ;
- les appels de **routine** (contacter un bateau, faire un essai, demander une position).

Après l'appel numérique, on **parle** sur une autre voie : la voie 16 pour la détresse, ou la voie indiquée dans l'appel.

## Le MMSI : l'adresse de votre VHF

Le **MMSI** compte **9 chiffres**. Il contient le **MID** (3 chiffres), qui indique le pays. Pour la **France métropolitaine**, les MID sont **226, 227 et 228**. C'est l'**UIT** qui attribue les MID.

| Le MMSI commence par… | Il désigne… | Exemple |
|---|---|---|
| MID | Un **navire** | 227 132 120 |
| 0 + MID | Un **groupe de navires** (rare) | 0227 310 00 |
| **00** + MID | Une **station côtière** | 002275100 = CROSS Gris-Nez |
| **99** + MID | Une **aide à la navigation** (phare, bouée) | 99227… |
| **98** + MID | Une **annexe** rattachée à un bateau | 98227… |
| **111** + MID | Un **aéronef de sauvetage** | 111227… |

À ne pas confondre : l'**identifiant AIS** (ID-AIS), lui aussi de 9 chiffres, est gravé en usine. Il commence par **970, 972 ou 974**. Ce n'est **pas** un MMSI.

Les informations liées à votre MMSI (bateau, matériel, contacts à prévenir) sont dans la base de l'**ANFR**, que consultent les CROSS en cas d'alerte. D'où la règle : **un MMSI ne se recode jamais sur un autre bateau.**

## À retenir

- ASN = DSC ; voie 70 ; jamais de voix.
- MMSI = 9 chiffres ; MID 226, 227, 228 pour la métropole.
- 00 = station côtière ; 99 = balisage ; 98 = annexe ; 111 = aéronef.

## Astuce mémo
**00**, c'est la terre ferme : le MMSI d'une station côtière commence par deux zéros, comme deux pieds posés au sol.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 25-26.*
