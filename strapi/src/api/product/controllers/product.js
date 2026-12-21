'use strict';

/**
 * product controller
 */

const { createCoreController } = require('@strapi/strapi').factories;
const { isBackend, removeCost, queryUsesCost } = require('../../../utils/hideCost');

module.exports = createCoreController('api::product.product', () => ({
  async find(ctx) {
    if (isBackend(ctx)) return super.find(ctx);
    if (queryUsesCost(ctx.query)) return ctx.badRequest('Invalid query');

    const { data, meta } = await super.find(ctx);
    return { data: removeCost(data), meta };
  },

  async findOne(ctx) {
    const response = await super.findOne(ctx);
    if (isBackend(ctx) || !response) return response;
    return { ...response, data: removeCost(response.data) };
  },
}));
