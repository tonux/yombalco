import type { Metadata } from "next";
import {
  Article,
  Encadre,
  Liste,
  P,
  PageLegale,
} from "@/components/legal/page-legale";
import { EDITEUR, LIMITES_TEXTE } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Conditions d'utilisation — #30JoursPourLeJustePrix",
  description:
    "Ce que la plateforme fait des signalements citoyens, ce qu'elle s'engage à faire, et ce qu'elle attend de qui signale.",
};

export default function PageCGU() {
  return (
    <PageLegale
      titre="Conditions d'utilisation"
      chapeau="Ce que la plateforme fait de ton signalement, ce qu'elle s'engage à faire, et ce qu'elle attend de toi."
    >
      <Article numero={1} titre="Objet">
        <P>
          #30JoursPourLeJustePrix est une campagne citoyenne de trente jours. Sa
          plateforme permet à toute personne de signaler un prix abusif, un abus
          ou un manquement, dans n&apos;importe quel secteur, à l&apos;encontre de
          n&apos;importe quelle enseigne, entreprise ou administration — publique
          comme privée.
        </P>
        <P>
          Les présentes conditions régissent l&apos;usage de la plateforme. Les
          utiliser, c&apos;est les accepter. Elles sont rédigées pour être lues :
          si un point reste obscur, il peut être posé à l&apos;adresse{" "}
          {EDITEUR.courriel}.
        </P>
      </Article>

      <Article numero={2} titre="Ce que la plateforme n'est pas">
        <Encadre titre="À lire avant de signaler">
          La plateforme n&apos;est ni une autorité administrative, ni une
          juridiction, ni un service de l&apos;État. Elle ne dispose d&apos;aucun
          pouvoir de sanction, de contrôle ou d&apos;injonction. Elle ne peut ni
          garantir qu&apos;un signalement sera suivi d&apos;effet, ni faire
          baisser un prix, ni obtenir un remboursement.
        </Encadre>
        <P>
          Ce qu&apos;elle fait est autre chose, et c&apos;est sa seule promesse :
          recueillir, vérifier, documenter, et porter à la connaissance des
          autorités compétentes ce que des citoyens constatent. Un signalement
          isolé pèse peu ; mille signalements documentés pèsent autrement.
        </P>
        <P>
          Un signalement déposé ici ne remplace pas une plainte, une réclamation
          auprès du service concerné, ni une saisine de l&apos;autorité
          compétente. Il s&apos;y ajoute.
        </P>
      </Article>

      <Article numero={3} titre="Accès">
        <P>
          L&apos;accès est libre et gratuit, sans création de compte. Le dépôt
          d&apos;un signalement ne demande aucune identité : l&apos;anonymat est
          proposé à l&apos;écran et il est réel — les conditions exactes en sont
          décrites à l&apos;article 7 et dans la politique de confidentialité.
        </P>
        <P>
          Les frais de connexion restent à la charge de l&apos;utilisateur. La
          plateforme est conçue pour rester légère sur une connexion mobile, mais
          l&apos;envoi de photographies et d&apos;une note vocale consomme des
          données.
        </P>
      </Article>

      <Article numero={4} titre="Ce que tu t'engages à faire en signalant">
        <P>En déposant un signalement, tu déclares :</P>
        <Liste
          items={[
            "rapporter des faits que tu as personnellement constatés, ou dont tu as une connaissance directe ;",
            "les rapporter de bonne foi et sans les déformer ;",
            "ne pas déposer de signalement dans le but de nuire à une personne, une enseigne ou un concurrent ;",
            "ne pas y faire figurer d'injure, de propos discriminatoire, de menace, ni d'appel à la violence ;",
            "ne pas y faire figurer les données personnelles d'un tiers — nom, visage, plaque, numéro — sans nécessité pour établir le fait, et jamais celles d'un employé ou d'un caissier, qui n'est pas responsable des prix qu'il applique ;",
            "détenir les droits sur les photographies que tu joins, ou les avoir prises toi-même.",
          ]}
        />
        <Encadre titre="La dénonciation calomnieuse est un délit">
          Signaler de bonne foi un fait qui se révèle inexact n&apos;expose à
          rien : c&apos;est le principe même d&apos;un dispositif citoyen, et
          l&apos;objet de la vérification. Déposer sciemment un signalement faux
          pour nuire est autre chose, et le code pénal sénégalais le réprime, au
          même titre que la diffamation et l&apos;injure.
        </Encadre>
      </Article>

      <Article numero={5} titre="Les pièces jointes">
        <P>
          Un signalement peut être accompagné de deux photographies au maximum et
          d&apos;une note vocale de trois minutes au plus. {LIMITES_TEXTE}
        </P>
        <P>
          Les photographies sont réduites et ré-encodées sur ton téléphone avant
          l&apos;envoi : les coordonnées de géolocalisation et le modèle de
          l&apos;appareil qu&apos;elles contiennent ne quittent pas ton
          téléphone. Ce n&apos;est pas un réglage à activer, c&apos;est le
          fonctionnement normal du formulaire.
        </P>
      </Article>

      <Article numero={6} titre="Ce que devient un signalement">
        <P>Chaque dossier suit le même parcours, et il est public :</P>
        <Liste
          items={[
            <>
              <strong>Reçu</strong> — enregistré, en attente d&apos;examen. Les
              dossiers sont repris dans leur ordre d&apos;arrivée.
            </>,
            <>
              <strong>En vérification</strong> — le récit, les pièces et le prix
              annoncé sont recoupés.
            </>,
            <>
              <strong>Documenté</strong> — vérifié et étayé, prêt à être transmis.
            </>,
            <>
              <strong>Transmis aux autorités</strong> — parti à l&apos;autorité
              compétente, dont le nom et la date de transmission sont portés au
              dossier.
            </>,
            <>
              <strong>Classé sans suite</strong> — après examen, il n&apos;y avait
              pas matière à instruire. Ce n&apos;est pas un doute sur la bonne foi
              du signalant.
            </>,
            <>
              <strong>Non retenu</strong> — hors du champ de la campagne, ou
              invérifiable en l&apos;état.
            </>,
          ]}
        />
        <P>
          <strong>Les signalements ne sont pas publiés.</strong> Ni le récit, ni
          les photographies, ni la voix, ni le nom de l&apos;enseigne visée
          n&apos;apparaissent sur le site. La plateforme n&apos;est pas un mur
          d&apos;accusations : elle constitue des dossiers.
        </P>
        <P>
          Des données agrégées et anonymes — nombre de signalements, répartition
          par secteur, par région — peuvent en revanche être publiées ou remises
          à la presse. Elles ne permettent d&apos;identifier ni un signalant, ni
          un dossier.
        </P>
      </Article>

      <Article numero={7} titre="Anonymat">
        <P>
          Le formulaire propose de signaler anonymement. Ce choix n&apos;est pas
          un affichage : lorsqu&apos;il est coché, ni la région, ni la commune,
          ni le contact ne sont transmis au serveur, et rien n&apos;en est donc
          enregistré — même si ces champs avaient été remplis avant que la case
          soit cochée.
        </P>
        <P>
          Un signalement anonyme reste suivi comme les autres, au moyen de sa
          référence. En contrepartie, il ne peut faire l&apos;objet d&apos;aucune
          demande de précision, ce qui limite parfois ce qu&apos;il est possible
          d&apos;en documenter.
        </P>
      </Article>

      <Article numero={8} titre="La référence de suivi">
        <P>
          Chaque signalement reçoit une référence de la forme SG-XXXX-XXXX,
          affichée une seule fois, juste après l&apos;envoi. Elle permet de
          consulter l&apos;avancement du dossier sur la page{" "}
          <a href="/suivi" style={{ color: "var(--vert)", fontWeight: 600 }}>
            suivi
          </a>
          .
        </P>
        <P>
          Elle n&apos;est pas récupérable : ni par nom, ni par numéro, ni par
          adresse. C&apos;est ce qui permet au suivi d&apos;exister aussi pour
          les signalements anonymes, et c&apos;est pourquoi il faut la noter.
          Une référence perdue n&apos;empêche pas le dossier d&apos;être traité —
          elle empêche seulement d&apos;en suivre l&apos;avancement.
        </P>
      </Article>

      <Article numero={9} titre="Modération">
        <P>
          Un signalement peut être écarté s&apos;il est manifestement hors sujet,
          injurieux, discriminatoire, s&apos;il vise une personne physique
          identifiée sans lien avec la fixation d&apos;un prix, ou s&apos;il est
          manifestement déposé pour nuire. La décision est portée au dossier et
          visible depuis la référence.
        </P>
        <P>
          Le contenu déposé n&apos;est jamais réécrit. Le suivi et les notes
          internes s&apos;ajoutent au dossier ; le récit, les photographies et la
          voix restent tels qu&apos;ils ont été déposés — c&apos;est ce qui leur
          donne leur valeur de témoignage devant l&apos;autorité qui les recevra.
        </P>
      </Article>

      <Article numero={10} titre="Droits sur les contenus déposés">
        <P>
          Tu restes propriétaire de ce que tu déposes. En le déposant, tu
          autorises la plateforme à le conserver, à le vérifier, à le documenter
          et à le transmettre aux autorités compétentes, pour les seuls besoins
          de la campagne.
        </P>
        <P>
          Aucune cession n&apos;est demandée au-delà : les contenus ne sont ni
          revendus, ni cédés à un tiers, ni utilisés à des fins commerciales ou
          publicitaires.
        </P>
      </Article>

      <Article numero={11} titre="Responsabilité">
        <P>
          La plateforme met en œuvre les moyens raisonnables pour assurer la
          disponibilité du service, l&apos;exactitude de ce qu&apos;elle
          documente et la sécurité des données. Elle ne peut garantir un
          fonctionnement ininterrompu : le service repose sur des prestataires
          d&apos;hébergement et sur des réseaux dont elle ne maîtrise pas le
          fonctionnement.
        </P>
        <P>
          L&apos;auteur d&apos;un signalement demeure responsable de son contenu.
          La plateforme n&apos;est pas responsable de l&apos;usage que les
          autorités destinataires font des dossiers qui leur sont transmis, ni
          des suites qu&apos;elles y donnent ou n&apos;y donnent pas.
        </P>
      </Article>

      <Article numero={12} titre="Évolution des conditions">
        <P>
          Les présentes conditions peuvent être modifiées, notamment pour tenir
          compte d&apos;une évolution de la plateforme ou de la réglementation.
          La date de dernière mise à jour figure en tête de page. Les
          modifications ne s&apos;appliquent pas rétroactivement aux dossiers
          déjà déposés.
        </P>
      </Article>

      <Article numero={13} titre="Droit applicable et litiges">
        <P>
          Les présentes conditions sont régies par le droit sénégalais. En cas de
          difficulté, une solution amiable sera recherchée en priorité, à
          l&apos;adresse {EDITEUR.courriel}. À défaut, le litige relève des
          juridictions compétentes de Dakar.
        </P>
      </Article>
    </PageLegale>
  );
}
