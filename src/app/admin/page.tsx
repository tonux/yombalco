import { Entete } from "@/components/admin/coque";
import { TableauDeBord } from "@/components/admin/tableau-de-bord";
import { tableau } from "@/lib/admin/abonnes";
import { compteursParStatut } from "@/lib/admin/signalements";

/* La session vit dans un cookie, la mise en page l'a déjà vérifiée : la page ne
   peut pas être mise en cache pour autant, ses chiffres périment à la minute. */
export const dynamic = "force-dynamic";

/**
 * Le tableau de bord.
 *
 * Les deux lectures partent de front : l'une derrière l'autre, elles
 * doubleraient l'attente devant une page blanche. Et chacune tombe pour
 * elle-même — un CMS qui refuse l'agrégat des signalements ne doit pas priver
 * l'opérateur des chiffres de la liste de diffusion, qui vient d'ailleurs.
 */
export default async function AdminPage() {
  const [liste, dossiers] = await Promise.all([
    tableau().catch((cause) => {
      console.error("[admin] liste de diffusion illisible :", cause);
      return null;
    }),
    compteursParStatut().catch((cause) => {
      console.error("[admin] compteurs de signalements illisibles :", cause);
      return null;
    }),
  ]);

  return (
    <>
      <Entete
        titre="Tableau de bord"
        aide="L'état de la campagne en un écran : ce qui attend d'être traité, ce qui est parti, et où en est la liste de diffusion."
      />
      <TableauDeBord liste={liste} dossiers={dossiers} />
    </>
  );
}
