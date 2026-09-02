import { Entete } from "@/components/admin/coque";
import { Signalements } from "@/components/admin/signalements";
import { lister } from "@/lib/admin/signalements";
import { FILTRE_INITIAL, PAGE_VIDE, type PageSignalements } from "@/lib/admin/etats";

export const dynamic = "force-dynamic";

/**
 * La file de traitement.
 *
 * La première page arrive avec le rendu du serveur ; la suite est chargée par
 * le composant, qui garde les filtres et la pagination. Un CMS muet ne fait pas
 * tomber l'écran — la collection n'a peut-être pas encore été posée par
 * `scripts/directus-signalements.mjs`, et la page le dira elle-même.
 */
export default async function PageSignalements() {
  let debut: PageSignalements;
  try {
    debut = await lister(FILTRE_INITIAL);
  } catch (cause) {
    console.error("[admin] lecture des signalements impossible :", cause);
    debut = {
      ...PAGE_VIDE,
      erreur: cause instanceof Error ? cause.message : "Signalements illisibles.",
    };
  }

  return (
    <>
      <Entete
        titre="Signalements citoyens"
        aide="La file arrive du formulaire public, la plus récente en tête. Ouvre un dossier pour lire le récit, écouter la note vocale et voir les photos, puis pose son statut. Ce que le signalant a déposé n'est pas modifiable ici : seuls le suivi et la note interne s'écrivent."
      />
      <Signalements debut={debut} />
    </>
  );
}
