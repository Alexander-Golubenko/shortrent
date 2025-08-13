from django.db import models
from apps.users.models import CustomUser
from apps.listings.models import Listing

class SearchQueryLog(models.Model):
    """
    Stores each keyword search performed by an authenticated user.
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name="search_logs")
    query_text = models.CharField(max_length=255)
    searched_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        """
        String representation for admin and shell.
        """
        return f"{self.user.email} searched '{self.query_text}'"

