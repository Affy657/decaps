const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })

export const fr = {
  alcoholFacts: {
    title: 'Repères sur l’alcool',
    source: (name: string) => `Source : ${name}`,
    call: (phoneNumber: string) => `Appeler le ${phoneNumber}`,
    checkedOn: (date: Date) => `Chiffres vérifiés le ${dateFormat.format(date)}.`,
    topics: {
      driving: {
        title: 'Conduire en France',
        figures: [
          { name: 'Interdit dès', value: '0,5\u00a0g/L' },
          { name: 'Jeune permis, dès', value: '0,2\u00a0g/L' },
        ],
        paragraphs: [
          'Si tu as bu, ne conduis pas. Laisse le volant à quelqu’un qui n’a rien bu, ou dors sur place.',
          'Avec un permis probatoire ou en conduite accompagnée, une seule unité d’alcool peut suffire à atteindre la limite.',
          'À partir de là, tu perds 6\u00a0points et tu paies en général 135\u00a0€ d’amende. Dès 0,8\u00a0g/L, c’est un délit, avec jusqu’à 3\u00a0ans de prison et 9\u00a0000\u00a0€ d’amende.',
        ],
      },
      unwellFriend: {
        title: 'Un ami va mal',
        figures: [],
        paragraphs: [
          'S’il somnole de façon anormale, couche-le sur le côté, en position latérale de sécurité. Couvre-le, parle-lui et reste avec lui.',
          'S’il ne répond pas, respire mal ou a la peau froide, appelle tout de suite. Appelle aussi au moindre doute.',
        ],
      },
      unit: {
        title: 'Une unité d’alcool',
        figures: [
          { name: 'Alcool pur', value: '10\u00a0g' },
          { name: 'Bière à 5\u00a0%', value: '25\u00a0cl' },
        ],
        paragraphs: ['Une canette de 50\u00a0cl à 8\u00a0% compte déjà pour 3,2 unités d’alcool.'],
      },
      soberingUp: {
        title: 'Faire baisser son taux',
        figures: [
          { name: 'Une unité ajoute', value: '0,20 à 0,25\u00a0g/L' },
          { name: 'Une heure enlève', value: '0,10 à 0,15\u00a0g/L' },
        ],
        paragraphs: [
          'Seul le temps fait baisser le taux. Le café et les autres astuces n’y changent rien.',
          'Ce sont des moyennes, et ton corps peut réagir autrement. Ne t’en sers jamais pour décider de conduire.',
        ],
      },
      health: {
        title: 'Limiter les risques',
        figures: [
          { name: 'Par jour, au plus', value: '2 unités' },
          { name: 'Par semaine, au plus', value: '10 unités' },
          { name: 'Sans alcool, au moins', value: '2 jours par semaine' },
        ],
        paragraphs: [
          'Ne bois pas d’alcool pendant la grossesse et l’allaitement, avec certains médicaments, ou si tu conduis.',
        ],
      },
      talking: {
        title: 'En parler',
        figures: [],
        paragraphs: [
          'Pour toi ou pour un proche, Alcool info service répond tous les jours de 8\u00a0h à 23\u00a0h. L’appel est anonyme et non surtaxé.',
        ],
      },
    },
  },
  privacy: {
    summary:
      'Décaps’ garde seulement ce qui sert à faire marcher l’appli, et ne s’en sert pas pour la publicité. Tu peux supprimer ton compte depuis les réglages.',
    owner: {
      title: 'Qui s’occupe de tes données',
      text: (name: string) =>
        `${name}, qui a créé Décaps’. Pour toute question, écris à cette adresse :`,
    },
    sections: [
      {
        title: 'Ce que Décaps’ garde',
        paragraphs: [
          'Ces données servent à te fournir l’appli. Sans elles, tu ne peux pas avoir de compte. Tu confirmes aussi avoir 18 ans ou plus, sans donner ta date de naissance.',
        ],
        entries: [
          {
            name: 'Ton profil',
            text: 'Ton pseudo, ta couleur de pastille, ta langue et ta date d’arrivée, jusqu’à la suppression du compte. Ta photo et ta description, si tu en mets, jusqu’à ce que tu les retires.',
          },
          {
            name: 'Une empreinte de ton adresse email',
            text: 'Elle sert à te reconnaître et ne permet pas de relire l’adresse. Elle reste jusqu’à la suppression du compte.',
          },
          {
            name: 'Ta collection',
            text: 'Tes bières scannées, tes notes, les goûts que tu notes et tes cœurs, jusqu’à ce que tu les retires ou que tu supprimes ton compte.',
          },
          {
            name: 'Les amis que tu suis',
            text: 'Pour le classement et l’actualité, jusqu’à ce que tu arrêtes de les suivre ou que tu supprimes ton compte.',
          },
          {
            name: 'Quand tu trinques avec un ami',
            text: 'La bière concernée, jusqu’à ce que tu changes d’avis, que ton ami retire sa bière ou que l’un de vous supprime son compte.',
          },
          {
            name: 'Les bières que tu envoies',
            text: 'À quel ami, quand, avec quel mot et le jour où il la goûte, jusqu’à la suppression de ton compte ou du sien.',
          },
          {
            name: 'Les bières que tu ajoutes au catalogue',
            text: 'Leur nom et ta photo, qui sert à préparer la fiche et que les autres membres ne voient pas. Tout reste, sans ton nom, après la suppression du compte.',
          },
          {
            name: 'Les erreurs que tu signales sur une bière',
            text: 'Ce que tu proposes, jusqu’à ce que tu proposes autre chose. Tout reste, sans ton nom, après la suppression du compte.',
          },
          {
            name: 'Les profils que tu signales',
            text: 'Ce que tu signales, pour que l’admin décide. Le membre signalé ne sait jamais que c’est toi. Le signalement reste, sans ton nom, après la suppression du compte.',
          },
          {
            name: 'Ce que d’autres signalent sur ton profil',
            text: 'Quand quelqu’un signale ta photo, ton pseudo ou ta description, on les garde jusqu’à la décision de l’admin, même si tu les changes. Ils sont effacés la nuit suivante, ou avec ton compte.',
          },
          {
            name: 'Les blâmes que tu reçois',
            text: 'Seuls l’admin et toi voyez la raison, la bière et la date. Un blâme ne compte plus après 6 mois, et il est effacé un mois plus tard, ou avec ton compte.',
          },
          {
            name: 'L’empreinte de ton email, si ton compte est supprimé pendant une suspension',
            text: 'On la garde un an, pour refuser une nouvelle inscription avec cette adresse. Elle ne permet pas de retrouver l’adresse.',
          },
          {
            name: 'Les retours que tu envoies',
            text: 'Ton message et ton pseudo, que seul l’admin lit, jusqu’à la suppression du compte.',
          },
          {
            name: 'L’adresse de notification de ton téléphone',
            text: 'Si tu actives les notifications, jusqu’à ce que tu les coupes, que tu te déconnectes ou que tu supprimes ton compte.',
          },
          {
            name: 'Tes connexions et les codes envoyés',
            text: 'Pour la sécurité. Ils sont effacés dans la nuit une fois expirés, un jour plus tard pour les codes.',
          },
        ],
      },
      {
        title: 'Ce que voient les autres membres',
        paragraphs: [
          'Ton pseudo, ta pastille, ta photo, ta description, tes favoris, ta collection et tes notes. Jamais ton adresse email.',
          'Quand tu trinques avec un ami, lui et ceux qui le suivent voient ton pseudo sous sa bière.',
          'Quand tu goûtes une bière qu’un ami t’a envoyée, il en est prévenu.',
          'Le goût que tu notes compte dans la moyenne de la bière, sans ton nom. Elle ne s’affiche qu’à partir de trois membres.',
          'Sans compte, le lien de ton profil montre seulement ton pseudo, ta pastille et combien de bières et de formats tu as.',
          'Tes notes, tes cœurs et tes goûts comptent aussi, sans ton nom, dans les totaux de chaque bière, visibles même sans compte.',
        ],
        entries: [],
      },
      {
        title: 'La caméra',
        paragraphs: [
          'Elle lit le code-barres directement sur ton téléphone. L’image du scan n’est pas envoyée.',
        ],
        entries: [],
      },
      {
        title: 'Qui d’autre reçoit des données',
        paragraphs: [
          'Pour Resend, l’envoi vers les États-Unis est encadré par les clauses types de la Commission européenne.',
        ],
        entries: [
          {
            name: 'Google Cloud et Firebase',
            text: 'L’appli, les photos et les journaux techniques, avec ton adresse IP, gardés 30 jours. En Belgique, et sur le réseau mondial de Google pour afficher les pages.',
          },
          { name: 'Neon', text: 'La base de données, en Allemagne.' },
          {
            name: 'Resend',
            text: 'Ton adresse email et le code envoyé, gardés 30 jours aux États-Unis.',
          },
          {
            name: 'Sentry',
            text: 'Les rapports d’erreurs, sans ton identité ni ton adresse IP, gardés 90 jours au plus, en Allemagne.',
          },
          {
            name: 'Google, si tu te connectes avec',
            text: 'Le fait que tu te connectes à Décaps’, selon les règles de Google.',
          },
          {
            name: 'Apple, Google, Mozilla ou Microsoft, si tu actives les notifications',
            text: 'Celui qui a fait ton téléphone ou ton navigateur transporte la notification, chiffrée : il sait qu’il y en a une, sans pouvoir la lire.',
          },
          {
            name: 'Anthropic',
            text: 'Les photos de bières que tu proposes, pour préparer leur fiche. Elles sont gardées aux États-Unis.',
          },
        ],
      },
      {
        title: 'Pas de publicité, pas de suivi',
        paragraphs: [
          'Décaps’ n’utilise aucun outil de mesure d’audience ni de publicité. Le seul cookie sert à te garder connecté. Ton téléphone retient aussi quelques choix, comme la langue.',
        ],
        entries: [],
      },
      {
        title: 'Les sauvegardes',
        paragraphs: [
          'Une copie de la base est faite chaque nuit et gardée 30 jours. Après la suppression de ton compte, tes données disparaissent donc des sauvegardes au bout de 30 jours.',
        ],
        entries: [],
      },
    ],
    rights: {
      title: 'Tes droits',
      paragraphs: [
        'Tu peux demander à voir tes données, à les corriger, à les récupérer, à limiter leur usage ou à les effacer. Tu effaces ton compte toi-même dans les réglages. Pour le reste, écris à l’adresse plus haut.',
        'La sécurité et les journaux techniques reposent sur notre intérêt légitime à protéger l’appli.',
        'Si la réponse ne te convient pas, tu peux t’adresser à la CNIL.',
      ],
      complaint: 'Écrire à la CNIL',
    },
  },
}
