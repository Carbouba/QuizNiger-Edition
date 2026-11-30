/** Service du jeu : les réponses et le score restent autoritaires côté serveur. */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
const API_PREFIX = '/api/v1';

async function gameRequest(path, payload) {
    const token = localStorage.getItem('access_token');
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const detail = data.detail
            || Object.values(data).flat().find((value) => typeof value === 'string')
            || 'La requête au serveur a échoué.';
        throw new Error(detail);
    }
    return data;
}

function normalizeQuestion(question) {
    return { ...question, id: question.question_code };
}

/** Démarre une session de jeu côté serveur et charge la première question. */
export async function startServerGame() {
    const data = await gameRequest('/games/start/', {});
    return {
        ...data,
        question: normalizeQuestion(data.question),
    };
}

/** Soumet une réponse ; le backend renvoie le résultat, la correction et la suite. */
export async function submitServerAnswer(gameId, questionCode, answer) {
    const data = await gameRequest('/games/answer/', {
        game_id: gameId,
        question_code: questionCode,
        answer,
    });
    return {
        ...data,
        next_question: data.next_question
            ? normalizeQuestion(data.next_question)
            : null,
    };
}

/** Demande l'indice de la question courante au serveur. */
export function requestServerHint(gameId, questionCode) {
    return gameRequest('/games/hint/', {
        game_id: gameId,
        question_code: questionCode,
    });
}

/** Retourne le record d'affichage local, non utilisé comme score officiel. */
export function getStoredHighScore() {
    return parseFloat(localStorage.getItem('quiz_high_score') || '0');
}

export function saveStoredHighScore(score) {
    if (score > getStoredHighScore()) {
        localStorage.setItem('quiz_high_score', score.toString());
    }
}

export function getStoredUser() {
    const data = localStorage.getItem('storedUser');
    return data ? JSON.parse(data) : null;
}

export function saveUser(user) {
    if (user) {
        localStorage.setItem('storedUser', JSON.stringify(user));
    } else {
        localStorage.removeItem('storedUser');
    }
    window.dispatchEvent(new Event('quiz-user-updated'));
}

export function saveGoAnonymousa(state) {
    localStorage.setItem('goAnonymous', String(state));
    window.dispatchEvent(new Event('quiz-anonymous-updated'));
}

export function getGoAnonymous() {
    return localStorage.getItem('goAnonymous') === 'true';
}
