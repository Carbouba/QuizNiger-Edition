import os
import logging
import requests
from django.conf import settings

logger = logging.getLogger(__name__)


def send_verification_email(recipient_email, recipient_name, verification_url):
    """
    Envoie un e-mail de confirmation d'adresse via l'API REST HTTPS de Brevo (Port 443).
    Ce port n'est jamais bloqué par Render, contrairement au port SMTP 587.
    """
    api_key = os.environ.get("BREVO_API_KEY", "").strip()
    # api_key = (
    #     getattr(settings, "BREVO_API_KEY", "")
    #     or os.environ.get("BREVO_API_KEY", "")
    #     or os.environ.get("BREVO_API_KEY", "")
    # ).strip()

    from_email = (
        getattr(settings, "DEFAULT_FROM_EMAIL", "")
        or os.environ.get("DEFAULT_FROM_EMAIL", "")
        or "saniboubacar1992@gmail.com"
    ).strip()

    # Si nous sommes en local et qu'aucune clé Brevo n'est fournie, affichage dans le terminal
    if settings.DEBUG and not api_key:
        print(f"\n[SIMULATION EMAIL LOCAL] Destinataire: {recipient_email}")
        print(f"[SIMULATION EMAIL LOCAL] Lien d'activation: {verification_url}\n")
        return True

    url = "https://api.brevo.com/v3/smtp/email"
    headers = {
        "accept": "application/json",
        "api-key": api_key,
        "content-type": "application/json",
    }

    html_content = (
        "<div style='font-family:Arial,sans-serif;color:#0f172a;max-width:600px;margin:auto;padding:20px;border:1px solid #e2e8f0;border-radius:16px'>"
        "<h2 style='color:#047857;'>Bienvenue sur QuizNiger !</h2>"
        f"<p>Bonjour <strong>{recipient_name}</strong>,</p>"
        "<p>Confirme ton adresse e-mail pour activer ton compte et accéder aux fonctionnalités sociales (équipes, classements et amis).</p>"
        f"<p style='margin:24px 0;'><a href='{verification_url}' style='display:inline-block;padding:12px 24px;"
        "background:#047857;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:bold;'>"
        "Vérifier mon adresse e-mail</a></p>"
        "<p style='font-size:12px;color:#64748b;'>Ce lien est valable pendant 24 heures.</p>"
        "</div>"
    )

    payload = {
        "sender": {
            "name": "QuizNiger",
            "email": from_email
        },
        "to": [
            {
                "email": recipient_email,
                "name": recipient_name
            }
        ],
        "subject": "Vérifie ton adresse e-mail - QuizNiger",
        "htmlContent": html_content
    }

    try:
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        if response.status_code in (200, 201, 202):
            logger.info("E-mail envoyé avec succès à %s", recipient_email)
            return True
        else:
            logger.error("Erreur Brevo (%s): %s", response.status_code, response.text)
            return False
    except requests.RequestException as e:
        logger.error("Exception lors de l'envoi d'e-mail: %s", str(e))
        return False
