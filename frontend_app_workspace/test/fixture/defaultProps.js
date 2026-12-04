import { defaultDebug } from 'tracim_frontend_lib'

export const debug = {
  ...defaultDebug,
  config: {
    ...defaultDebug.config,
    slug: 'workspace',
    faIcon: 'users',
    hexcolor: '#7d4e24',
    creationLabel: 'Create a space',
    domContainer: 'appFeatureContainer',
    apiUrl: 'http://localhost:6543',
    system: {
      config: {
        ui__spaces__creation__parent_space_choice__visible: true
      }
    }
  },
  content: {}
}
