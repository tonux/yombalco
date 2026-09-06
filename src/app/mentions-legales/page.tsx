import type { Metadata } from "next";
import {
  Article,
  Encadre,
  Fiche,
  Liste,
  P,
  PageLegale,
  Valeur,
} from "@/components/legal/page-legale";
import { CDP, EDITEUR, HEBERGEURS, PUBLICATION, TEXTES } from "@/lib/legal";
import { RESEAUX_EN_TEXTE } from "@/lib/reseaux";

export const metadata: Metadata = {
  title: "Mentions légales — #30JoursPourLeJustePrix",
  description:
    "Éditeur, directeur de la publication, hébergement et cadre juridique de la plateforme citoyenne #30JoursPourLeJustePrix.",
};

export default function PageMentionsLegales() {
  return (
    <PageLegale
      titre="Mentions légales"
      chapeau="Qui édite cette plateforme, qui en répond, où sont hébergées les données, et sous quel droit."
    >
      <Article numero={1} titre="Éditeur du site">
        <Fiche
          lignes={[
            ["Dénomination", EDITEUR.nom],
            ["Forme", EDITEUR.forme],
            ["Personne responsable", EDITEUR.responsable],
            ["Adresse de contact", EDITEUR.adresse],
            ["Téléphone", EDITEUR.telephone],
            ["Courriel", EDITEUR.courriel],
            /* Les comptes officiels sont nommés ici parce que c'est la page où
               l'on vient vérifier qui parle : elle permet de distinguer les
               comptes de la campagne d'un compte qui s'en réclamerait. */
            ["Comptes officiels", RESEAUX_EN_TEXTE],
          ]}
        />

        <Encadre titre="Ce que « collectif sans personnalité morale » veut dire">
          Le collectif n&apos;est pas une personne juridique : il ne peut ni
          contracter, ni être assigné, ni détenir quoi que ce soit en son nom. Ce
          sont les personnes physiques qui l&apos;animent qui répondent de la
          plateforme, sur leur patrimoine propre. Se constituer en association
          déclarée, ou en société, place cette responsabilité sur la structure
          plutôt que sur ses membres — c&apos;est la première démarche à envisager
          si la campagne se prolonge.
        </Encadre>
      </Article>

      <Article numero={2} titre="Directeur de la publication">
        <Fiche lignes={[["Directeur de la publication", PUBLICATION.directeur]]} />
        <P>
          Le directeur de la publication répond du contenu éditorial publié sur
          la plateforme. Les signalements déposés par les citoyens ne sont pas
          publiés : ils sont vérifiés, documentés et transmis aux autorités
          compétentes, dans les conditions décrites par les{" "}
          <a href="/cgu" style={{ color: "var(--vert)", fontWeight: 600 }}>
            conditions d&apos;utilisation
          </a>
          .
        </P>
      </Article>

      <Article numero={3} titre="Hébergement">
        <P>
          Trois prestataires interviennent, et ils n&apos;hébergent pas les mêmes
          choses. Les nommer tous les trois n&apos;est pas une formalité : c&apos;est
          ce qui permet à quiconque de savoir où sont réellement ses données.
        </P>

        <P>
          <strong>Le site</strong> — pages publiques, formulaire de signalement :
        </P>
        <Fiche
          lignes={[
            ["Hébergeur", HEBERGEURS.site.nom],
            ["Adresse", HEBERGEURS.site.adresse],
            ["Localisation des serveurs", HEBERGEURS.site.pays],
          ]}
        />

        <P>
          <strong>La base</strong> — signalements, photos, notes vocales, liste de
          diffusion :
        </P>
        <Fiche
          lignes={[
            ["Exploitant", HEBERGEURS.donnees.nom],
            ["Adresse", HEBERGEURS.donnees.adresse],
            ["Localisation des serveurs", HEBERGEURS.donnees.pays],
          ]}
        />

        <P>
          <strong>Les courriels</strong> — envois à la liste de diffusion :
        </P>
        <Fiche
          lignes={[
            ["Prestataire", HEBERGEURS.courriel.nom],
            ["Rôle", HEBERGEURS.courriel.role],
            ["Localisation du traitement", HEBERGEURS.courriel.pays],
          ]}
        />
      </Article>

      <Article numero={4} titre="Protection des données personnelles">
        <P>
          Le traitement des données collectées par la plateforme est décrit dans
          la{" "}
          <a href="/confidentialite" style={{ color: "var(--vert)", fontWeight: 600 }}>
            politique de confidentialité
          </a>
          , qui fait partie intégrante des présentes mentions.
        </P>

        <Fiche
          lignes={[
            ["Formalité auprès de la CDP", CDP.recepisse],
            ["Autorité de contrôle", CDP.contact],
          ]}
        />

        <Encadre titre="Formalité préalable — obligation non encore satisfaite">
          La loi n° 2008-12 du 25 janvier 2008 subordonne tout traitement de
          données à caractère personnel à une formalité préalable auprès de la
          Commission de protection des données personnelles. Elle est due{" "}
          <strong>avant</strong> la première collecte. La plateforme collecte
          déjà des adresses électroniques et des signalements comportant
          contacts, photographies et enregistrements de voix : la démarche doit
          être engagée sans délai, et le numéro de récépissé porté ici dès qu&apos;il
          est délivré.
        </Encadre>
      </Article>

      <Article numero={5} titre="Propriété intellectuelle">
        <P>
          Le nom de la campagne, le mot-dièse #30JoursPourLeJustePrix, les
          textes, la charte graphique et le code de la plateforme sont la
          création de ses auteurs. Leur reprise à des fins commerciales, ou dans
          un cadre susceptible de laisser croire à un lien avec la campagne, est
          soumise à autorisation.
        </P>
        <P>
          La reprise à des fins d&apos;information, de citation ou de mobilisation
          citoyenne est libre, à condition de citer la source et de ne pas
          dénaturer le propos. Une campagne citoyenne qu&apos;on ne pourrait pas
          relayer n&apos;aurait pas de sens.
        </P>
      </Article>

      <Article numero={6} titre="Signaler un contenu illicite ou une erreur">
        <P>
          Toute personne qui estime qu&apos;un contenu de la plateforme lui porte
          préjudice, ou qu&apos;une information la concernant est inexacte, peut
          écrire à <Valeur texte={EDITEUR.courriel} />. Les demandes sont
          instruites dans les meilleurs délais, et une réponse est apportée même
          lorsque la demande n&apos;est pas suivie d&apos;effet.
        </P>
        <P>
          Une entreprise, une enseigne ou une administration visée par un
          signalement peut demander à en connaître la teneur et à faire valoir
          ses observations, qui sont alors versées au dossier avant toute
          transmission.
        </P>
      </Article>

      <Article numero={7} titre="Droit applicable">
        <P>
          La plateforme est éditée depuis le Sénégal et régie par le droit
          sénégalais. Les textes principalement applicables sont :
        </P>
        <Liste
          items={TEXTES.map((t) => (
            <>
              <strong>{t.titre}</strong>, {t.objet}.
            </>
          ))}
        />
        <P>
          À défaut de règlement amiable, tout litige relève des juridictions
          compétentes de Dakar.
        </P>
      </Article>
    </PageLegale>
  );
}
