const pathPrefix = process.env.SITE_BASE || '/';

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ 'hw6-publish/src/assets': 'assets' });
  eleventyConfig.addWatchTarget('./hw6-publish/src/assets/');

  return {
    dir: {
      input: 'hw6-publish/src',
      includes: '_includes',
      data: '_data',
      output: '_site'
    },
    pathPrefix,
    templateFormats: ['njk', 'md', 'html'],
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk'
  };
};
