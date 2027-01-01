const { app } = require('@azure/functions');

const { reportError } = require('./lib/error-report');

app.setup({
    enableHttpStream: true,
});

// The errors that no function dealt with. Azure writes them to the logs by itself.
app.hook.postInvocation(async ({ error, invocationContext }) => {
    if (error) {
        await reportError(invocationContext, 'The function failed.', error);
    }
});
