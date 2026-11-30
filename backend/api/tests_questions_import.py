from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from .models import Category, Question


class InitialQuestionImportTests(TestCase):
    """Vérifie l'import idempotent de la banque locale existante."""

    def test_import_adds_twenty_two_questions_and_skips_them_on_repeat(self):
        call_command("import_initial_questions", stdout=StringIO())
        self.assertEqual(Category.objects.count(), 10)
        self.assertEqual(Question.objects.count(), 22)

        call_command("import_initial_questions", stdout=StringIO())

        self.assertEqual(Category.objects.count(), 10)
        self.assertEqual(Question.objects.count(), 22)
        self.assertEqual(
            Question.objects.get(code="cult-3-2").question_type,
            Question.Type.MULTIPLE_CHOICE,
        )
