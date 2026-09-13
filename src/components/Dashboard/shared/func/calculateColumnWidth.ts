/**
 * Calculates the column width for different screen sizes based on the given column count and index.
 *
 * @param {number} columnCount - The total number of columns.
 * @param {number} index - The index of the current column.
 * @param {boolean} editMode - Indicates if in dashboard edit mode or not
 * @returns {{xs: number; sm: number; md: number; lg: number; xl: number}} - The column width for different screen sizes.
 */
export default function calculateColumnWidth(
    columnCount: number,
    index: number,
    editMode: boolean
): { xs: number; sm: number; md: number; lg: number; xl: number } {
    // when in edit mode we need space for the buttons to add new columns, so the maximum width for the widgets is 10
    const maxWidth = editMode && columnCount < 4 ? 10 : 12;

    const xs: number = maxWidth;
    const sm: number = maxWidth;
    const md: number =
        (columnCount === 3 && index === 2) || columnCount === 1 ? maxWidth : 6;

    const lg: number =
        columnCount === 1 || (columnCount === 4 && index === 3)
            ? maxWidth
            : columnCount === 2
              ? maxWidth / 2
              : 4;

    const xl: number = maxWidth / columnCount;

    return {
        xs: xs,
        sm: sm,
        md: md,
        lg: lg,
        xl: xl,
    };
}
