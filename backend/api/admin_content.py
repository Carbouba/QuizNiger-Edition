from django.core.exceptions import ValidationError
from django.db.models import Q
from django.utils.text import slugify
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Question


def validation_errors(error):
    if hasattr(error, "message_dict"):
        return error.message_dict
    return {"detail": error.messages}


class AdminCategoriesView(APIView):
    permission_classes = (IsAdminUser,)

    def get(self, request):
        categories = Category.objects.all()
        search = request.query_params.get("search", "").strip()
        if search:
            categories = categories.filter(Q(name__icontains=search) | Q(description__icontains=search))
        active = request.query_params.get("active")
        if active in ("true", "false"):
            categories = categories.filter(is_active=(active == "true"))
        return Response([
            {"id": item.pk, "name": item.name, "slug": item.slug,
             "description": item.description, "is_active": item.is_active,
             "questions_count": item.questions.count()}
            for item in categories
        ])

    def post(self, request):
        name = request.data.get("name")
        description = request.data.get("description", "")
        if not isinstance(name, str) or not name.strip():
            return Response({"name": "Le nom est obligatoire."}, status=status.HTTP_400_BAD_REQUEST)
        name = name.strip()
        if Category.objects.filter(name__iexact=name).exists():
            return Response({"name": "Cette catégorie existe déjà."}, status=status.HTTP_400_BAD_REQUEST)
        base_slug = slugify(name) or "categorie"
        slug = base_slug
        suffix = 2
        while Category.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        category = Category.objects.create(name=name, slug=slug, description=description.strip() if isinstance(description, str) else "")
        return Response({"id": category.pk, "name": category.name, "slug": category.slug,
                         "description": category.description, "is_active": category.is_active,
                         "questions_count": 0}, status=status.HTTP_201_CREATED)


class AdminCategoryDetailView(APIView):
    permission_classes = (IsAdminUser,)

    def patch(self, request, pk):
        try:
            category = Category.objects.get(pk=pk)
        except Category.DoesNotExist:
            return Response({"detail": "Catégorie introuvable."}, status=status.HTTP_404_NOT_FOUND)

        if set(request.data) - {"name", "description", "is_active"}:
            return Response({"detail": "Champ non modifiable."}, status=status.HTTP_400_BAD_REQUEST)
        if "name" in request.data:
            name = request.data["name"]
            if not isinstance(name, str) or not name.strip():
                return Response({"name": "Le nom est obligatoire."}, status=status.HTTP_400_BAD_REQUEST)
            name = name.strip()
            if Category.objects.filter(name__iexact=name).exclude(pk=pk).exists():
                return Response({"name": "Cette catégorie existe déjà."}, status=status.HTTP_400_BAD_REQUEST)
            category.name = name
        if "description" in request.data:
            if not isinstance(request.data["description"], str):
                return Response({"description": "Texte attendu."}, status=status.HTTP_400_BAD_REQUEST)
            category.description = request.data["description"].strip()
        if "is_active" in request.data:
            if not isinstance(request.data["is_active"], bool):
                return Response({"is_active": "Valeur booléenne attendue."}, status=status.HTTP_400_BAD_REQUEST)
            category.is_active = request.data["is_active"]
        category.save()
        return Response({"id": category.pk, "name": category.name, "slug": category.slug,
                         "description": category.description, "is_active": category.is_active,
                         "questions_count": category.questions.count()})


class AdminQuestionsView(APIView):
    permission_classes = (IsAdminUser,)

    def get(self, request):
        questions = Question.objects.select_related("category").all()
        search = request.query_params.get("search", "").strip()
        if search:
            questions = questions.filter(
                Q(text__icontains=search) | Q(code__icontains=search) |
                Q(answer__icontains=search) | Q(category__name__icontains=search)
            )
        category_id = request.query_params.get("category")
        if category_id:
            questions = questions.filter(category_id=category_id)
        active = request.query_params.get("active")
        if active in ("true", "false"):
            questions = questions.filter(is_active=(active == "true"))
        try:
            page = max(1, int(request.query_params.get("page", 1)))
            page_size = min(50, max(1, int(request.query_params.get("page_size", 20))))
        except (TypeError, ValueError):
            return Response({"detail": "Pagination invalide."}, status=status.HTTP_400_BAD_REQUEST)
        total = questions.count()
        start = (page - 1) * page_size
        results = [{
            "id": item.pk, "code": item.code, "text": item.text,
            "question_type": item.question_type, "answer": item.answer,
            "options": item.options, "hint": item.hint, "explanation": item.explanation,
            "source": item.source, "is_active": item.is_active,
            "category": {"id": item.category_id, "name": item.category.name},
        } for item in questions[start:start + page_size]]
        return Response({"count": total, "page": page, "page_size": page_size,
                         "total_pages": (total + page_size - 1) // page_size,
                         "results": results})

    def post(self, request):
        return self.save_question(request, None)

    def save_question(self, request, question):
        data = request.data
        allowed = {"code", "text", "question_type", "answer", "options", "hint",
                   "explanation", "source", "category", "is_active"}
        unknown = set(data) - allowed
        if unknown:
            return Response({"detail": "Champs inconnus : " + ", ".join(sorted(unknown))},
                            status=status.HTTP_400_BAD_REQUEST)
        if question is None:
            question = Question()
        for field in ("code", "text", "question_type", "answer", "hint", "explanation", "source"):
            if field in data:
                value = data[field]
                if not isinstance(value, str):
                    return Response({field: "Texte attendu."}, status=status.HTTP_400_BAD_REQUEST)
                setattr(question, field, value.strip())
        if "options" in data:
            if not isinstance(data["options"], list) or not all(isinstance(option, str) for option in data["options"]):
                return Response({"options": "Fournissez une liste de textes."}, status=status.HTTP_400_BAD_REQUEST)
            question.options = [option.strip() for option in data["options"]]
        if "category" in data:
            try:
                question.category = Category.objects.get(pk=data["category"])
            except (Category.DoesNotExist, TypeError, ValueError):
                return Response({"category": "Catégorie introuvable."}, status=status.HTTP_400_BAD_REQUEST)
        elif question.category_id is None:
            return Response({"category": "La catégorie est obligatoire."}, status=status.HTTP_400_BAD_REQUEST)
        if "is_active" in data:
            if not isinstance(data["is_active"], bool):
                return Response({"is_active": "Valeur booléenne attendue."}, status=status.HTTP_400_BAD_REQUEST)
            question.is_active = data["is_active"]
        try:
            question.full_clean()
            question.save()
        except ValidationError as error:
            return Response(validation_errors(error), status=status.HTTP_400_BAD_REQUEST)
        except Exception as error:
            if question.code and Question.objects.filter(code=question.code).exclude(pk=question.pk).exists():
                return Response({"code": "Ce code existe déjà."}, status=status.HTTP_400_BAD_REQUEST)
            raise error
        return Response({
            "id": question.pk, "code": question.code, "text": question.text,
            "question_type": question.question_type, "answer": question.answer,
            "options": question.options, "hint": question.hint, "explanation": question.explanation,
            "source": question.source, "is_active": question.is_active,
            "category": {"id": question.category_id, "name": question.category.name},
        }, status=status.HTTP_201_CREATED if question._state.adding is False and getattr(request, "_admin_created", False) else status.HTTP_200_OK)


class AdminQuestionDetailView(APIView):
    permission_classes = (IsAdminUser,)

    def patch(self, request, pk):
        try:
            question = Question.objects.get(pk=pk)
        except Question.DoesNotExist:
            return Response({"detail": "Question introuvable."}, status=status.HTTP_404_NOT_FOUND)
        view = AdminQuestionsView()
        view.request = request
        return view.save_question(request, question)
