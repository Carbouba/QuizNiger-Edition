import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from api.models import Category, Question


class Command(BaseCommand):
    """Importe sans écraser les questions déjà créées dans l'administration."""

    help = "Importe dans la base la banque de questions initiale du frontend."

    @transaction.atomic
    def handle(self, *args, **options):
        fixture_path = Path(__file__).resolve().parents[2] / "fixtures" / "initial_questions.json"
        try:
            fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            raise CommandError(f"Impossible de lire la banque de questions : {error}") from error

        categories_by_fixture_id = {}
        for item in fixture:
            if item["model"] != "api.category":
                continue
            fields = item["fields"]
            category, _ = Category.objects.get_or_create(
                name=fields["name"],
                defaults={
                    "slug": fields["slug"],
                    "description": fields.get("description", ""),
                    "is_active": fields.get("is_active", True),
                },
            )
            categories_by_fixture_id[item["pk"]] = category

        created_count = 0
        skipped_count = 0
        for item in fixture:
            if item["model"] != "api.question":
                continue
            fields = item["fields"]
            defaults = {
                "category": categories_by_fixture_id[fields["category"]],
                "text": fields["text"],
                "question_type": fields["question_type"],
                "answer": fields["answer"],
                "options": fields.get("options", []),
                "hint": fields.get("hint", ""),
                "explanation": fields.get("explanation", ""),
                "source": fields.get("source", ""),
                "is_active": fields.get("is_active", True),
            }
            if Question.objects.filter(code=fields["code"]).exists():
                skipped_count += 1
                continue

            question = Question(code=fields["code"], **defaults)
            question.full_clean()
            question.save()
            created_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Import terminé : {created_count} question(s) ajoutée(s), "
                f"{skipped_count} déjà présente(s) ignorée(s)."
            )
        )
