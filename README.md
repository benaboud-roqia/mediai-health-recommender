<div align="center">

<img src="https://img.shields.io/badge/MediAI-Recommandation%20M%C3%A9dicale-6366f1?style=for-the-badge&logo=heart&logoColor=white" alt="MediAI"/>

# 🏥 MediAI — Système de Recommandation Médicale Intelligent

**Diagnostic différentiel · Traitements personnalisés · Extraction NLP · Historique des analyses**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/fr/docs/Web/JavaScript)
[![AI Powered](https://img.shields.io/badge/AI%20Powered-NLP-22d3ee?style=flat-square&logo=openai&logoColor=white)]()
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)]()

</div>

---

## 📌 À propos du projet

**MediAI** est une application web intelligente de recommandation médicale qui analyse les symptômes décrits par l'utilisateur (via tags rapides ou langage naturel) et retourne un diagnostic différentiel complet avec des recommandations de traitement personnalisées, le tout propulsé par un modèle de langage avancé et des techniques de NLP.

> ⚠️ **Avertissement** : MediAI est un outil à visée **éducative et informative uniquement**. Il ne remplace en aucun cas l'avis d'un professionnel de santé qualifié. En cas d'urgence, appelez le **15 (SAMU)** ou le **112**.

---

## ✨ Fonctionnalités

### 🎯 Saisie intelligente des symptômes
| Méthode | Description |
|---|---|
| **Tags rapides** | 18 symptômes courants cliquables (fièvre, toux, vertiges…) |
| **Description libre** | Analyse en langage naturel (NLP) |
| **Contexte patient** | Tranche d'âge + durée des symptômes |

### 📊 Résultats détaillés
| Fonctionnalité | Description |
|---|---|
| **Diagnostic principal** | Pathologie probable avec niveau de sévérité (bénin / modéré / urgence) |
| **Score de confiance** | Visualisé via un donut animé (0–100%) |
| **Traitements** | Médicaments génériques + mesures hygiéno-diététiques |
| **Alerte consultation** | Message personnalisé si consultation médicale requise |
| **Entités NLP** | Symptômes, conditions, médicaments et contexte extraits automatiquement |

### 🔄 Diagnostics différentiels
- 3+ diagnostics alternatifs avec probabilités
- Barres de progression animées
- Description des différences clés avec le diagnostic principal

### 📜 Historique
- 20 dernières analyses sauvegardées en `localStorage`
- Rechargement d'une analyse passée en un clic
- Effacement de l'historique

---

## 🖥️ Interface

```
┌─────────────────────────────────────────────────────────────┐
│  🏥 MediAI          [● IA Active]  [NLP · Analyse sémantique]│
├─────────────────────────────────────────────────────────────┤
│  🎯 Diagnostic  ·  💊 Traitements  ·  🧠 NLP  ·  📜 Historique│
├──────────────────────┬──────────────────────────────────────┤
│                      │                                      │
│  📋 Saisie           │  📊 Résultats                        │
│  ─────────────────   │  ──────────────────────────────────  │
│  ⚡ Tags rapides     │  [Tabs: Résultats | Alt. | Historique]│
│  [🌡️][😮‍💨][🤕]...   │                                      │
│                      │  ┌─ Diagnostic ──────────── 68% ─┐  │
│  ✍️ Description      │  │ ✅ Bénin                       │  │
│  [textarea]          │  │ Rhinopharyngite virale          │  │
│                      │  └────────────────────────────────┘  │
│  👤 Âge  ⏱️ Durée   │                                      │
│                      │  💊 Traitements                      │
│  [🔍 Lancer analyse] │  🌿 Mesures hygiéno-diététiques      │
│                      │  🧠 Entités NLP                      │
│  0 symptômes · 0 ana │                                      │
└──────────────────────┴──────────────────────────────────────┘
```

---

## 🏗️ Architecture technique

```
mediai-health-recommender/
├── index.html      # Structure HTML — interface complète
├── styles.css      # Design system — CSS variables, animations, responsive
├── api.js          # Couche API — prompt médical structuré, parsing JSON
├── app.js          # Logique UI — rendu des résultats, historique, stats
└── README.md       # Documentation
```

### Flux de données

```
Formulaire (tags + texte libre + contexte)
        ↓
buildUserPrompt()  ←  buildSystemPrompt()
        ↓
   API LLM (POST /v1/messages)
        ↓
parseClaudeJSON()  →  JSON structuré
        ↓
displayResults()   →  Interface utilisateur
        ↓
saveToHistory()    →  localStorage
```

### Structure JSON retournée par l'IA

```json
{
  "diagnostic_principal": {
    "nom": "Rhinopharyngite virale",
    "severite": "benin",
    "score_confiance": 68,
    "description": "Infection virale des voies respiratoires supérieures..."
  },
  "consulter_medecin": {
    "requis": false,
    "urgence": false,
    "message": "Surveillance à domicile suffisante si pas d'aggravation."
  },
  "traitements": [
    {
      "type": "medicament",
      "nom": "Paracétamol",
      "dosage": "500–1000 mg toutes les 6h",
      "indication": "Traitement symptomatique de la fièvre et des douleurs",
      "precaution": "Ne pas dépasser 4g/jour"
    }
  ],
  "mesures_hygiene": ["Repos", "Hydratation abondante"],
  "entites_medicales": {
    "symptomes": ["fièvre", "toux"],
    "conditions_possibles": ["rhinopharyngite", "grippe"],
    "medicaments_mentionnes": [],
    "contexte": ["adulte jeune", "3 jours"]
  },
  "diagnostics_alternatifs": [
    { "nom": "Grippe", "probabilite": 45, "description": "..." }
  ]
}
```

---

## 🚀 Installation & Lancement

### Option 1 — Ouverture directe
```bash
# Cloner le repo
git clone https://github.com/benaboud-roqia/mediai-health-recommender.git
cd mediai-health-recommender

# Ouvrir dans le navigateur
start index.html        # Windows
open index.html         # macOS
xdg-open index.html     # Linux
```

### Option 2 — Serveur local
```bash
# Avec Node.js
npx serve .

# Avec Python
python -m http.server 8080

# Puis ouvrir : http://localhost:8080
```

> Aucune installation de dépendances requise. Application 100% front-end.

---

## 🛠️ Technologies utilisées

| Technologie | Usage |
|---|---|
| **HTML5** | Structure sémantique de l'interface |
| **CSS3** | Design system, animations, responsive (Grid + Flexbox) |
| **JavaScript ES6+** | Logique applicative, gestion d'état, DOM |
| **Google Fonts (Inter)** | Typographie moderne |
| **SVG** | Icônes, donut de confiance, logo |
| **localStorage** | Persistance de l'historique |
| **Fetch API** | Appels HTTP vers l'API LLM |
| **LLM (NLP)** | Analyse sémantique, diagnostic différentiel |

---

## 📱 Responsive Design

L'application est entièrement responsive :
- **Desktop** : Layout 2 colonnes côte à côte
- **Tablet** : Layout adaptatif
- **Mobile** : Layout 1 colonne empilée

---

## 🔒 Sécurité & Confidentialité

- Les données saisies ne sont **jamais stockées sur un serveur externe**
- L'historique est conservé **uniquement en local** (`localStorage`)
- Les appels API sont directs depuis le navigateur vers l'API LLM

---
<img width="3455" height="1805" alt="image" src="https://github.com/user-attachments/assets/2127725e-2014-41b2-826c-08ea92106e01" />
<img width="3455" height="1910" alt="image" src="https://github.com/user-attachments/assets/307d15a8-3459-4a4b-a690-b26c4f7596aa" />
<img width="3455" height="1805" alt="image" src="https://github.com/user-attachments/assets/9cf1337b-4972-4584-8182-f316d69aa938" />



## 📄 Licence

Ce projet est sous licence **MIT** — libre d'utilisation, modification et distribution.

---

## 👩‍💻 Auteure

<div align="center">

| | |
|---|---|
| **Nom** | Benaboud Roqia |
| **Profil** | Étudiante en Intelligence Artificielle & Science des Données |
| **GitHub** | [@benaboud-roqia](https://github.com/benaboud-roqia) |

</div>

---

<div align="center">

Fait avec ❤️ par **Benaboud Roqia** — Étudiante AI & Data Science

*MediAI — Usage éducatif uniquement · Ne remplace pas une consultation médicale professionnelle*

</div>
