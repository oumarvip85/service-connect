# AlloService — Application mobile de services à la demande (Côte d'Ivoire)

## Architecture

- **Frontend**: Expo React Native (SDK 54+) avec Expo Router (file-based routing)
- **Backend**: Express.js + TypeScript (port 5000)
- **Persistance**: AsyncStorage (côté client) + PostgreSQL via Drizzle ORM (côté serveur)
- **State**: React Query + React Context (AuthContext)
- **UI**: Inter fonts, LinearGradient, Ionicons, expo-haptics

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
```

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
