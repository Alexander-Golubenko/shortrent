from django.db import models

class Country(models.Model):
    """
    Model representing a country.
    """
    name = models.CharField(max_length=100)

    class Meta:
        verbose_name_plural = "Countries"

    def __str__(self) -> str:
        return self.name

class Region(models.Model):
    """
    Model representing a region within a country.
    """
    name = models.CharField(max_length=100)
    country = models.ForeignKey(Country, on_delete=models.PROTECT, related_name="regions")

    def __str__(self) -> str:
        return self.name

class City(models.Model):
    """
    Model representing a city within a region.
    """
    name = models.CharField(max_length=100)
    region = models.ForeignKey(Region, on_delete=models.PROTECT, related_name="cities")

    class Meta:
        verbose_name_plural = "Cities"

    def __str__(self) -> str:
        return self.name

class Street(models.Model):
    """
    Model representing a street within a city.
    """
    name = models.CharField(max_length=100)
    city = models.ForeignKey(City, on_delete=models.PROTECT, related_name="streets")

    def __str__(self) -> str:
        return self.name

class ZipCode(models.Model):
    """
    Model representing a ZIP code for a city.
    """
    code = models.CharField(max_length=20)
    city = models.ForeignKey(City, on_delete=models.PROTECT, related_name="zipcodes")

    def __str__(self) -> str:
        return self.code

class Amenity(models.Model):
    """
    Model representing an amenity for listings.
    """
    name = models.CharField(max_length=100)

    class Meta:
        verbose_name_plural = "Amenities"

    def __str__(self) -> str:
        return self.name



