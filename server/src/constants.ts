export const PLUGIN_ID = 'content-manager-layout-sync';

export const ACTIONS = {
  sync: `plugin::${PLUGIN_ID}.sync`,
};

export const ADMIN_ACTIONS = [
  {
    section: 'plugins',
    displayName: 'Run layout synchronization',
    uid: 'sync',
    pluginName: PLUGIN_ID,
  },
];

