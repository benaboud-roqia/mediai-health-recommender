/**
 * api.js — Couche d'appel à l'API Claude (Anthropic)
 * Clé API intégrée — usage interne uniquement.
 */

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const CLAUDE_MODEL   = 'claude-opus-4-5';
// ⚠️ Remplacez cette valeur par votre propre clé API Anthropic
// Obtenez-la sur : https://console.anthropic.com
const CLAUDE_API_KEY = 'VOTRE_CLE_API_ICI';

function buildSystemPrompt() {
  return `Tu es un assistant médical expert en diagnostic différentiel et en recommandations thérapeutiques.
Tu analyses les symptômes décrits et retournes UNIQUEMENT un objet JSON valide, sans texte avant ni après.

IMPORTANT : Tu n'es pas un médecin et tes recommandations sont à titre informatif uniquement.
En cas d'urgence vitale, tu dois toujours recommander d'appeler le 15 (SAMU) ou le 112.

Structure JSON attendue (respecte EXACTEMENT ce schéma) :
{
  "diagnostic_principal": {
    "nom": "string — nom de la pathologie probable",
    "severite": "benin | modere | urgence",
    "score_confiance": number (0-100),
    "description": "string — explication courte (2-3 phrases)"
  },
  "consulter_medecin": {
    "requis": boolean,
    "urgence": boolean,
    "message": "string — conseil personnalisé sur la consultation"
  },
  "traitements": [
    {
      "type": "medicament | mesure",
      "nom": "string",
      "dosage": "string | null",
      "indication": "string — pourquoi ce traitement",
      "precaution": "string | null — contre-indications ou précautions importantes"
    }
  ],
  "mesures_hygiene": ["string", "..."],
  "entites_medicales": {
    "symptomes": ["string"],
    "conditions_possibles": ["string"],
    "medicaments_mentionnes": ["string"],
    "contexte": ["string"]
  },
  "diagnostics_alternatifs": [
    {
      "nom": "string",
      "probabilite": number (0-100),
      "description": "string — différence clé avec le diagnostic principal"
    }
  ]
}

Règles :
- severite "urgence" si symptômes potentiellement vitaux (douleur thoracique intense, détresse respiratoire, AVC, etc.)
- Toujours inclure au moins 3 diagnostics alternatifs
- Toujours inclure au moins 2 mesures hygiéno-diététiques
- Les médicaments doivent être des molécules génériques (pas de marques commerciales)
- Adapter les recommandations à la tranche d'âge si fournie
- Score de confiance honnête : ne pas dépasser 75 sans symptômes très spécifiques`;
}

function buildUserPrompt({ symptoms, freeText, ageGroup, duration }) {
  const parts = [];
  if (symptoms.length > 0) parts.push(`Symptômes sélectionnés : ${symptoms.join(', ')}`);
  if (freeText && freeText.trim()) parts.push(`Description du patient : "${freeText.trim()}"`);
  if (ageGroup) parts.push(`Tranche d'âge : ${ageGroup}`);
  if (duration) parts.push(`Durée des symptômes : ${duration}`);
  if (parts.length === 0) throw new Error('Veuillez décrire au moins un symptôme.');
  return parts.join('\n') + '\n\nAnalyse ces informations et retourne le JSON de recommandation médicale.';
}

async function callClaudeAPI(formData) {
  const userPrompt = buildUserPrompt(formData);

  const requestBody = {
    model: CLAUDE_MODEL,
    max_tokens: 2048,
    system: buildSystemPrompt(),
    messages: [{ role: 'user', content: userPrompt }]
  };

  let response;
  try {
    response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify(requestBody)
    });
  } catch (networkError) {
    throw new Error(`Erreur réseau : ${networkError.message}. Vérifiez votre connexion internet.`);
  }

  if (!response.ok) {
    let errorMsg = `Erreur API (${response.status})`;
    try {
      const errData = await response.json();
      if (errData.error && errData.error.message) errorMsg += ` : ${errData.error.message}`;
    } catch (_) {}
    if (response.status === 401) errorMsg = 'Clé API invalide ou expirée (401).';
    if (response.status === 429) errorMsg = 'Limite de requêtes atteinte. Réessayez dans quelques secondes (429).';
    if (response.status === 500) errorMsg = 'Erreur interne du serveur Anthropic (500). Réessayez.';
    throw new Error(errorMsg);
  }

  const data = await response.json();
  const rawText = data?.content?.[0]?.text;
  if (!rawText) throw new Error('Réponse vide reçue de l\'API Claude.');
  return parseClaudeJSON(rawText);
}

function parseClaudeJSON(rawText) {
  let text = rawText.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  const start = text.indexOf('{');
  const end   = text.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('La réponse de Claude ne contient pas de JSON valide.');
  const jsonStr = text.slice(start, end + 1);
  try {
    return JSON.parse(jsonStr);
  } catch (parseError) {
    console.error('JSON brut reçu :', jsonStr);
    throw new Error(`Impossible de parser la réponse JSON : ${parseError.message}`);
  }
}
