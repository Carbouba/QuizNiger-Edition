import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from api.models import Category, Question


class Command(BaseCommand):
    """Importe un lot de questions depuis un fichier JSON personnalisé."""

    help = "Importe ou met à jour des questions depuis un fichier JSON de lot."

    def add_arguments(self, parser):
        parser.add_argument(
            "--file",
            type=str,
            default="questions_niger_lot_1.json",
            help="Nom ou chemin du fichier JSON de questions (dans le dossier backend).",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        filename = options["file"]
        file_path = Path(__file__).resolve().parents[3] / filename
        if not file_path.exists():
            # Essayer directement depuis le répertoire courant ou relatif
            file_path = Path(filename)

        if not file_path.exists():
            raise CommandError(f"Le fichier de questions '{filename}' est introuvable.")

        try:
            questions_data = json.loads(file_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            raise CommandError(f"Erreur de lecture du fichier JSON : {error}") from error

        if not isinstance(questions_data, list):
            raise CommandError("Le fichier JSON doit contenir une liste (tableau) de questions.")

        created_count = 0
        updated_count = 0

        for item in questions_data:
            code = item.get("code")
            cat_name = item.get("category")
            if not code or not cat_name:
                self.stdout.write(self.style.WARNING(f"Question ignorée (code ou catégorie manquant) : {item.get('text', '')[:30]}"))
                continue

            # Récupérer ou créer la catégorie par son nom
            category, _ = Category.objects.get_or_create(
                name=cat_name,
                defaults={"slug": cat_name.lower().replace(" & ", "-").replace(" ", "-")}
            )

            defaults = {
                "category": category,
                "text": item["text"],
                "question_type": item.get("question_type", "multiple_choice"),
                "answer": item["answer"],
                "options": item.get("options", []),
                "hint": item.get("hint", ""),
                "explanation": item.get("explanation", ""),
                "source": item.get("source", ""),
                "is_active": item.get("is_active", True),
            }

            question, created = Question.objects.update_or_create(
                code=code,
                defaults=defaults
            )

            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Import du lot terminé avec succès !\n"
                f"- {created_count} nouvelle(s) question(s) ajoutée(s).\n"
                f"- {updated_count} question(s) mise(s) à jour."
            )
        )
