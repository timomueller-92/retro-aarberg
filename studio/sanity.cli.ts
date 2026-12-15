import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'PROJEKT_ID', dataset: process.env.SANITY_STUDIO_DATASET || 'production' },
  studioHost: 'retroaarberg',      // → https://retroaarberg.sanity.studio
  deployment: { autoUpdates: true },
})
