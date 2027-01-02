export const parseParams = (url: URL | string, params: Record<string, unknown>): string => {
    // Создаем объект URLSearchParams и добавляем в него фильтры
    const queryParams = new URLSearchParams();

    // Рекурсивно обходим объект фильтров
    const appendFilters = (filters: Record<string, unknown>, prefix = ""): void => {
        for (const [key, value] of Object.entries(filters)) {
            const fullKey = prefix ? `${prefix}[${key}]` : key;

            if (typeof value === "object" && !Array.isArray(value) && value !== null) {
                // Если значение — объект, рекурсивно обрабатываем его
                appendFilters(value as Record<string, unknown>, fullKey);
            } else if (Array.isArray(value)) {
                // Если значение — массив, добавляем каждый элемент отдельно
                value.forEach((item) => {
                    queryParams.append(`${fullKey}`, String(item));
                });
            } else {
                // Если значение — примитив, добавляем его как query-параметр
                queryParams.append(fullKey, String(value));
            }
        }
    };

    // Добавляем фильтры в queryParams
    appendFilters(params);

    // Формируем полный URL
    const baseUrl = url.toString();
    const queryString = queryParams.toString();
    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
};
