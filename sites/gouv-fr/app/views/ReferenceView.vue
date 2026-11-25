<script setup lang="ts">
import { routeTitles } from '#layers/gouv-fr/routes'
import { catalogueBreadcrumb } from '#layers/web/catalogue/record'

const title = routeTitles.reference
const lead = 'Rendez vos règles de calcul visibles, réutilisables et compréhensibles par tous.'

useHead({ title })

const breadcrumb = catalogueBreadcrumb(title)

const requiredProperties = [
  {
    name: 'Titre',
    description: 'Le nom de votre règle, tel que vos usagers le connaissent.',
    example: 'Calcul du montant du Pass Culture',
    format: 'texte'
  },
  {
    name: 'Description',
    description: 'Une à deux phrases : ce que la règle calcule, et pour qui.',
    example: 'Calcule le montant mensuel du Pass Culture selon l’âge du jeune.',
    format: 'texte'
  },
  {
    name: 'Organisme responsable',
    description: 'L’administration qui applique la règle.',
    example: 'Ministère de la Culture',
    format: 'texte'
  },
  {
    name: 'Domaine',
    description: 'Solidarité, fiscalité, emploi, retraite, logement, culture, santé ou citoyenneté.',
    example: 'Culture',
    format: 'texte'
  },
  {
    name: 'Moteur de calcul',
    description: 'Publicodes, OpenFisca, Catala ou un autre moteur.',
    example: 'OpenFisca',
    format: 'texte'
  },
  {
    name: 'Ouverture du code',
    description: 'Code source ouvert, partiellement ouvert ou fermé. Un code fermé peut être référencé.',
    example: 'Code ouvert',
    format: 'texte'
  },
  {
    name: 'Code source',
    description: 'L’adresse où votre code est publié, quand il est public.',
    example: 'github.com/openfisca/openfisca-france',
    format: 'texte'
  },
  {
    name: 'Base légale',
    description: 'Le texte de loi que la règle applique, et l’adresse où le lire.',
    example: 'Décret n° 2021-628 du 20 mai 2021 relatif au « pass Culture »',
    format: 'texte'
  },
]
</script>

<template>
  <UiPageHeader
    :title="title"
    :lead="lead"
    :breadcrumb="breadcrumb"
  />
  <UiPageBody>
    <section>
      <h2>Pourquoi référencer votre algorithme ?</h2>
      <ul class="fr-mb-0">
        <li>
          <strong>Expliciter vos décisions</strong> : Vos usagers voient comment un montant ou un droit est calculé, et à partir de quel texte de loi.
        </li>
        <li>
          <strong>Éviter les doubles emplois</strong> : Les autres administrations réutilisent votre règle officielle, plutôt que de la recoder de leur côté.
        </li>
        <li>
          <strong>Garder le fil</strong> : Le catalogue relie votre règle à sa version, à son code source et à sa base légale.
        </li>
      </ul>
    </section>
    <section class="fr-mt-8w">
      <h2>Comment référencer votre règle ?</h2>
      <ol class="fr-mb-0">
        <li>
          Réunissez les informations décrites ci-dessous.
        </li>
        <li>
          <<b>INSERER LIEN</b>> Ajoutez la fiche de votre règle sur le dépôt GitHub du catalogue, ou contactez l’équipe : elle remplira la fiche avec vous.
        </li>
        <li>
          L’équipe vérifie la fiche, puis votre règle paraît dans le catalogue.
        </li>
      </ol>
    </section>
    <section class="fr-mt-8w">
      <h2>Les informations à réunir</h2>
      <div class="fr-table fr-table--bordered fr-table--no-caption">
        <table>
          <caption>
            Les informations à réunir pour référencer une règle
          </caption>
          <thead>
            <tr>
              <th scope="col">
                Information
              </th>
              <th scope="col">
                Qu’y mettre ?
              </th>
              <th scope="col">
                Exemple
              </th>
              <th scope="col">
                Format
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="property in requiredProperties"
              :key="property.name"
            >
              <th scope="row">
                {{ property.name }}
              </th>
              <td>{{ property.description }}</td>
              <td>{{ property.example }}</td>
              <td>{{ property.format }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <div class="fr-callout">
      <p class="fr-callout__title fr-h4">
        Une question ?
      </p>
      <p class="fr-callout__text fr-mb-0">
        L’équipe du catalogue vous accompagne pour remplir la fiche :
        <a
          href="https://github.com/datagouv/algos.data.gouv.fr"
          target="_blank"
          rel="noopener noreferrer"
        >écrivez-nous sur GitHub</a>.
      </p>
    </div>
  </UiPageBody>
</template>
