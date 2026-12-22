from rest_framework import serializers

class GameActionSerializer(serializers.Serializer):
    """Identifie une session de jeu et sa question courante."""

    game_id = serializers.UUIDField()
    question_code = serializers.SlugField(max_length=80)


class GameAnswerSerializer(GameActionSerializer):
    """Valide la réponse envoyée pour la question courante."""

    answer = serializers.CharField(max_length=500, allow_blank=False, trim_whitespace=True)


class GameAbandonSerializer(serializers.Serializer):
    """Valide l'identifiant d'une session à abandonner."""

    game_id = serializers.UUIDField()
