# AlloService — Application mobile de services à la demande (Côte d'Ivoire)

## Architecture

- **Frontend**: Expo React Native (SDK 54+) avec Expo Router (file-based routing)
- **Backend**: Express.js + TypeScript (port 5000)
- **Persistance**: AsyncStorage (côté client) + PostgreSQL via Drizzle ORM (côté serveur)
- **State**: React Query + React Context (AuthContext)
- **UI**: Inter fonts, LinearGradient, Ionicons, expo-haptics, react-native-maps (v1.18.0)
- **Maps**: Google Maps API (EXPO_PUBLIC_GOOGLE_MAPS_KEY), coordonnées Abidjan/zones hardcodées, NativeMap avec fallback web
- **Géolocalisation**: Google Places Autocomplete API pour adresse (new-order), cartes zone + prestataire (order-detail)

## Identifiants Admin

- **Username**: oumarvip
- **Password**: 03260560tfJ@.
- **Rôle**: Super Administrateur

## Structure des fichiers

```
app/
  _layout.tsx          # Root layout avec AuthProvider
  index.tsx            # Redirect basé sur le rôle utilisateur
  login.tsx            # Écran de connexion
  (admin)/
    _layout.tsx        # Navigation par onglets admin (5 tabs)
    index.tsx          # Tableau de bord avec statistiques
    users.tsx          # Gestion des utilisateurs
    orders.tsx         # Gestion des commandes
    payments.tsx       # Gestion des paiements
    more.tsx           # Menu "Plus"
    more/
      providers.tsx    # Validation des prestataires
      services.tsx     # Gestion des services
      reviews.tsx      # Avis & évaluations
      support.tsx      # Support client & tickets
      notifications.tsx # Envoi de notifications
      settings.tsx     # Paramètres généraux
      tariffs.tsx      # Gestion des tarifs & promotions

contexts/
  AuthContext.tsx      # Authentification (admin/client/prestataire)

constants/
  colors.ts            # Thème Orange (#F97316) + Navy (#0F172A)
  services-data.ts     # Source unique: 18 catégories + ~100 services (SERVICE_CATEGORIES, SERVICE_ITEMS)
```

## Structure des fichiers (suite)

```
app/
  (client)/
    _layout.tsx          # Navigation 5 onglets client
    index.tsx            # Accueil public (18 catégories visibles sans connexion)
    services.tsx         # Liste des services d'une catégorie (/:categoryId)
    orders.tsx           # Mes commandes (auth requise)
    new-order.tsx        # Nouvelle demande en 3 étapes (auth requise)
    messages.tsx         # Chat avec prestataires (auth requise)
    profile.tsx          # Profil client (invite à se connecter si guest)
    addresses.tsx        # Gestion des adresses
    order-detail.tsx     # Suivi en temps réel d'une commande
    support.tsx          # FAQ + tickets de support
    profile-edit.tsx     # Modifier profil / mot de passe
    payment-history.tsx  # Historique des paiements
    review.tsx           # Évaluer un prestataire
    notifications.tsx    # Notifications

  register.tsx           # Inscription (choix rôle: Client / Prestataire)
  professional-setup.tsx # Config profil prestataire (après inscription prestataire)

  (provider)/
    _layout.tsx          # Navigation 5 onglets prestataire
    ... (Accueil, Demandes, Missions, Revenus, Plus + sous-écrans)
```

## Routing (index.tsx)
- **Admin** → /(admin)
- **Provider** (profil complet) → /(provider)
- **Provider** (profil incomplet) → /professional-setup
- **Client** + **Guest** (non connecté) → /(client)

## Fonctionnalités Client

### Accès public (sans connexion)
- Voir les 18 catégories de services (Nettoyage, Plomberie, Électricité, Bricolage, Climatisation, Informatique, Beauté, Santé, Garde d'enfants, Cuisine, Jardinage, Déménagement, Sécurité, Construction, Automobile, Événements, Services Pro, Divers)
- Rechercher une catégorie par nom
- Filtrer par zone d'Abidjan
- Clic sur une catégorie → liste des services de la catégorie (~5-9 services par catégorie)
- Clic sur "Réserver" → redirection vers /login

### Accès connecté (role: client)
1. **Gestion du profil** — photo, prénom, nom, email, adresse, mot de passe
2. **Adresses** — Maison / Bureau / Autre, ajout / modification / suppression / adresse par défaut
3. **Nouvelle demande** — 3 étapes : choix service → détails (description, adresse, zone, horaire) → paiement (Wave/Orange/MTN/Espèces)
4. **Suivi commandes** — statuts : En attente → Accepté → En route → En cours → Terminé
5. **Détail commande** — timeline visuelle, contact prestataire (appel/chat)
6. **Messages** — chat avec le prestataire
7. **Paiements** — historique avec détail montant, commission 15%, mode de paiement
8. **Évaluation** — notes 1-5 étoiles, tags, commentaire libre
9. **Notifications** — marquer lues, types: commande / promo / paiement / système
10. **Support** — FAQ accordéon + tickets par catégorie (commande, paiement, remboursement...)

## Fonctionnalités Admin (Étape 1)

1. **Tableau de bord** — Stats en temps réel (commandes, revenus FCFA, prestataires, clients)
2. **Utilisateurs** — Créer, modifier, suspendre, bannir, supprimer
3. **Prestataires** — Valider/refuser les inscriptions, vérifier les documents
4. **Services** — Ajouter, modifier, activer/désactiver
5. **Commandes** — Suivi et modification des statuts
6. **Paiements** — Transactions, commissions (10%), retraits
7. **Avis** — Modération, signalement, suppression
8. **Support** — Tickets & litiges client
9. **Notifications** — Push, SMS, Email à tous/clients/prestataires
10. **Paramètres** — Devise FCFA, zones Abidjan, moyens de paiement Wave/Orange/MTN
11. **Tarifs** — Prix de base, par km, par heure, promotions

## Couleurs du thème

- **Primary**: #F97316 (Orange vif)
- **Navy**: #0F172A (Bleu marine profond)
- **Success**: #10B981 | **Warning**: #F59E0B | **Error**: #EF4444

## Contexte géographique

- Pays: Côte d'Ivoire
- Ville principale: Abidjan (Cocody, Plateau, Yopougon, Adjamé, Abobo, Marcory, Treichville, Port-Bouët)
- Devise: FCFA (Franc CFA)
- Moyens de paiement: Wave CI, Orange Money, MTN MoMo, Carte Bancaire, Espèces
