/* LE CHÂTEAU AU CASQUE (31/12/2026, Luc : « comme si on se baladait dans le château ») : les lieux, leurs étages et leurs passages.
   liens : [le mur de la porte (1 nord, 2 est, 3 sud, 4 ouest), où elle est sur ce mur (x ou y, en mètres depuis l'angle nord-ouest), la hauteur du seuil, le lieu où elle mène].
   Le mur 5 est un escalier en colimaçon : [x, z de son milieu, son rayon, de telle hauteur, à telle hauteur], puis ↑ ou ↓.
   L'escalier du passage secret débouche derrière la grande horloge du premier (mur 2, 10,85).
   L'arrivée se fait devant la porte d'en face : celle du lieu d'arrivée qui ramène ici. */
export const NIVEAUX = ['Dehors', 'Rez-de-chaussée', 'Premier étage', 'Sous les toits'];
export const LIEUX = {
  hall: {nom: 'Le hall', niv: 1, sons: ['a:horloge:.35', 'a:bois:.4'], liens: [[4, 10.5, 0, 'couloir'], [2, 13.8, 0, 'galerie'], [3, 5.05, 0, 'dehors'], [2, 1.35, 4, 'palier'], [4, 7, 4, 'premier']]},
  couloir: {nom: 'Le couloir des portraits', niv: 1, sons: ['a:bois:.5', 'a:lointain:.4'], liens: [[1, 1.5, 0, 'hall'], [4, 4.5, 0, 'refectoire'], [2, 5, 0, 'commune'], [4, 12.5, 0, 'comete'], [2, 7.5, 0, 'passage']]},
  galerie: {nom: 'La galerie est', niv: 1, sons: ['a:bois:.4'], liens: [[3, 1.5, 0, 'hall'], [1, 2, 0, 'classe'], [4, 2.5, 0, 'bureau']]},
  refectoire: {nom: 'Le réfectoire', niv: 1, sons: ['a:vaisselle:.35'], liens: [[3, 4.5, 0, 'couloir']]},
  commune: {nom: 'La salle commune', niv: 1, sons: ['a:bois:.3'], liens: [[3, 5, 0, 'couloir']]},
  comete: {nom: 'La tour Comète', niv: 1, sons: ['a:pages:.4', 'a:vent:.2'], liens: [[3, 3.5, 0, 'couloir'], [5, [4.9, 4.5, .95, 0, 4], 0, 'comete1', '↑']]},
  bureau: {nom: 'Le bureau de Karine', niv: 1, sons: ['a:pages:.4'], liens: [[3, 2.5, 0, 'galerie'], [1, 4.1, 0, 'serre']]},
  serre: {nom: 'La serre', niv: 1, sons: ['a:gouttes:.5', 'a:oiseaux:.25'], liens: [[3, 4.1, 0, 'bureau']]},
  classe: {nom: 'La salle de classe', niv: 1, sons: ['a:oiseaux:.2', 'a:bois:.3'], liens: [[3, 5, 0, 'galerie']]},
  passage: {nom: 'Le passage derrière la tapisserie', niv: 1, sons: ['a:gouttes:.5', 'a:vent:.25'], liens: [[1, 1.5, 0, 'couloir'], [3, 1.5, 0, 'escaliers']]},
  escaliers: {nom: 'Les escaliers', niv: 1, sons: ['a:vent:.3', 'a:bois:.4'], liens: [[3, 1.75, 0, 'passage'], [5, [4, 2.2, 1.2, 2.15, 4.4], 0, 'premier', '↑']]},
  palier: {nom: 'Le palier de l’escalier', niv: 2, sons: ['a:horloge:.25', 'a:bois:.4'], liens: [[3, 1.56, 0, 'hall']]},
  premier: {nom: 'Le couloir du premier', niv: 2, sons: ['a:bois:.5', 'a:lointain:.3'], liens: [[1, 1.5, 0, 'hall'], [4, 10.9, 0, 'dortoir'], [4, 2.6, 0, 'bibliotheque'], [2, 10.85, 0, 'escaliers']]},
  bibliotheque: {nom: 'La bibliothèque', niv: 2, sons: ['a:pages:.6', 'a:horloge:.2'], liens: [[3, 4.2, 0, 'premier'], [1, 3.5, 0, 'comete1']]},
  dortoir: {nom: 'Le dortoir', niv: 2, sons: ['a:vent:.25', 'a:chouettes:.2'], liens: [[3, 4, 0, 'premier']]},
  comete1: {nom: 'La tour Comète, palier', niv: 2, sons: ['a:vent:.4'], liens: [[2, 3.5, 0, 'bibliotheque'], [5, [4.9, 4.5, .95, 1.15, 4], 0, 'comete2', '↑'], [5, [4.9, 4.5, 1.15, -1, 1.15], 0, 'comete', '↓']]},
  comete2: {nom: 'Le haut de la tour Comète', niv: 3, sons: ['a:vent:.6'], liens: [[2, 3.5, 0, 'grenier'], [5, [4.95, 4.55, 1, -1, 3], 0, 'comete1', '↓']]},
  grenier: {nom: 'Le grenier', niv: 3, sons: ['a:bois:.6', 'a:vent:.35'], liens: [[3, 4.2, 0, 'comete2']]},
  moulin: {nom: 'Le moulin de Cyril', niv: 0, sons: ['a:gouttes:.4', 'a:bois:.5'], liens: [[3, 3.5, 0, 'dehors']]},
  dehors: {nom: 'Le jardin et le chemin', niv: 0, sons: ['a:vent:.4', 'a:oiseaux:.6'], liens: [[1, 18.05, 0, 'hall'], [3, 20, -3.5, 'moulin']]}
};
