# Balises EPIRB et PLB, AIS, AIS-SART et SART

## L'EPIRB (radiobalise de localisation des sinistres)

Elle alerte les secours **par satellite** (Cospas-Sarsat). **Obligatoire au-delà de 60 milles** d'un abri en plaisance.

| Fréquence | Rôle |
|---|---|
| **406 MHz** | Transmet l'alerte aux satellites et **identifie** la balise |
| **121,5 MHz** | **Radioralliement** : guide les sauveteurs sur les derniers milles |

Beaucoup de balises ajoutent un émetteur **AIS** pour le repérage final et un **GPS** qui donne une position à quelques mètres près.

- **Codage** : un code **hexadécimal de 15 caractères**, calculé à partir du MMSI, inscrit sur la balise et reporté sur la **licence**.
- **Deux modèles** :
  - **de survie** : portable, déclenchée **à la main** ;
  - **de pont** : dans un support avec **largueur hydrostatique**, qui la libère et la déclenche **automatiquement** si le bateau coule (à moins de 4 m de profondeur).
- **Caractéristiques** : jaune ou orange, étanche jusqu'à 10 m, **48 h** d'autonomie.
- **Entretien** : utiliser l'**autotest** (sans risque de fausse alerte) ; la **pile dure environ 5 ans**, sa date de fin est inscrite sur la balise ; contrôler régulièrement le largueur.
- **Return Link System** (depuis 2023) : un voyant confirme que l'alerte a été **reçue**. Attention, ces balises sont aussi appelées « RLS », à ne pas confondre avec radiobalise de localisation des sinistres.

**Le trajet de l'alerte** : satellites → stations au sol (**LUT**) → **FMCC de Toulouse** → CROSS.

## La PLB (balise personnelle)

- Petite, **portée sur soi**, mêmes fréquences (406 et 121,5 MHz).
- Codée en usine, **sans MMSI** : il faut la **déclarer au FMCC de Toulouse** (registre406.cnes.fr).
- Pour qu'elle fonctionne, l'**antenne** doit être **déployée à la verticale**, hors de l'eau.

## L'AIS (système d'identification automatique)

- Il échange par VHF l'**identité**, la **position** et la **route** des bateaux proches (portée de 20 à 40 milles).
- Il utilise les voies **AIS1 (161,975 MHz)** et **AIS2 (162,025 MHz)**.
- L'AIS **ne fait pas partie du SMDSM**.
- Un émetteur AIS est codé avec le MMSI ; un simple **récepteur** AIS ne l'est pas.

## L'AIS-SART
Une fois déclenché, il émet votre **position GPS** sur AIS1 et AIS2 pendant **au moins 96 heures**. Vous apparaissez sur l'écran AIS des bateaux proches.

## Le SART (répondeur radar)
Il **répond aux radars** (9 200 à 9 500 MHz) en affichant **12 traits** alignés sur leur écran. Ce signal est reconnu partout comme une détresse. Portée : **5 à 10 milles**.

## À retenir

- EPIRB : 406 MHz pour l'alerte, 121,5 MHz pour le ralliement ; 48 h ; pile de 5 ans.
- PLB : se déclare au FMCC de Toulouse.
- AIS : hors SMDSM ; AIS-SART : 96 h ; SART : 12 traits, 5 à 10 milles.

## Le piège
**48 h** pour l'EPIRB, **96 h** pour l'AIS-SART. Et le chiffre **12** est celui des traits du SART, pas une durée.

---
*Source : manuel officiel du CRR, ANFR, édition juin 2025, p. 39-41.*
