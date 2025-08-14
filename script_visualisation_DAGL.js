
//Délimitation de la Zone d'Étude

// Chargement de la base de données des frontières administratives mondiales (FAO GAUL).
var adminBoundaries = ee.FeatureCollection("FAO/GAUL/2015/level2");

// Isolement des préfectures du Golfe et d'Agoè-Nyivé qui composent le DAGL.
var dagl = adminBoundaries.filter(ee.Filter.inList('ADM2_NAME', ['Golfe', 'Agoe-Nyive']));

// Mécanisme de secours : si la recherche des préfectures échoue, je sélectionne la Région Maritime.
if (dagl.size().getInfo() === 0) {
  var adminBoundariesLevel1 = ee.FeatureCollection("FAO/GAUL/2015/level1");
  dagl = adminBoundariesLevel1.filter(ee.Filter.eq('ADM1_NAME', 'Maritime'));
}

// Cadrage automatique de la carte sur la zone d'étude.
Map.centerObject(dagl, 11);

// Création et affichage d'une bordure jaune pour bien visualiser les limites du DAGL.
var daglBoundary = ee.Image().byte().paint({
  featureCollection: dagl,
  color: 1,
  width: 3
});
Map.addLayer(daglBoundary, {palette: 'yellow'}, 'Frontière du DAGL');


//Affichage d'une Image Satellite Récente pour le Contexte-

// Chargement de la collection d'images Sentinel-2.
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED');

// Filtrage de la collection d'images pour ne garder que les plus pertinentes.
var filtered_s2 = s2
  .filter(ee.Filter.date('2024-01-01', '2024-06-30')) // Critère 1: Période récente.
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20)) // Critère 2: Faible couverture nuageuse.
  .filter(ee.Filter.bounds(dagl));                     // Critère 3: Uniquement sur ma zone.

// Création d'une mosaïque nette à partir des images filtrées en utilisant la médiane.
var image = filtered_s2.median();

// Définition des paramètres pour un affichage en couleurs naturelles.
var visParams = {
  min: 0.0,
  max: 3000,
  bands: ['B4', 'B3', 'B2'], // Bandes : Rouge, Vert, Bleu.
};

// Ajout de la couche "Couleurs Naturelles" à la carte.
Map.addLayer(image.clip(dagl), visParams, 'Image Satellite (Couleurs Naturelles)');

// Définition des paramètres pour un affichage en fausses couleurs pour l'analyse de la végétation.
var falseColorVis = {
  min: 0.0,
  max: 4000,
  bands: ['B8', 'B4', 'B3'], // Bandes : Proche Infrarouge, Rouge, Vert.
};

// Ajout de la couche "Fausses Couleurs" à la carte.
Map.addLayer(image.clip(dagl), falseColorVis, 'Végétation (Fausses Couleurs)');