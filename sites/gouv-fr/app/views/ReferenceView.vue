<script setup lang="ts">
import { optionalGatheredProperties, requiredGatheredProperties } from '@datagouv/algos-web/catalogue/gather'
import { catalogueBreadcrumb } from '@datagouv/algos-web/catalogue/record'
import { routeTitles } from '../../routes'

const title = routeTitles.reference
const lead = 'Rendez vos règles de calcul visibles, réutilisables et compréhensibles par tous.'

useHead({ title })

const breadcrumb = catalogueBreadcrumb(title)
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
          Ajoutez la fiche de votre règle sur le <a href="https://github.com/datagouv/algos.data.gouv.fr/">dépôt GitHub du catalogue</a>, ou contactez l’équipe : elle remplira la fiche avec vous.
        </li>
        <li>
          L’équipe vérifie la fiche, puis votre règle paraît dans le catalogue.
        </li>
      </ol>
    </section>
    <section class="fr-mt-8w">
      <h2>Les informations à réunir</h2>
      <h3>Champs obligatoires</h3>
      <div class="fr-table fr-table--bordered fr-table--no-caption">
        <table tabindex="0">
          <caption>
            Les champs obligatoires pour référencer une règle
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
                Format
              </th>
              <th scope="col">
                Exemple
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="property in requiredGatheredProperties"
              :key="property.property"
            >
              <th scope="row">
                {{ property.property }}
              </th>
              <td>{{ property.description }}</td>
              <td v-if="property.formatValues">
                {{ property.format }} :
                <ul class="fr-tags-group fr-mb-0">
                  <li
                    v-for="value in property.formatValues"
                    :key="value"
                  >
                    <p class="fr-tag fr-tag--sm">
                      {{ value }}
                    </p>
                  </li>
                </ul>
              </td>
              <td v-else>
                {{ property.format }}
              </td>
              <td v-if="property.examples">
                <code
                  v-for="example in property.examples"
                  :key="example"
                  class="fr-mr-1w"
                >{{ example }}</code>
              </td>
              <td v-else>
                —
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="fr-mt-4w">
        Champs optionnels
      </h3>
      <div class="fr-table fr-table--bordered fr-table--no-caption">
        <table tabindex="0">
          <caption>
            Les champs optionnels pour référencer une règle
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
                Format
              </th>
              <th scope="col">
                Exemple
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="property in optionalGatheredProperties"
              :key="property.property"
            >
              <th scope="row">
                {{ property.property }}
              </th>
              <td>{{ property.description }}</td>
              <td v-if="property.formatValues">
                {{ property.format }} :
                <ul class="fr-tags-group fr-mb-0">
                  <li
                    v-for="value in property.formatValues"
                    :key="value"
                  >
                    <p class="fr-tag fr-tag--sm">
                      {{ value }}
                    </p>
                  </li>
                </ul>
              </td>
              <td v-else>
                {{ property.format }}
              </td>
              <td v-if="property.examples">
                <code
                  v-for="example in property.examples"
                  :key="example"
                  class="fr-mr-1w"
                >{{ example }}</code>
              </td>
              <td v-else>
                —
              </td>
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

<style scoped>
td code {
  overflow-wrap: anywhere;
}

/* anywhere lets the column shrink to one character */
td:last-child:has(code) {
  min-width: 15rem;
}
</style>
