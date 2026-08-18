from rest_framework.response import Response
from rest_framework import status

class SchemaOnEmptyBodyMixin:
    def get_serializer_class(self):
        raise NotImplementedError

    def check_empty_body(self, request):
        if not request.data:
            serializer_class = self.get_serializer_class()
            fields = serializer_class().get_fields()
            schema = {name: str(field) for name, field in fields.items()}
            return Response(schema, status=status.HTTP_200_OK)
        return None