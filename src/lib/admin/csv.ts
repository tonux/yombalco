/**
 * Lecture d'un CSV d'adresses.
 *
 * Écrit à la main plutôt qu'emprunté à une bibliothèque : le besoin tient en
 * une colonne d'adresses, et le fichier arrive presque toujours d'un export
 * Excel francophone — c'est-à-dire avec un point-virgule pour séparateur, un
 * BOM en tête et des fins de ligne Windows. Un analyseur générique demanderait
 * autant de réglages que ces quarante lignes.
 */

import { estAdresseValide, normaliserAdresse } from "@/lib/adresse";

/** Ce qui ressemble à un en-tête de colonne d'adresses, en français comme en anglais. */
const ENTETE_EMAIL = /^(e[-\s]?mail|mail|adresse|address|courriel)$/i;

export type LectureCsv = {
  emails: string[];
  /** Lignes écartées faute d'adresse valide, avec leur numéro et leur contenu. */
  rejets: { ligne: number; valeur: string }[];
  /** Adresses valides apparues plus d'une fois dans le fichier. */
  doublonsFichier: number;
};

/**
 * Découpe une ligne en respectant les guillemets. Un champ entre guillemets
 * peut contenir le séparateur, et un guillemet doublé à l'intérieur vaut un
 * guillemet littéral — c'est la convention qu'Excel produit et attend.
 */
function champs(ligne: string, separateur: string): string[] {
  const sortie: string[] = [];
  let courant = "";
  let dansGuillemets = false;

  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (dansGuillemets) {
      if (c === '"') {
        if (ligne[i + 1] === '"') {
          courant += '"';
          i++;
        } else dansGuillemets = false;
      } else courant += c;
    } else if (c === '"') dansGuillemets = true;
    else if (c === separateur) {
      sortie.push(courant);
      courant = "";
    } else courant += c;
  }

  sortie.push(courant);
  return sortie.map((v) => v.trim());
}

/**
 * Le séparateur, deviné sur la première ligne : celui des trois candidats qui
 * y apparaît le plus. Un fichier d'une seule colonne n'en contient aucun, et
 * la virgule par défaut donne alors le bon résultat — un champ unique.
 */
function separateur(premiere: string): string {
  const compte = (c: string) => premiere.split(c).length - 1;
  return [";", ",", "\t"].sort((a, b) => compte(b) - compte(a))[0];
}

export function lireCsv(contenu: string): LectureCsv {
  // Le BOM d'Excel collerait au premier en-tête et le rendrait méconnaissable.
  const texte = contenu.replace(/^﻿/, "");
  const lignes = texte.split(/\r\n|\n|\r/).filter((l) => l.trim() !== "");
  if (!lignes.length) return { emails: [], rejets: [], doublonsFichier: 0 };

  const sep = separateur(lignes[0]);
  const premiere = champs(lignes[0], sep);

  /* Si une colonne s'annonce comme celle des adresses, on ne lit qu'elle : un
     fichier exporté d'ailleurs peut porter une seconde colonne d'adresses
     (celle du parrain, du gestionnaire…) qu'on n'a pas à inscrire.

     Sinon on balaie toutes les colonnes et on retient ce qui a la forme d'une
     adresse — c'est le cas du fichier d'une seule colonne sans en-tête, le plus
     fréquent. */
  const colonne = premiere.findIndex((c) => ENTETE_EMAIL.test(c));
  const aUnEntete =
    colonne !== -1 || premiere.every((c) => !estAdresseValide(c));
  const debut = aUnEntete ? 1 : 0;

  const emails: string[] = [];
  const rejets: LectureCsv["rejets"] = [];
  const vues = new Set<string>();
  let doublonsFichier = 0;

  for (let i = debut; i < lignes.length; i++) {
    const cellules = champs(lignes[i], sep);
    const candidats =
      colonne !== -1 ? [cellules[colonne] ?? ""] : cellules;

    /* La normalisation est celle de l'envoi : ce qui entre en base doit
       pouvoir partir chez Resend sans être rejeté. */
    const trouve = candidats
      .map((c) => normaliserAdresse(c))
      .find((c): c is string => c !== null);

    if (!trouve) {
      // Une ligne vide n'est pas un rejet à signaler, juste du remplissage.
      if (lignes[i].replace(/[;,\t"\s]/g, "")) {
        rejets.push({ ligne: i + 1, valeur: lignes[i].slice(0, 80) });
      }
      continue;
    }

    if (vues.has(trouve)) {
      doublonsFichier++;
      continue;
    }
    vues.add(trouve);
    emails.push(trouve);
  }

  return { emails, rejets, doublonsFichier };
}
