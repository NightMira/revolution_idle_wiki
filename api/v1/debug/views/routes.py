from rest_framework.views import APIView
from rest_framework.response import Response
from django.urls import get_resolver, URLPattern, URLResolver

class RouteListView(APIView):
    def get(self, request):
        resolver = get_resolver()
        routes = self._extract_routes(resolver)
        return Response(routes)

    def _extract_routes(self, resolver, prefix=''):
        routes = []
        for pattern in resolver.url_patterns:
            if isinstance(pattern, URLResolver):
                routes.extend(self._extract_routes(pattern, prefix + str(pattern.pattern)))
            elif isinstance(pattern, URLPattern):
                path = prefix + str(pattern.pattern)
                methods = self._get_methods(pattern)
                routes.append({
                    'path': path,
                    'methods': methods,
                    'name': pattern.name
                })
        return routes

    def _get_methods(self, pattern):
        view = pattern.callback
        if hasattr(view, 'cls'):
            view = view.cls
        methods = []
        for method in ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']:
            if hasattr(view, method):
                methods.append(method.upper())
        return methods