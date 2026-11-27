/**
 * Service API pour la communication avec le backend Django.
 *
 * Si votre serveur Django est actif (ex: http://127.0.0.1:8000), ce module
 * peut récupérer les questions et enregistrer les scores.
 * En l'absence de serveur Django, il bascule automatiquement sur les données locales.
 */
import { ALL_QUESTIONS } from '../data/questions';

// URL de base de votre API Django (modifiable via le fichier .env : VITE_API_BASE_URL)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * Récupère les questions depuis l'API Django (GET /api/questions/)
 * Si l'API Django n'est pas encore lancée, renvoie les questions locales.
 */
export async function fetchQuestions() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/questions/`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(2000) // Timeout rapide de 2s si le backend Django est éteint
        });

        if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
                return data;
            }
        }
    } catch (error) {
        // Si Django n'est pas lancé, on utilise les questions locales
        console.info('Backend Django non détecté, utilisation des questions locales.');
    }

    return ALL_QUESTIONS;
}

/**
 * Envoie le score d'une partie terminée vers Django (POST /api/scores/)
 * Sauvegarde également dans le localStorage du navigateur.
 */
export async function saveScore(score, hintsRemaining) {
    // Sauvegarde locale dans le navigateur
    const savedHighScore = parseFloat(localStorage.getItem('quiz_high_score') || '0');
    if (score > savedHighScore) {
        localStorage.setItem('quiz_high_score', score.toString());
    }

    // Envoi optionnel vers Django si disponible
    try {
        await fetch(`${API_BASE_URL}/api/scores/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                score: score,
                hints_remaining: hintsRemaining,
                created_at: new Date().toISOString()
            }),
            signal: AbortSignal.timeout(2000)
        });
    } catch (err) {
        // Échec silencieux si Django n'est pas encore configuré
    }
}

/**
 * Récupère le meilleur score enregistré
 */
export function getStoredHighScore() {
    return parseFloat(localStorage.getItem('quiz_high_score') || '0');
}
export function getStoredUser(){
    const data = localStorage.getItem('storedUser')
    return JSON.parse(data)
}
export function saveUser(user){
    // const userExist = getStoredUser()
    localStorage.setItem('storedUser', JSON.stringify(user))
}

export function saveGoAnonymousa(state) {
    localStorage.setItem('goAnonymous', state);
}
export function getGoAnonymous() {
    return localStorage.getItem('goAnonymous') || false;
}