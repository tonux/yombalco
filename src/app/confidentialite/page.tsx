import type { Metadata } from "next";
import {
  Article,
  Encadre,
  Liste,
  P,
  PageLegale,
} from "@/components/legal/page-legale";
import { CDP, EDITEUR, HEBERGEURS } from "@/lib/legal";
import { LIMITES } from "@/lib/signalement";

export const metadata: Metadata = {
  title: "Données personnelles — #30JoursPourLeJustePrix",
  description:
    "Ce que la plateforme collecte, ce qu'elle ne collecte pas, combien de temps elle le garde, et comment exercer ses droits au titre de la loi n° 2008-12.",
};

export default function PageConfidentialite() {
  return (
    <PageLegale
      titre="Données personnelles"
      chapeau="Ce qui est collecté, ce qui ne l'est pas, ce qu'il en advient, et comment faire valoir tes droits."
    >
      <Encadre titre="En une phrase">
        La plateforme ne dépose aucun cookie sur ton appareil, ne mesure pas ton
        audience, ne te suit pas d&apos;une page à l&apos;autre, et ne demande
        aucune identité pour signaler.
      </Encadre>

      <Article numero={1} titre="Qui traite les données">
        <P>
          Le traitement est mis en œuvre par {EDITEUR.nom}, dont les coordonnées
          figurent dans les{" "}
          <a href="/mentions-legales" style={{ color: "var(--vert)", fontWeight: 600 }}>
            mentions légales
          </a>
          . Toute demande relative aux données personnelles se fait à
          l&apos;adresse {EDITEUR.courriel}.
        </P>
      </Article>

      <Article numero={2} titre="Ce qui est collecté, exactement">
        <P>
          <strong>Si tu t&apos;inscris à la liste de diffusion</strong> — pour
          recevoir le plan d&apos;action et l&apos;annonce de l&apos;ouverture :
        </P>
        <Liste
          items={[
            "ton adresse électronique ;",
            "la date de ton inscription ;",
            "l'indication que le message de la campagne t'a été envoyé ou non.",
          ]}
        />

        <P>
          <strong>Si tu déposes un signalement</strong> — seul le produit ou le
          service concerné est obligatoire :
        </P>
        <Liste
          items={[
            "le produit ou service, le secteur, l'enseigne ou la marque visée ;",
            "le récit que tu écris, s'il y en a un ;",
            "les photographies que tu joins, dans la limite de deux ;",
            `la note vocale que tu enregistres, dans la limite de ${LIMITES.AUDIO_SECONDES_MAX / 60} minutes, et sa durée ;`,
            "ta région et ta commune, si tu les indiques et si tu n'as pas choisi l'anonymat ;",
            "un moyen de te recontacter, si tu en laisses un et si tu n'as pas choisi l'anonymat ;",
            "la référence attribuée au dossier, son statut, et les dates de dépôt et de mise à jour.",
          ]}
        />

        <P>
          S&apos;y ajoutent, au fil du traitement du dossier par l&apos;équipe :
          le nom de l&apos;autorité destinataire, la date de transmission, et une
          note interne de travail.
        </P>
      </Article>

      <Article numero={3} titre="Ce qui n'est pas collecté">
        <P>
          Ce qui suit est aussi important que ce qui précède, et c&apos;est
          vérifiable dans le code de la plateforme, qui est ouvert :
        </P>
        <Liste
          items={[
            <>
              <strong>Aucun cookie n&apos;est déposé</strong> sur l&apos;appareil
              des visiteurs. Le seul cookie du site sert à tenir la session de
              l&apos;équipe dans son espace de travail, et n&apos;existe que
              pour elle.
            </>,
            <>
              <strong>Aucune mesure d&apos;audience</strong>, aucun traceur,
              aucun bouton de réseau social qui pourrait te reconnaître.
            </>,
            <>
              <strong>Les données de localisation des photographies sont
              retirées avant l&apos;envoi</strong>, sur ton téléphone. Un cliché
              pris devant chez toi ne transporte pas les coordonnées de chez toi.
            </>,
            <>
              <strong>Ton adresse IP n&apos;est pas enregistrée.</strong> Elle
              est tenue quelques minutes en mémoire vive, uniquement pour
              limiter le nombre d&apos;envois par appareil et empêcher les
              rafales automatisées. Elle n&apos;est écrite dans aucune base et
              n&apos;est rattachée à aucun signalement.
            </>,
            <>
              <strong>Aucune identité n&apos;est demandée</strong> : ni nom, ni
              pièce d&apos;identité, ni compte à créer.
            </>,
          ]}
        />
      </Article>

      <Article numero={4} titre="Le mode anonyme">
        <P>
          Lorsque la case « signaler anonymement » est cochée, la région, la
          commune et le moyen de contact ne sont pas transmis au serveur : ils ne
          quittent pas ton téléphone, et rien n&apos;en est donc conservé. Le
          serveur les écarte en outre de son côté, même s&apos;ils lui
          parvenaient.
        </P>
        <P>
          Il reste, dans un signalement anonyme, ce que tu y as toi-même écrit,
          photographié ou dit. Une voix est une donnée qui peut identifier son
          auteur, et une photographie peut montrer un lieu reconnaissable : si
          l&apos;anonymat est essentiel pour toi, préfère l&apos;écrit et vérifie
          ce que tes images laissent voir.
        </P>
      </Article>

      <Article numero={5} titre="À quoi servent ces données">
        <Liste
          items={[
            "recueillir, vérifier et documenter les signalements citoyens ;",
            "les transmettre aux autorités compétentes selon le secteur concerné ;",
            "permettre à qui a signalé de suivre l'avancement de son dossier au moyen de sa référence ;",
            "informer les inscrits de l'avancement de la campagne, par courriel ;",
            "établir des statistiques agrégées et anonymes sur les prix et les secteurs signalés, destinées à être rendues publiques.",
          ]}
        />
        <P>
          Les données ne sont utilisées à aucune autre fin. Elles ne sont ni
          vendues, ni louées, ni transmises à des fins commerciales,
          publicitaires ou politiques.
        </P>
      </Article>

      <Article numero={6} titre="Qui y a accès">
        <Liste
          items={[
            "les membres du collectif chargés d'instruire les dossiers, dans leur espace de travail protégé par mot de passe ;",
            "les autorités compétentes destinataires d'un dossier transmis, pour ce dossier seulement ;",
            "les prestataires techniques ci-dessous, pour la seule exécution de leur prestation.",
          ]}
        />
        <P>
          Les prestataires : {HEBERGEURS.site.nom} pour l&apos;hébergement du
          site, {HEBERGEURS.donnees.nom} pour la base qui porte les signalements,
          et {HEBERGEURS.courriel.nom} pour l&apos;acheminement des courriels.
        </P>
      </Article>

      <Article numero={7} titre="Transferts hors du Sénégal">
        <P>
          Les données ne sont pas stockées au Sénégal, et il faut le dire
          clairement plutôt que le laisser deviner :
        </P>
        <Liste
          items={[
            <>
              <strong>En Allemagne</strong> — les signalements, les
              photographies, les notes vocales et les adresses de la liste de
              diffusion sont conservés sur une infrastructure de{" "}
              {HEBERGEURS.donnees.nom.split(",")[0]}, située dans
              l&apos;Union européenne.
            </>,
            <>
              <strong>Aux États-Unis</strong> — les courriels de la campagne
              transitent par {HEBERGEURS.courriel.nom} pour être acheminés. Seule
              l&apos;adresse du destinataire et le contenu du message y passent.
            </>,
          ]}
        />
        <P>
          Aucune de ces données n&apos;est transmise à ces prestataires pour leur
          propre usage : ils exécutent une prestation technique et n&apos;ont pas
          le droit d&apos;exploiter ce qu&apos;ils hébergent ou acheminent.
        </P>
        <Encadre titre="Point en cours de régularisation">
          La loi n° 2008-12 encadre le transfert de données à caractère personnel
          vers un pays tiers et le subordonne à l&apos;appréciation de la
          Commission de protection des données personnelles. Ces transferts
          seront soumis à la CDP dans le cadre de la formalité préalable en
          préparation. Toute personne qui préfère ne pas voir ses données quitter
          le Sénégal peut demander leur suppression à l&apos;adresse{" "}
          {EDITEUR.courriel} — pour un signalement, en joignant sa référence.
        </Encadre>
      </Article>

      <Article numero={8} titre="Combien de temps elles sont gardées">
        <Liste
          items={[
            "Signalement transmis à une autorité : conservé le temps nécessaire au suivi du dossier, puis archivé.",
            "Signalement classé sans suite ou non retenu : les pièces jointes — photographies et note vocale — sont supprimées, le dossier est réduit à ses éléments statistiques.",
            "Adresse de la liste de diffusion : conservée jusqu'à la demande de retrait, ou jusqu'à la fin de la campagne.",
            "Note interne de travail : supprimée avec le dossier.",
          ]}
        />
        <Encadre titre="Durées à fixer">
          Les durées exactes doivent être arrêtées par le collectif et portées
          ici en nombre de mois ou d&apos;années. La loi impose que la
          conservation n&apos;excède pas la durée nécessaire aux finalités : une
          durée non fixée est une durée indéfinie, et une durée indéfinie est un
          manquement. C&apos;est aussi l&apos;une des premières questions que
          pose la CDP.
        </Encadre>
      </Article>

      <Article numero={9} titre="Sécurité">
        <Liste
          items={[
            "les échanges avec le site sont chiffrés ;",
            "les photographies et notes vocales ne sont jamais accessibles par une adresse publique : elles ne s'ouvrent que depuis l'espace de travail, après vérification de la session ;",
            "l'espace de travail de l'équipe n'est pas référencé par les moteurs de recherche et n'est accessible qu'après authentification ;",
            "le nombre de dépôts et de recherches de référence est limité par appareil, pour empêcher les envois automatisés et les tentatives de découverte de références au hasard.",
          ]}
        />
      </Article>

      <Article numero={10} titre="Tes droits">
        <P>
          La loi n° 2008-12 du 25 janvier 2008 te reconnaît un droit
          d&apos;information, d&apos;accès, de rectification, d&apos;opposition
          et de suppression sur les données qui te concernent. Ils s&apos;exercent
          à l&apos;adresse {EDITEUR.courriel}.
        </P>
        <P>
          <strong>Pour un signalement</strong>, joins sa référence SG-XXXX-XXXX :
          c&apos;est le seul élément qui permet de retrouver un dossier, y
          compris anonyme. Sans elle, la demande ne peut aboutir — c&apos;est la
          contrepartie de l&apos;anonymat, et non un refus.
        </P>
        <P>
          <strong>Pour la liste de diffusion</strong>, un lien de retrait figure
          au bas de chaque message, et une simple réponse suffit également.
        </P>
        <P>
          Une réponse est apportée dans un délai raisonnable, y compris lorsque
          la demande ne peut être satisfaite — auquel cas le motif est indiqué.
        </P>
      </Article>

      <Article numero={11} titre="Réclamation">
        <P>
          Si une réponse ne te satisfait pas, ou si tu estimes que le traitement
          de tes données n&apos;est pas conforme, tu peux saisir la{" "}
          {CDP.contact}, autorité chargée du contrôle de la protection des
          données personnelles au Sénégal.
        </P>
      </Article>

      <Article numero={12} titre="Modification">
        <P>
          La présente politique peut être modifiée pour tenir compte
          d&apos;une évolution de la plateforme ou de la réglementation. La date
          de dernière mise à jour figure en tête de page ; les inscrits à la
          liste de diffusion sont informés des modifications substantielles.
        </P>
      </Article>
    </PageLegale>
  );
}
