const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.httpHandler = {
  endpoints: [
    {
      method: 'GET',
      path: 'debug',
      handle: function handle(ctx) {
        // See https://www.jetbrains.com/help/youtrack/devportal-apps/apps-reference-http-handlers.html#request
        const requestParam = ctx.request.getParameter('test');
        // See https://www.jetbrains.com/help/youtrack/devportal-apps/apps-reference-http-handlers.html#response
        ctx.response.json({test: requestParam});
      }
    },
    {
      method: "POST",
      path: 'addAttachmentToArticle',
      handle: (ctx) => {
        const body = JSON.parse(ctx.request.body);
        const article = entities.Article.findById(body.id);
        for (const item of body.content) {
          article.addAttachment(item.base64Content, item.name, 'base64', item.mimetype);
        }
      }
    }

  ]
};
