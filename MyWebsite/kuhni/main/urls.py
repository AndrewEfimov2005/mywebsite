from django.urls import path
from . import views
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    path("", views.index, name="index"),
    path("about/", views.about, name="about"),
    path("catalog/", views.catalog, name="catalog"),
    path("lead/", views.create_lead, name="create_lead"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)







