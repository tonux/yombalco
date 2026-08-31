/**
 * La forme d'une adresse électronique, définie une seule fois.
 *
 * Trois endroits en avaient besoin — le formulaire public, l'import CSV et
 * l'envoi de campagne — et deux seulement la vérifiaient, chacun avec sa
 * propre expression. C'est ainsi qu'une adresse malformée est entrée en base
 * puis ressortie dans un lot Resend, qui a refusé les cent messages de la
 * tranche d'un coup : l'API valide le lot entier avant d'en expédier une
 * seule ligne.
 *
 * Le contrôle est donc plus strict que le `quelquechose@quelquechose.tld` qui
 * servait avant, et calé sur ce qu'un serveur de courriel accepte réellement :
 *
 *   - de l'ASCII de bout en bout — un accent dans la partie locale ou un
 *     domaine en Unicode demanderait SMTPUTF8 ou un encodage Punycode que rien
 *     ici ne fait ;
 *   - pas de point en tête, en queue, ni deux à la suite, des deux côtés du
 *     « @ » — c'est le refus le plus fréquent, et l'ancienne expression le
 *     laissait passer (`a@b..com` lui convenait) ;
 *   - des étiquettes de domaine qui ne commencent ni ne finissent par un
 *     tiret, et une extension d'au moins deux lettres ;
 *   - les longueurs de la norme : 64 caractères pour la partie locale, 254
 *     pour l'ensemble, ce que Resend et les serveurs de réception appliquent.
 *
 * Ce qui est refusé n'est pas réparé. Recoller « nom @ domaine.sn » ou tirer
 * l'adresse d'un « Nom <nom@domaine.sn> » donnerait une adresse plausible,
 * pas une adresse sûre, et l'inscrit ne peut pas confirmer notre supposition.
 * Une adresse écartée est signalée à l'opérateur, qui peut la corriger dans le
 * CMS ; c'est plus lent, et c'est la seule voie honnête.
 */

/** La norme : 64 caractères avant le « @ », 254 pour l'adresse entière. */
const LOCAL_MAX = 64;
export const ADRESSE_MAX = 254;

/* Les caractères qu'un client de courriel ou un tableur glisse en collant une
   adresse, et qu'aucun œil ne voit : espace insécable, largeur nulle, BOM.
   Ils sont retirés aux extrémités — au milieu, ils font partie du problème et
   l'adresse est rejetée. */
const BLANCS = "\\s\\u00a0\\u200b-\\u200d\\u2060\\ufeff";
const INVISIBLES = new RegExp(`^[${BLANCS}]+|[${BLANCS}]+$`, "g");

/* Partie locale : les caractères autorisés par la norme, groupés en morceaux
   séparés par un point unique. La forme entre guillemets ("a b"@example.com)
   est volontairement absente : elle est valide sur le papier, introuvable dans
   la vraie vie, et la moitié des serveurs la refuse. */
const LOCAL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;

/* Domaine : au moins deux étiquettes, chacune commençant et finissant par un
   caractère alphanumérique, et une extension purement alphabétique. */
const DOMAINE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/**
 * Rend l'adresse sous sa forme d'envoi, ou `null` si elle n'en a pas.
 *
 * La normalisation se limite à ce qui ne change pas le destinataire : retirer
 * les blancs et invisibles des extrémités, puis passer en minuscules. Le
 * domaine est insensible à la casse par la norme ; la partie locale ne l'est
 * pas formellement, mais aucun hébergeur grand public ne distingue les deux —
 * et la liste est déjà stockée en minuscules, où l'unicité repose là-dessus.
 */
export function normaliserAdresse(brut: unknown): string | null {
  if (typeof brut !== "string") return null;

  const adresse = brut.replace(INVISIBLES, "").toLowerCase();
  if (!adresse || adresse.length > ADRESSE_MAX) return null;

  /* `lastIndexOf` et non `split` : une adresse à deux « @ » doit être rejetée,
     pas découpée sur le premier venu. */
  const coupure = adresse.lastIndexOf("@");
  if (coupure < 1 || coupure === adresse.length - 1) return null;

  const local = adresse.slice(0, coupure);
  const domaine = adresse.slice(coupure + 1);

  if (local.length > LOCAL_MAX) return null;
  if (local.includes("@")) return null;
  if (!LOCAL.test(local)) return null;
  if (!DOMAINE.test(domaine)) return null;

  return adresse;
}

/** Le même contrôle, quand seule la réponse par oui ou non intéresse. */
export const estAdresseValide = (brut: unknown): boolean =>
  normaliserAdresse(brut) !== null;

/**
 * Sépare une liste en adresses envoyables et adresses à écarter.
 *
 * Les valides sortent normalisées et dédoublonnées — deux lignes du CMS
 * peuvent ne différer que par une majuscule ou un espace final, et le même
 * lecteur recevrait alors deux fois le même message. Les écartées sortent
 * telles qu'elles sont entrées : c'est sous cette forme qu'on les retrouvera
 * dans le CMS pour les corriger.
 */
export function trier(brutes: readonly string[]): {
  valides: string[];
  ecartees: string[];
} {
  const valides: string[] = [];
  const ecartees: string[] = [];
  const vues = new Set<string>();

  for (const brute of brutes) {
    const adresse = normaliserAdresse(brute);
    if (!adresse) {
      ecartees.push(brute);
      continue;
    }
    if (vues.has(adresse)) continue;
    vues.add(adresse);
    valides.push(adresse);
  }

  return { valides, ecartees };
}
