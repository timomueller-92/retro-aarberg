import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { deDELocale } from '@sanity/locale-de-de'
import { schemaTypes, SINGLETONS } from './schemaTypes'
import { structure } from './structure'
import { anmeldungenTool } from './tools/Anmeldungen'

export default defineConfig({
  name: 'retro',
  title: 'Retro Studio',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'PROJEKT_ID',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool({ structure, title: 'Inhalte' }), deDELocale()],
  tools: (prev) => [...prev, anmeldungenTool()],
  schema: {
    types: schemaTypes,
    // Einzel-Dokumente (Startseite, Öffnungszeiten …) nicht über «Neu erstellen» anlegen
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
  },
  document: {
    actions: (input, { schemaType }) => (SINGLETONS.includes(schemaType) ? input.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action)) : input),
  },
})
