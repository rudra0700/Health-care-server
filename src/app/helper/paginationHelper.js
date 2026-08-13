export const paginationHelper = (options) => {
    const page = Number(options.page) || 1; // must use default value for page, otherwise wont find data or will face error
    const limit = Number(options.limit) || 10; // must use default value for limit, otherwise wont find data or will face error
    const skip = Number(page - 1) * limit;
    const sortBy = options.sortBy || "createdAt";
    const sortOrder = options.sortOrder || "desc";
    return {
        page,
        limit,
        skip,
        sortBy,
        sortOrder,
    };
};
