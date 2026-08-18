import re
from uuid import uuid4
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.common.models import Icon
from api.v1.common.serializers.icon import IconSerializer


def extract_full_svg(raw: str) -> str | None:
    """Достаёт полный <svg>...</svg>, без xml-declaration."""
    if not raw:
        return None
    raw = raw.strip()
    raw = re.sub(r'<\?xml[^>]*\?>', '', raw, flags=re.I).strip()
    m = re.search(r'<svg\b[^>]*>.*?</svg>', raw, re.DOTALL | re.IGNORECASE)
    return m.group(0).strip() if m else None


class IconListCreateView(APIView):
    def get(self, request):
        icons = Icon.objects.all()
        return Response(IconSerializer(icons, many=True).data)

    def post(self, request):
        name = request.data.get('name', '')
        svg_code = None

        if 'svg_file' in request.FILES:
            f = request.FILES['svg_file']
            if not f.name.lower().endswith('.svg'):
                return Response({"error": "Только SVG-файлы"}, status=status.HTTP_400_BAD_REQUEST)
            svg_code = extract_full_svg(f.read().decode('utf-8'))
        elif 'svg_code' in request.data:
            svg_code = extract_full_svg(request.data['svg_code'])

        if not svg_code:
            return Response(
                {"error": "Требуется полный SVG (<svg>...</svg>)"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not name:
            name = f"Icon-{uuid4().hex[:6]}"

        icon = Icon.objects.create(name=name, svg_code=svg_code)
        return Response(IconSerializer(icon).data, status=status.HTTP_201_CREATED)


class IconDetailView(APIView):
    def get(self, request, pk):
        icon = get_object_or_404(Icon, pk=pk)
        return Response(IconSerializer(icon).data)

    def patch(self, request, pk):
        icon = get_object_or_404(Icon, pk=pk)
        data = {}

        if 'name' in request.data:
            data['name'] = request.data['name']

        svg_code = None
        if 'svg_file' in request.FILES:
            f = request.FILES['svg_file']
            if not f.name.lower().endswith('.svg'):
                return Response({"error": "Только SVG-файлы"}, status=status.HTTP_400_BAD_REQUEST)
            svg_code = extract_full_svg(f.read().decode('utf-8'))
            if not svg_code:
                return Response({"error": "Неверный формат SVG"}, status=status.HTTP_400_BAD_REQUEST)
        elif 'svg_code' in request.data:
            svg_code = extract_full_svg(request.data['svg_code'])
            if request.data['svg_code'] and not svg_code:
                return Response(
                    {"error": "Требуется полный SVG (<svg>...</svg>)"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        if svg_code is not None:
            data['svg_code'] = svg_code

        serializer = IconSerializer(icon, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        icon = get_object_or_404(Icon, pk=pk)
        icon.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)