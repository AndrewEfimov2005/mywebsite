from django.db import models
from django.contrib.auth.models import User

class Lead(models.Model):
    phone = models.CharField("Телефон", max_length=32)
    liked = models.CharField("Что понравилось", max_length=200)
    comment = models.TextField("Комментарий", blank=True)
    created_at = models.DateTimeField("Дата", auto_now_add=True)

    def __str__(self):
        return f"{self.phone} — {self.liked}"

    class Meta:
        verbose_name = "Заявка"
        verbose_name_plural = "Заявки"
        ordering = ["-created_at"]

class Category(models.Model):
    name = models.CharField("Название", max_length=100, unique=True)

    class Meta:
        verbose_name = "Категория"
        verbose_name_plural = "Категории"

    def __str__(self):
        return self.name

class Kitchen(models.Model):
    author = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        verbose_name="Автор"
    )

    title = models.CharField("Название", max_length=255)
    price = models.CharField("Цена", max_length=100)
    description = models.TextField("Описание")

    categories = models.ManyToManyField(
        Category,
        verbose_name="Категории",
        blank=True
    )

    show_on_main = models.BooleanField(
        "Показывать на главной",
        default=False
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Кухня"
        verbose_name_plural = "Кухни"

    def __str__(self):
        return self.title

class KitchenImage(models.Model):
    kitchen = models.ForeignKey(
        Kitchen,
        on_delete=models.CASCADE,
        related_name="images",
        verbose_name="Кухня"
    )

    image = models.ImageField(
        "Фото",
        upload_to="kitchens/"
    )

    class Meta:
        verbose_name = "Фото кухни"
        verbose_name_plural = "Фото кухонь"