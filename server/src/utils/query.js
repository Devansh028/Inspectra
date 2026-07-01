export function pagination(query) {
  const page = Math.max(Number(query.page || 1), 1);
  const limit = Math.min(Math.max(Number(query.limit || 20), 1), 100);
  return { page, limit, skip: (page - 1) * limit };
}

export function pagedResponse({ items, total, page, limit }) {
  return {
    items,
    page,
    limit,
    total,
    pages: Math.ceil(total / limit)
  };
}

export function ownedFilter(req, ownerField = 'workspace') {
  if (req.user?.role === 'system_admin') return {};
  if (!req.workspace) return {}; // Safety check, should be caught by middleware
  return { [ownerField]: req.workspace._id };
}
