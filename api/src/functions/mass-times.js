const { app } = require('@azure/functions');

const { logError } = require('../lib/error-report');
const { SOURCE, createMassTimesLoader } = require('../lib/mass-times');

const loadMassTimes = createMassTimesLoader({
  onError: (error) => console.warn('Serving a stale mass schedule.', error),
});

app.http('mass-times', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'mass-times',
  handler: async (_request, context) => {
    try {
      return {
        status: 200,
        headers: { 'Cache-Control': 'public, max-age=3600' },
        jsonBody: await loadMassTimes(),
      };
    } catch (error) {
      await logError(context, 'Failed to load the mass schedule.', error);
      return {
        status: 502,
        jsonBody: {
          message: 'Não foi possível carregar os horários agora. Consulte o site de origem.',
          source: SOURCE,
        },
      };
    }
  },
});
