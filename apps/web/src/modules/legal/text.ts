import { defineText } from '../../shared/i18n'

// Version of the terms people accept when they join. It must match TERMS_VERSION in the API (apps/api).
export const termsVersion = '2026-12-draft-2'

type Section = { heading: string; body: string[]; items: string[] }
const section = (heading: string, body: string[], items: string[] = []): Section => ({ heading, body, items })

const issues = 'https://github.com/Wnet3/Devpulse/issues'

export const text = defineText(
  {
    draft: 'Draft: this text has not been reviewed by a lawyer yet and will be before the public launch.',
    version: 'Version',
    terms: {
      title: 'Terms of use',
      sections: [
        section('Who can join', [
          'Discover is open to anyone with a GitHub account who is at least 16 years old. You sign in with GitHub: DevPulse never sees your GitHub password.',
        ]),
        section('What you publish', [
          'Your profile is visible to anyone who opens the directory, including people without an account: your GitHub name and avatar, what you are looking for, atmosphere, level, availability, topics, the text you write about yourself and what you can bring, and some public GitHub details (see the privacy policy).',
          'You choose what you write. You can hide, edit or delete your profile at any time.',
        ]),
        section('Contact', [
          'The Contact button opens a person’s GitHub profile. DevPulse has no private messaging. Each member can contact up to 20 different people a day.',
        ]),
        section('Rules', ['When you use Discover, you agree not to:'], [
          'send spam, mass or unsolicited commercial messages, or run recruiting campaigns',
          'harass anyone, or publish hateful or illegal content',
          'copy the directory in bulk or try to get around the limits',
          'pretend to be someone else',
        ]),
        section('Moderation', [
          'A profile that breaks these rules can be hidden or removed. The project owner can do it without notice in case of clear abuse.',
        ]),
        section('The service', [
          'DevPulse is an open-source project, provided as it is, without any guarantee. It can change or stop. As far as the law allows, its owner is not liable for the use you or others make of it. Your use of GitHub stays under GitHub’s own terms.',
        ]),
        section('Changes', ['When these terms change, their version changes and you may be asked to accept them again.']),
        section('Questions and reports', [`Open an issue at ${issues}.`]),
      ],
    },
    privacy: {
      title: 'Privacy policy',
      sections: [
        section('Who is responsible', [
          'DevPulse is an open-source project run by Wnet3, an individual. For any question about your data, open an issue at ' + issues + '.',
        ]),
        section('What we collect, and why', ['What Discover needs, and how the site is used so that we can improve it:'], [
          'From GitHub, when you sign in: your GitHub name, your avatar and the e-mail address linked to your account. The e-mail is used only for signing in. It is kept by our sign-in provider (Supabase), is never shown to anyone and is never used to write to you.',
          'What you write in your profile.',
          'Public GitHub details, taken when you join and at most once a day: number of public repositories, main languages and pinned repositories. We never read private repositories.',
          'Proof that you accepted the terms: the version and the date.',
          'Which profile you opened with Contact, and on which day, to apply the daily limit.',
          'How the site is used, from the moment you tick the box of the sign-in panel: a random identifier created in your browser; your type of device (phone, tablet or computer), operating system and browser with their version; your language, time zone and screen size; the website you came from; your country, read from the network (your IP address is not stored); the pages you open and when; how fast they load; the errors you meet; where you stop when you sign in and when you join; the searches you run in the directory and the filters you use; and how often you use Contact and Discover’s suggestions. When you are signed in, this is linked to your account.',
          'We use it to fix errors, see where people give up, make the site faster and improve how Discover suggests people. It is seen only by the project owner.',
        ]),
        section('What we do not collect', [
          'Nothing about your use of the site is collected before you tick the box. We do not keep the raw description your browser sends, no advertising or tracking across other websites is used, and we do not keep IP addresses in our database. Our hosting providers may keep technical logs for security.',
        ]),
        section('Who sees what', [
          'Anyone can see your profile as listed in the terms, as long as it is visible. Nobody else sees your e-mail, the acceptance proof, the contact records or the usage data.',
        ]),
        section('Where it is stored', [
          'The database is hosted by Supabase, in Europe (Ireland). The website is hosted by Vercel. The server that runs the API will be named here when it is chosen.',
        ]),
        section('How long we keep it', [
          'Until you delete your profile. Leaving the directory deletes your profile, your GitHub details and the contact records that point to you. Your sign-in account, your own contact records and the acceptance proof are kept until you ask for your account to be deleted. The usage data has no fixed end date and is tied to a random identifier; when your account is deleted, it is unlinked from it.',
        ]),
        section('Your choices and rights', [
          'You sign in by accepting the terms and this policy, and you join the directory by agreeing to show your profile: those are your consents. You can withdraw the second one by leaving the directory. You can stop the measuring of your use of the site at any time by signing out and unticking the box of the sign-in panel: what was already collected is kept, unless you ask for it to be deleted (open an issue). You can also hide your profile, edit it, and ask for access to your data, its correction or the deletion of your account (open an issue). You can complain to your data protection authority.',
        ]),
      ],
    },
  },
  {
    draft: 'Brouillon : ce texte n’a pas encore été relu par un juriste et le sera avant le lancement public.',
    version: 'Version',
    terms: {
      title: 'Conditions d’utilisation',
      sections: [
        section('Qui peut rejoindre', [
          'Discover est ouvert à toute personne ayant un compte GitHub et au moins 16 ans. Tu te connectes avec GitHub : DevPulse ne voit jamais ton mot de passe GitHub.',
        ]),
        section('Ce que tu publies', [
          'Ton profil est visible par toute personne qui ouvre l’annuaire, même sans compte : ton nom GitHub et ton avatar, ce que tu cherches, l’ambiance, le niveau, la disponibilité, les sujets, le texte que tu écris sur toi et ce que tu peux apporter, ainsi que quelques informations publiques de GitHub (voir la politique de confidentialité).',
          'Tu choisis ce que tu écris. Tu peux masquer, modifier ou supprimer ton profil à tout moment.',
        ]),
        section('Contact', [
          'Le bouton Contacter ouvre le profil GitHub d’une personne. DevPulse n’a pas de messagerie privée. Chaque membre peut contacter jusqu’à 20 personnes différentes par jour.',
        ]),
        section('Règles', ['En utilisant Discover, tu t’engages à ne pas :'], [
          'envoyer de spam, de messages commerciaux de masse ou non sollicités, ni mener de campagne de recrutement',
          'harceler quiconque, ni publier de contenu haineux ou illégal',
          'copier l’annuaire en masse ni chercher à contourner les limites',
          'te faire passer pour quelqu’un d’autre',
        ]),
        section('Modération', [
          'Un profil qui ne respecte pas ces règles peut être masqué ou supprimé. Le porteur du projet peut le faire sans préavis en cas d’abus manifeste.',
        ]),
        section('Le service', [
          'DevPulse est un projet open source, fourni tel quel, sans aucune garantie. Il peut évoluer ou s’arrêter. Dans la mesure permise par la loi, son porteur n’est pas responsable de l’usage que toi ou d’autres en faites. Ton usage de GitHub reste soumis aux conditions de GitHub.',
        ]),
        section('Modifications', ['Quand ces conditions changent, leur version change et il peut t’être demandé de les accepter à nouveau.']),
        section('Questions et signalements', [`Ouvre un ticket sur ${issues}.`]),
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      sections: [
        section('Qui est responsable', [
          'DevPulse est un projet open source porté par Wnet3, à titre individuel. Pour toute question sur tes données, ouvre un ticket sur ' + issues + '.',
        ]),
        section('Ce que nous collectons, et pourquoi', ['Ce dont Discover a besoin, et la façon dont le site est utilisé pour que nous puissions l’améliorer :'], [
          'Depuis GitHub, à la connexion : ton nom GitHub, ton avatar et l’adresse e-mail liée à ton compte. L’e-mail sert uniquement à la connexion. Il est conservé par notre fournisseur de connexion (Supabase), n’est jamais affiché et n’est jamais utilisé pour t’écrire.',
          'Ce que tu écris dans ton profil.',
          'Des informations publiques de GitHub, prises quand tu rejoins puis au plus une fois par jour : nombre de dépôts publics, langages principaux et dépôts épinglés. Nous ne lisons jamais les dépôts privés.',
          'La preuve que tu as accepté les conditions : la version et la date.',
          'Quel profil tu as ouvert avec Contacter, et quel jour, pour appliquer la limite quotidienne.',
          'L’usage du site, dès que tu coches la case du panneau de connexion : un identifiant aléatoire créé dans ton navigateur ; ton type d’appareil (téléphone, tablette ou ordinateur), ton système et ton navigateur avec leur version ; ta langue, ton fuseau horaire et la taille de ton écran ; le site d’où tu viens ; ton pays, lu depuis le réseau (ton adresse IP n’est pas conservée) ; les pages que tu ouvres et quand ; leur vitesse de chargement ; les erreurs que tu rencontres ; où tu t’arrêtes quand tu te connectes et quand tu rejoins ; les recherches que tu fais dans l’annuaire et les filtres utilisés ; et la fréquence d’usage de Contacter et des suggestions de Discover. Quand tu es connecté, cela est lié à ton compte.',
          'Nous l’utilisons pour corriger les erreurs, voir où les gens abandonnent, accélérer le site et améliorer les suggestions de Discover. Seul le porteur du projet le voit.',
        ]),
        section('Ce que nous ne collectons pas', [
          'Rien sur ton usage du site n’est collecté avant que tu coches la case. Nous ne conservons pas la description brute envoyée par ton navigateur, nous n’utilisons ni publicité ni suivi entre d’autres sites, et nous ne conservons pas les adresses IP dans notre base de données. Nos hébergeurs peuvent garder des journaux techniques pour la sécurité.',
        ]),
        section('Qui voit quoi', [
          'Tout le monde peut voir ton profil tel que décrit dans les conditions, tant qu’il est visible. Personne d’autre ne voit ton e-mail, la preuve d’acceptation, les enregistrements de contact ni les données d’usage.',
        ]),
        section('Où c’est stocké', [
          'La base de données est hébergée par Supabase, en Europe (Irlande). Le site est hébergé par Vercel. Le serveur qui fait tourner l’API sera nommé ici quand il sera choisi.',
        ]),
        section('Combien de temps', [
          'Jusqu’à ce que tu supprimes ton profil. Quitter l’annuaire supprime ton profil, tes informations GitHub et les enregistrements de contact qui te concernent. Ton compte de connexion, tes propres enregistrements de contact et la preuve d’acceptation sont conservés jusqu’à ce que tu demandes la suppression de ton compte. Les données d’usage n’ont pas de date de fin fixe et sont liées à un identifiant aléatoire ; quand ton compte est supprimé, elles en sont détachées.',
        ]),
        section('Tes choix et tes droits', [
          'Tu te connectes en acceptant les conditions et cette politique, et tu rejoins l’annuaire en acceptant d’y afficher ton profil : ce sont tes consentements. Tu peux retirer le second en quittant l’annuaire. Tu peux arrêter la mesure de ton usage du site à tout moment en te déconnectant puis en décochant la case du panneau de connexion : ce qui a déjà été collecté est conservé, sauf si tu demandes sa suppression (ouvre un ticket). Tu peux aussi masquer ton profil, le modifier, et demander l’accès à tes données, leur correction ou la suppression de ton compte (ouvre un ticket). Tu peux saisir l’autorité de protection des données de ton pays.',
        ]),
      ],
    },
  },
)
