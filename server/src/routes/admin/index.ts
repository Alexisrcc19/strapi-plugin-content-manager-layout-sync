import { ACTIONS } from '../../constants';

export default {
  type: 'admin',
  routes: [
    {
      method: 'POST',
      path: '/layout-sync/run',
      handler: 'layoutSync.run',
      config: {
        policies: [
          'admin::isAuthenticatedAdmin',
          {
            name: 'admin::hasPermissions',
            config: {
              actions: [ACTIONS.sync],
            },
          },
        ],
      },
    },
  ],
};
