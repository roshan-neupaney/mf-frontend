export const isEmptyValue = (value: string | null | undefined) => {
    return value.trim() === "" || value === null || value === undefined;
};
