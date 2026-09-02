import { Avis } from "@/components/admin/avis";
import { Entete } from "@/components/admin/coque";
import { Diffusion } from "@/components/admin/diffusion";
import { tableau } from "@/lib/admin/abonnes";

export const dynamic = "force-dynamic";

/**
 * La liste de diffusion : l'envoi, l'import, et qui vient de s'inscrire.
 *
 * Ici, contrairement au tableau de bord, une lecture qui échoue est fatale : la
 * page entière porte sur cette liste, et un formulaire d'envoi qui s'afficherait
 * en annonçant « 0 destinataire » mentirait sur l'état de la campagne.
 */
export default async function PageAbonnes() {
  try {
    const t = await tableau();
    return (
      <>
        <Entete
          titre="Abonnés"
          aide={`${t.total.toLocaleString("fr-FR")} adresses, dont ${t.enAttente.toLocaleString("fr-FR")} en attente d'envoi. Un message part par tranches et se reprend là où il s'est arrêté.`}
        />
        <Diffusion t={t} />
      </>
    );
  } catch (cause) {
    console.error("[admin] lecture du CMS impossible :", cause);
    return (
      <Avis titre="Le CMS ne répond pas" plein={false}>
        La liste de diffusion n&apos;a pas pu être lue. Vérifie
        <code> ADMIN_TOKEN</code> et ses droits de lecture sur
        <code> yombal_register</code>, puis recharge.
      </Avis>
    );
  }
}
