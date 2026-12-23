// a project that extends the site excludes node_modules from its types, so it reads this declaration only through an import
import type {} from '../../../shared/types/app-config'
import { toRecordDetail } from '../../../catalogue/record'

export default defineEventHandler(async (event) => {
  const record = (await loadRegistry()).find(getRouterParam(event, 'identifier', { decode: true }) ?? '')
  if (!record) {
    throw createError({ statusCode: 404, statusMessage: 'Règle introuvable' })
  }
  return toRecordDetail(record, useAppConfig().recordActions)
})
