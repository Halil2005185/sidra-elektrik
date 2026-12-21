'use strict';

// The cost price is only for the admin panel, which reads products through the
// Express backend with an API token. Everyone else gets products without it.

const isBackend = (ctx) => ctx.state?.auth?.strategy?.name === 'api-token';

function removeCost(data) {
  if (Array.isArray(data)) return data.map(removeCost);
  if (!data || typeof data !== 'object') return data;
  const { cost, ...rest } = data;
  return rest;
}

// Filtering or sorting by cost would reveal it too, one guess at a time.
function usesCost(value) {
  if (Array.isArray(value)) return value.some(usesCost);
  if (value && typeof value === 'object') {
    return Object.entries(value).some(([key, child]) => key === 'cost' || usesCost(child));
  }
  return false;
}

function queryUsesCost(query = {}) {
  const sort = JSON.stringify(query.sort ?? '');
  return usesCost(query.filters) || usesCost(query.sort) || /\bcost\b/.test(sort);
}

module.exports = { isBackend, removeCost, queryUsesCost };
